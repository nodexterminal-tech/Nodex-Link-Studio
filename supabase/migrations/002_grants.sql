-- 002_grants.sql
-- Grant table-level privileges required by the app roles.
-- RLS policies from 001_initial.sql remain untouched and continue to filter rows.

-- ============================================
-- authenticated role (logged-in admin via browser client)
-- ============================================

GRANT SELECT, INSERT, UPDATE ON public.orders TO authenticated;
GRANT SELECT, INSERT ON public.clients TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.pages TO authenticated;
GRANT SELECT, UPDATE ON public.cards TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.settings TO authenticated;
GRANT SELECT ON public.profiles TO authenticated;

-- ============================================
-- anon role (public questionnaire + public pages)
-- ============================================

GRANT SELECT, UPDATE ON public.orders TO anon;
GRANT SELECT ON public.pages TO anon;
GRANT SELECT ON public.cards TO anon;

-- ============================================
-- service_role (laptop worker) — bypasses RLS, needs table privileges
-- ============================================

GRANT ALL ON public.orders TO service_role;
GRANT ALL ON public.clients TO service_role;
GRANT ALL ON public.pages TO service_role;
GRANT ALL ON public.cards TO service_role;
GRANT ALL ON public.settings TO service_role;
GRANT ALL ON public.jobs TO service_role;
GRANT ALL ON public.profiles TO service_role;

-- ============================================
-- Sequences — none required (all IDs use gen_random_uuid())
-- Functions — none required (defaults run with table owner privileges)
-- ============================================
