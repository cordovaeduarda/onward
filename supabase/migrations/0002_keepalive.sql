-- Free Supabase projects pause after a week without activity. A weekly Vercel schedule
-- calls this through the Data API so the database sees a real query. It reads no user data.
create or replace function public.keepalive()
returns timestamptz
language sql
stable
set search_path = ''
as $$ select now() $$;

revoke execute on function public.keepalive() from public;
grant execute on function public.keepalive() to anon, authenticated;
