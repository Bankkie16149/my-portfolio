-- Migration 2: Add sectionViewed column and allow updating section tracking

ALTER TABLE public."VisitorLog"
  ADD COLUMN IF NOT EXISTS "sectionViewed" TEXT DEFAULT 'หน้าแรก (Home Overview)';

-- Allow public visitors (anon) and logged-in sessions (authenticated) to update
-- their sectionViewed progress via PATCH /api/visitors
DROP POLICY IF EXISTS "Allow anonymous section updates" ON public."VisitorLog";
CREATE POLICY "Allow anonymous section updates" ON public."VisitorLog"
  FOR UPDATE TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Also allow authenticated sessions to log visits when testing while signed in
DROP POLICY IF EXISTS "Allow authenticated inserts" ON public."VisitorLog";
CREATE POLICY "Allow authenticated inserts" ON public."VisitorLog"
  FOR INSERT TO authenticated
  WITH CHECK (true);
