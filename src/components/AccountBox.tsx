"use client";

import Link from "next/link";
import { signOut, useSyncState, type SyncStatus } from "@/lib/sync/engine";

const STATUS: Record<SyncStatus, { label: string; dot: string }> = {
  disabled: { label: "Saved in this browser", dot: "bg-zinc-500" },
  "signed-out": { label: "Saved in this browser", dot: "bg-zinc-500" },
  loading: { label: "Loading…", dot: "bg-amber-400" },
  synced: { label: "Synced", dot: "bg-emerald-400" },
  saving: { label: "Saving…", dot: "bg-amber-400" },
  error: { label: "Sync error — will retry", dot: "bg-rose-400" },
};

export function SyncIndicator() {
  const { status, error } = useSyncState();
  const s = STATUS[status];
  return (
    <span className="flex items-center gap-1.5" title={error ?? undefined}>
      <span className={`size-1.5 rounded-full ${s.dot}`} />
      {s.label.toLowerCase()}
    </span>
  );
}

/** Sidebar account section: sign-in prompt, or the signed-in email with sync status. */
export function AccountBox() {
  const { status, email } = useSyncState();
  if (status === "disabled") return null;

  if (status === "signed-out") {
    return (
      <Link
        href="/login"
        className="group mx-3 mb-3 flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm text-zinc-400 ring-1 ring-inset ring-line transition-colors hover:bg-white/[0.03] hover:ring-accent/50"
      >
        <span>
          <span className="block font-medium text-zinc-200">Sign in</span>
          <span className="text-xs text-zinc-500">Sync progress across devices</span>
        </span>
        <span aria-hidden className="text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:text-accent-soft">→</span>
      </Link>
    );
  }

  return (
    <div className="mx-3 mb-3 flex items-center gap-3 rounded-xl px-2 py-1.5">
      <div className="bg-progress grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold uppercase text-white">
        {email?.[0] ?? "?"}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm text-zinc-200">{email ?? "Signed in"}</div>
        <div className="text-[11px] text-zinc-500">
          <SyncIndicator />
        </div>
      </div>
      <button onClick={() => void signOut()} className="rounded-md px-2 py-1 text-xs text-zinc-500 hover:bg-white/[0.05] hover:text-zinc-200">
        Sign out
      </button>
    </div>
  );
}
