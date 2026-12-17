import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

/**
 * Checks whether a Supabase user has admin privileges.
 * Accepts either:
 *  1. Supabase app_metadata.role === 'admin' (recommended RBAC)
 *  2. Email listed in server-only ADMIN_EMAIL env var (supports comma-separated list)
 */
export function isAdminUser(user) {
  if (!user) return false;

  if (user.app_metadata?.role === 'admin') {
    return true;
  }

  const rawEnv = process.env.ADMIN_EMAIL || '';
  const allowedEmails = rawEnv
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (allowedEmails.length === 0 || !user.email) {
    return false;
  }

  return allowedEmails.includes(user.email.trim().toLowerCase());
}

/**
 * Server helper for API Route Handlers.
 * Returns { supabase, user, errorResponse }.
 */
export async function requireAdminApi() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!isAdminUser(user)) {
    return {
      supabase,
      user: null,
      errorResponse: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  return { supabase, user, errorResponse: null };
}
