-- Migration 3: Create Portfolio CMS tables, RLS policies, and Storage bucket

-- 1. Profile (Single row: id = 1)
CREATE TABLE IF NOT EXISTS public.portfolio_profile (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  name_th TEXT NOT NULL DEFAULT '',
  name_en TEXT NOT NULL DEFAULT '',
  bio_th TEXT NOT NULL DEFAULT '',
  bio_en TEXT NOT NULL DEFAULT '',
  faculty_th TEXT NOT NULL DEFAULT '',
  faculty_en TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  linkedin TEXT NOT NULL DEFAULT '',
  github TEXT NOT NULL DEFAULT '',
  avatar_url TEXT NOT NULL DEFAULT '/20241009_083423_368.JPG',
  caption_left_th TEXT NOT NULL DEFAULT 'ชั้นปีที่ 3 • D.S.T.',
  caption_left_en TEXT NOT NULL DEFAULT 'B.SC. D.S.T.',
  caption_right TEXT NOT NULL DEFAULT 'MAHIDOL ICT',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Education
CREATE TABLE IF NOT EXISTS public.portfolio_educations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_th TEXT NOT NULL DEFAULT '',
  school_en TEXT NOT NULL DEFAULT '',
  degree_th TEXT NOT NULL DEFAULT '',
  degree_en TEXT NOT NULL DEFAULT '',
  years_th TEXT NOT NULL DEFAULT '',
  years_en TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Skill Groups & Skills
CREATE TABLE IF NOT EXISTS public.portfolio_skill_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  icon_key TEXT NOT NULL DEFAULT 'desktop',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.portfolio_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES public.portfolio_skill_groups(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  percent INTEGER NOT NULL DEFAULT 50 CHECK (percent >= 0 AND percent <= 100),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_portfolio_skills_group_id
  ON public.portfolio_skills (group_id, sort_order);

-- 4. Academic / Engineering Projects
CREATE TABLE IF NOT EXISTS public.portfolio_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description_th TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  course_th TEXT NOT NULL DEFAULT '',
  course_en TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  links JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'success',
  hosting_tag TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Personal Projects (supports 1 or multiple featured projects)
CREATE TABLE IF NOT EXISTS public.portfolio_personal_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  tagline_th TEXT NOT NULL DEFAULT '',
  tagline_en TEXT NOT NULL DEFAULT '',
  badge_th TEXT NOT NULL DEFAULT 'โปรเจกต์ส่วนตัว',
  badge_en TEXT NOT NULL DEFAULT 'Personal Project',
  description_th TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  project_url TEXT NOT NULL DEFAULT '',
  hosting_badge TEXT NOT NULL DEFAULT '',
  tech_stack JSONB NOT NULL DEFAULT '[]'::jsonb,
  highlights_th JSONB NOT NULL DEFAULT '[]'::jsonb,
  highlights_en JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Internships
CREATE TABLE IF NOT EXISTS public.portfolio_internships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_th TEXT NOT NULL,
  company_en TEXT NOT NULL DEFAULT '',
  role_th TEXT NOT NULL,
  role_en TEXT NOT NULL DEFAULT '',
  start_date_th TEXT NOT NULL DEFAULT '',
  end_date_th TEXT NOT NULL DEFAULT '',
  start_date_en TEXT NOT NULL DEFAULT '',
  end_date_en TEXT NOT NULL DEFAULT '',
  description_th TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  logo_url TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security (RLS) on all CMS tables
ALTER TABLE public.portfolio_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_educations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_skill_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_personal_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_internships ENABLE ROW LEVEL SECURITY;

-- Ensure role-based admin helper exists (no hardcoded emails)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

-- Public Read Policies + Admin-Only Write Policies
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'portfolio_profile',
    'portfolio_educations',
    'portfolio_skill_groups',
    'portfolio_skills',
    'portfolio_projects',
    'portfolio_personal_projects',
    'portfolio_internships'
  ] LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Public read %s" ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "Public read %s" ON public.%I FOR SELECT TO anon, authenticated USING (true);',
      tbl, tbl
    );

    EXECUTE format('DROP POLICY IF EXISTS "Admin write %s" ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "Admin write %s" ON public.%I FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());',
      tbl, tbl
    );
  END LOOP;
END $$;

-- Supabase Storage Bucket for Portfolio Media
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'portfolio-media',
  'portfolio-media',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read portfolio-media" ON storage.objects;
CREATE POLICY "Public read portfolio-media"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'portfolio-media');

DROP POLICY IF EXISTS "Admin upload portfolio-media" ON storage.objects;
CREATE POLICY "Admin upload portfolio-media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'portfolio-media'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admin update portfolio-media" ON storage.objects;
CREATE POLICY "Admin update portfolio-media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'portfolio-media'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admin delete portfolio-media" ON storage.objects;
CREATE POLICY "Admin delete portfolio-media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'portfolio-media'
    AND public.is_admin()
  );
