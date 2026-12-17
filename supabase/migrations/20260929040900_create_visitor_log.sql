-- Migration 1: Create admin role helper, VisitorLog table, index, and base RLS policies

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Role-based admin check using Supabase Auth app_metadata (no hardcoded emails)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

CREATE TABLE IF NOT EXISTS public."VisitorLog" (
  "id" UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  "ipAddress" TEXT,
  "browser" TEXT,
  "device" TEXT,
  "os" TEXT,
  "visitedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_visitor_log_visited_at
  ON public."VisitorLog" ("visitedAt" DESC);

ALTER TABLE public."VisitorLog" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow anonymous inserts" ON public."VisitorLog";
CREATE POLICY "Allow anonymous inserts" ON public."VisitorLog"
  FOR INSERT TO anon
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated selects" ON public."VisitorLog";
CREATE POLICY "Allow authenticated selects" ON public."VisitorLog"
  FOR SELECT TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Allow authenticated deletes" ON public."VisitorLog";
CREATE POLICY "Allow authenticated deletes" ON public."VisitorLog"
  FOR DELETE TO authenticated
  USING (public.is_admin());
