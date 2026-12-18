// The publishable key is meant to be public: it ships to every browser, and row level security
// limits each signed-in user to their own rows. Env vars override these for other projects;
// set NEXT_PUBLIC_SUPABASE_URL to "off" to run in local-only mode.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://eutibrtwsabxjmennhgx.supabase.co";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_ODL-wPoz5WymIUguKiF_bg_MKaC-qnc";
export const SYNC_ENABLED = SUPABASE_URL !== "off" && !!SUPABASE_KEY;
