import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';

const ADMIN_EMAIL = 'hoing11111@gmail.com';

const SECTION_CONFIG = {
  profile: {
    table: 'portfolio_profile',
    single: true,
    fields: [
      'name_th', 'name_en', 'bio_th', 'bio_en',
      'faculty_th', 'faculty_en', 'phone', 'email',
      'linkedin', 'github', 'avatar_url',
      'caption_left_th', 'caption_left_en', 'caption_right',
    ],
  },
  educations: {
    table: 'portfolio_educations',
    fields: [
      'school_th', 'school_en', 'degree_th', 'degree_en',
      'years_th', 'years_en', 'sort_order', 'is_visible',
    ],
  },
  skill_groups: {
    table: 'portfolio_skill_groups',
    fields: ['title', 'icon_key', 'sort_order', 'is_visible'],
  },
  skills: {
    table: 'portfolio_skills',
    fields: ['group_id', 'name', 'percent', 'sort_order'],
  },
  projects: {
    table: 'portfolio_projects',
    fields: [
      'title', 'description_th', 'description_en',
      'course_th', 'course_en', 'image_url', 'images',
      'links', 'status', 'hosting_tag', 'sort_order', 'is_visible',
    ],
  },
  personal_projects: {
    table: 'portfolio_personal_projects',
    fields: [
      'title', 'tagline_th', 'tagline_en', 'badge_th', 'badge_en',
      'description_th', 'description_en', 'image_url', 'project_url',
      'hosting_badge', 'tech_stack', 'highlights_th', 'highlights_en',
      'sort_order', 'is_visible',
    ],
  },
  internships: {
    table: 'portfolio_internships',
    fields: [
      'company_th', 'company_en', 'role_th', 'role_en',
      'start_date_th', 'end_date_th', 'start_date_en', 'end_date_en',
      'description_th', 'description_en', 'logo_url', 'sort_order', 'is_visible',
    ],
  },
};

const pickFields = (body, allowedFields) => {
  const result = {};
  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      result[field] = body[field];
    }
  }
  return result;
};

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.email !== ADMIN_EMAIL) {
    return { supabase, error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }
  return { supabase, error: null };
}

export async function GET(request, context) {
  const { section } = await context.params;
  const config = SECTION_CONFIG[section];
  if (!config) {
    return NextResponse.json({ error: 'Invalid section' }, { status: 400 });
  }

  const { supabase, error: authError } = await requireAdmin();
  if (authError) return authError;

  if (config.single) {
    const { data, error } = await supabase.from(config.table).select('*').eq('id', 1).maybeSingle();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data || {});
  }

  const { data, error } = await supabase
    .from(config.table)
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data || []);
}

export async function POST(request, context) {
  const { section } = await context.params;
  const config = SECTION_CONFIG[section];
  if (!config || config.single) {
    return NextResponse.json({ error: 'Invalid section for POST' }, { status: 400 });
  }

  const { supabase, error: authError } = await requireAdmin();
  if (authError) return authError;

  try {
    const body = await request.json();
    const payload = pickFields(body, config.fields);

    const { data, error } = await supabase
      .from(config.table)
      .insert([payload])
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    revalidatePath('/');
    return NextResponse.json(data, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Invalid payload' }, { status: 400 });
  }
}

export async function PATCH(request, context) {
  const { section } = await context.params;
  const config = SECTION_CONFIG[section];
  if (!config) {
    return NextResponse.json({ error: 'Invalid section' }, { status: 400 });
  }

  const { supabase, error: authError } = await requireAdmin();
  if (authError) return authError;

  try {
    const body = await request.json();
    const payload = pickFields(body, config.fields);
    payload.updated_at = new Date().toISOString();

    if (config.single) {
      const { data, error } = await supabase
        .from(config.table)
        .upsert([{ id: 1, ...payload }], { onConflict: 'id' })
        .select()
        .single();

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });

      revalidatePath('/');
      return NextResponse.json(data);
    }

    if (!body.id) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from(config.table)
      .update(payload)
      .eq('id', body.id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    revalidatePath('/');
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Invalid payload' }, { status: 400 });
  }
}

export async function DELETE(request, context) {
  const { section } = await context.params;
  const config = SECTION_CONFIG[section];
  if (!config || config.single) {
    return NextResponse.json({ error: 'Invalid section for DELETE' }, { status: 400 });
  }

  const { supabase, error: authError } = await requireAdmin();
  if (authError) return authError;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }

  const { error } = await supabase.from(config.table).delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  revalidatePath('/');
  return NextResponse.json({ success: true });
}
