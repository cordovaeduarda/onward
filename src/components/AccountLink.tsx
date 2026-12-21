"use client";

import Link from "next/link";
import { useSyncState, type SyncStatus } from "@/lib/sync/engine";

export const SYNC_LABEL: Record<SyncStatus, string> = {
  disabled: "Saved in this browser",
  "signed-out": "Saved in this browser",
  loading: "Loading…",
  synced: "Synced",
  saving: "Saving…",
  error: "Couldn't sync, will retry",
};

/** Bottom of the menu: a sign-in link, or the account with its sync status. */
export function AccountLink() {
  const { status, email, error } = useSyncState();
  if (status === "disabled") return null;
  const signedIn = !!email;
  return (
    <Link href={signedIn ? "/settings" : "/login"} title={error ?? undefined} className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 transition-colors hover:bg-hover">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-track text-xs uppercase text-ink">{email?.[0] ?? "?"}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-ink">{email?.split("@")[0] ?? (status === "loading" ? "Account" : "Sign in")}</span>
        <span className={`block truncate text-[12.5px] ${status === "error" ? "text-bad" : "text-muted"}`}>{SYNC_LABEL[status]}</span>
      </span>
    </Link>
  );
}
