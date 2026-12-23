"use client";

import { useSyncExternalStore } from "react";
import { emptyProgress, type Progress } from "./model";
import { withSchedule } from "./schedule";

/**
 * Progress lives in localStorage for now. Everything goes through `getProgress` /
 * `setProgress`, so swapping in a server-backed store later only touches this file.
 */
const KEY = "onward:progress:v1";
/** From before the app was renamed. Read once, so progress saved back then carries over. */
const OLD_KEY = "algoquest:progress:v1";
const listeners = new Set<() => void>();
const SERVER_SNAPSHOT = emptyProgress();
let cache: Progress | null = null;

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw) as Partial<Progress>;
    const base = emptyProgress();
    return withSchedule({ ...base, ...parsed, settings: { ...base.settings, ...parsed.settings } });
  } catch {
    return emptyProgress();
  }
}

export function getProgress(): Progress {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  return (cache ??= load());
}

export function setProgress(update: Progress | ((p: Progress) => Progress)) {
  const next = typeof update === "function" ? update(getProgress()) : update;
  cache = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

export function resetProgress() {
  setProgress(emptyProgress());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, getProgress, () => SERVER_SNAPSHOT);
}

/** True once the client has hydrated, so progress-dependent UI doesn't flash defaults. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

const MINUTE = 60_000;
const subscribeClock = (listener: () => void) => {
  const id = setInterval(listener, MINUTE);
  return () => clearInterval(id);
};

/**
 * The current time, rounded to the minute and refreshed every minute.
 * Null while prerendering, so pages never bake a build-time clock into their HTML.
 */
export function useNow(): Date | null {
  const t = useSyncExternalStore(subscribeClock, () => Math.floor(Date.now() / MINUTE) * MINUTE, () => null);
  return t === null ? null : new Date(t);
}

/** Notified after every progress change (used by account sync). Returns an unsubscribe function. */
export function onProgressChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
