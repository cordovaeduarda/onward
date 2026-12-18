"use client";

import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";
import { emptyProgress, type Progress } from "../progress/model";
import { getProgress, onProgressChange, setProgress } from "../progress/store";
import { diffProgress, fromRemote, hasChanges, isEmpty, mergeProgress, toProblemRow, type Changes, type RemoteData } from "./model";

/*
 * Account sync. Progress always lives in the local store (and localStorage); when someone is
 * signed in, every change is diffed against the last synced state and written to Supabase.
 * Without the NEXT_PUBLIC_SUPABASE_* variables the app simply runs in local-only mode.
 */

// The publishable key is meant to be public: it ships to every browser, and row level security
// limits each signed-in user to their own rows. Env vars override these for other projects;
// set NEXT_PUBLIC_SUPABASE_URL to "off" to run in local-only mode.
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://eutibrtwsabxjmennhgx.supabase.co";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_ODL-wPoz5WymIUguKiF_bg_MKaC-qnc";
export const SYNC_ENABLED = SUPABASE_URL !== "off" && !!SUPABASE_KEY;
const PUSH_DELAY_MS = 800;

let client: SupabaseClient | null = null;
function supabase(): SupabaseClient {
  if (!SYNC_ENABLED) throw new Error("Supabase is not configured");
  return (client ??= createClient(SUPABASE_URL!, SUPABASE_KEY!, {
    auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true, autoRefreshToken: true },
  }));
}

/* ---------- Observable sync state ---------- */

export type SyncStatus = "disabled" | "signed-out" | "loading" | "synced" | "saving" | "error";
export interface SyncState {
  status: SyncStatus;
  email: string | null;
  error: string | null;
}

let state: SyncState = { status: SYNC_ENABLED ? "loading" : "disabled", email: null, error: null };
const SERVER_STATE: SyncState = { status: "disabled", email: null, error: null };
const stateListeners = new Set<() => void>();
function setState(patch: Partial<SyncState>) {
  state = { ...state, ...patch };
  stateListeners.forEach((l) => l());
}

export function useSyncState(): SyncState {
  return useSyncExternalStore(
    (l) => {
      stateListeners.add(l);
      return () => stateListeners.delete(l);
    },
    () => state,
    () => SERVER_STATE,
  );
}

/* ---------- Engine ---------- */

let started = false;
let userId: string | null = null;
let lastSynced: Progress | null = null;
let pushTimer: ReturnType<typeof setTimeout> | undefined;
let queue: Promise<void> = Promise.resolve();

export function startSync() {
  if (started || !SYNC_ENABLED) return;
  started = true;
  onProgressChange(schedulePush);
  window.addEventListener("online", schedulePush);
  supabase().auth.onAuthStateChange((_event, session) => {
    // Supabase advises against awaiting its calls inside this callback, so defer the work.
    setTimeout(() => void handleSession(session), 0);
  });
}

async function handleSession(session: Session | null) {
  if (session && session.user.id !== userId) {
    await signedIn(session);
  } else if (!session && userId) {
    signedOut();
  } else if (!session) {
    setState({ status: "signed-out", email: null });
  }
}

async function signedIn(session: Session) {
  setState({ status: "loading", email: session.user.email ?? null, error: null });
  try {
    const remote = fromRemote(await fetchRemote());
    const local = getProgress();
    const merged = isEmpty(local) ? remote : mergeProgress(local, remote);
    userId = session.user.id;
    lastSynced = remote;
    setProgress(merged); // triggers a push of anything only this browser had
    setState({ status: "synced" });
  } catch (e) {
    setState({ status: "error", error: e instanceof Error ? e.message : String(e) });
  }
}

function signedOut() {
  userId = null;
  lastSynced = null;
  clearTimeout(pushTimer);
  // Don't leave the previous user's progress behind on a shared browser.
  setProgress(emptyProgress());
  setState({ status: "signed-out", email: null, error: null });
}

async function fetchRemote(): Promise<RemoteData> {
  const db = supabase();
  const [profile, problems, days, drafts] = await Promise.all([
    db.from("profiles").select("user_id, xp, unlock_all, revealed").maybeSingle(),
    db.from("problem_progress").select("*"),
    db.from("activity_days").select("day"),
    db.from("drafts").select("user_id, problem_id, code"),
  ]);
  for (const r of [profile, problems, days, drafts]) if (r.error) throw r.error;
  return {
    profile: profile.data,
    problems: problems.data ?? [],
    days: (days.data ?? []).map((d: { day: string }) => d.day),
    drafts: drafts.data ?? [],
  };
}

function schedulePush() {
  if (!userId) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    queue = queue.then(push);
  }, PUSH_DELAY_MS);
}

async function push() {
  if (!userId || !lastSynced) return;
  const target = getProgress();
  const changes = diffProgress(lastSynced, target);
  if (!hasChanges(changes)) return;
  setState({ status: "saving" });
  try {
    await apply(userId, changes, target);
    lastSynced = target;
    setState({ status: "synced", error: null });
  } catch (e) {
    // lastSynced is unchanged, so the next change (or coming back online) retries everything.
    setState({ status: "error", error: e instanceof Error ? e.message : String(e) });
  }
}

async function apply(uid: string, c: Changes, p: Progress) {
  const db = supabase();
  const now = new Date().toISOString();
  const ops: PromiseLike<{ error: unknown }>[] = [];
  if (c.profile) ops.push(db.from("profiles").upsert({ user_id: uid, ...c.profile, updated_at: now }));
  if (c.upsertProblems.length) ops.push(db.from("problem_progress").upsert(c.upsertProblems.map((id) => toProblemRow(uid, id, p.problems[id]))));
  if (c.deleteProblems.length) ops.push(db.from("problem_progress").delete().eq("user_id", uid).in("problem_id", c.deleteProblems));
  if (c.addDays.length) {
    ops.push(db.from("activity_days").upsert(c.addDays.map((day) => ({ user_id: uid, day })), { onConflict: "user_id,day", ignoreDuplicates: true }));
  }
  if (c.deleteDays.length) ops.push(db.from("activity_days").delete().eq("user_id", uid).in("day", c.deleteDays));
  if (c.upsertDrafts.length) {
    ops.push(db.from("drafts").upsert(c.upsertDrafts.map((id) => ({ user_id: uid, problem_id: id, code: p.drafts[id], updated_at: now }))));
  }
  if (c.deleteDrafts.length) ops.push(db.from("drafts").delete().eq("user_id", uid).in("problem_id", c.deleteDrafts));
  const results = await Promise.all(ops);
  const failed = results.find((r) => r.error);
  if (failed) throw failed.error;
}

/* ---------- Auth actions ---------- */

export async function sendMagicLink(email: string): Promise<string | null> {
  const { error } = await supabase().auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } });
  return error ? error.message : null;
}

export async function signOut() {
  await supabase().auth.signOut();
}
