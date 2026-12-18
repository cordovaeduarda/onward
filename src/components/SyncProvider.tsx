"use client";

import { useEffect } from "react";
import { startSync } from "@/lib/sync/engine";

/** Starts account sync once on the client. Renders nothing. */
export function SyncProvider() {
  useEffect(() => startSync(), []);
  return null;
}
