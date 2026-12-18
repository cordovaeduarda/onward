import { handleSchedule } from "@vercel/schedules";
import { SUPABASE_KEY, SUPABASE_URL, SYNC_ENABLED } from "@/lib/sync/config";

/*
 * Free Supabase projects pause after a week without activity. The weekly "supabase-keepalive"
 * schedule in vercel.json calls this private function (it has no public URL), and it runs one
 * small query, public.keepalive(), so the database stays awake.
 */
export const POST = handleSchedule(async (metadata) => {
  if (!SYNC_ENABLED) return;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/keepalive`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: "{}",
    cache: "no-store",
  });
  const body = await res.text();
  if (!res.ok) throw new Error(`Supabase keepalive failed: ${res.status} ${body}`);
  console.log(`keepalive ${metadata.executionId}: database time ${body}`);
});
