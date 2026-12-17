import { createClient } from '@/utils/supabase/server';
import {
  profileData as fallbackProfile,
  educationData as fallbackEducations,
  projectsData as fallbackProjects,
  personalProjectData as fallbackPersonalProject,
  internshipsData as fallbackInternships,
} from '@/app/data/portfolio';

const DEFAULT_SKILL_GROUPS = [
  {
    id: 'fallback-frontend',
    title: 'Front-end',
    iconKey: 'desktop',
    sortOrder: 1,
    isVisible: true,
    skills: [
      { id: 's-1', name: 'HTML', percent: 80, sortOrder: 1 },
      { id: 's-2', name: 'CSS', percent: 85, sortOrder: 2 },
      { id: 's-3', name: 'JavaScript', percent: 65, sortOrder: 3 },
    ],
  },
  {
    id: 'fallback-backend',
    title: 'Back-end',
    iconKey: 'dns',
    sortOrder: 2,
    isVisible: true,
    skills: [
      { id: 's-4', name: 'Node.js', percent: 50, sortOrder: 1 },
      { id: 's-5', name: 'MySQL', percent: 75, sortOrder: 2 },
    ],
  },
  {
    id: 'fallback-framework',
    title: 'Framework',
    iconKey: 'widgets',
    sortOrder: 3,
    isVisible: true,
    skills: [
      { id: 's-6', name: 'React.js', percent: 80, sortOrder: 1 },
      { id: 's-7', name: 'Vite', percent: 70, sortOrder: 2 },
      { id: 's-8', name: 'Tailwind', percent: 65, sortOrder: 3 },
    ],
  },
  {
    id: 'fallback-vcs',
    title: 'Version Control',
    iconKey: 'split',
    sortOrder: 4,
    isVisible: true,
    skills: [
      { id: 's-9', name: 'Git', percent: 70, sortOrder: 1 },
      { id: 's-10', name: 'GitHub', percent: 70, sortOrder: 2 },
    ],
  },
];

export function getFallbackPortfolioData() {
  return {
    source: 'fallback',
    profile: {
      nameTh: fallbackProfile.name,
      nameEn: fallbackProfile.nameEn,
      bioTh: fallbackProfile.bio,
      bioEn: fallbackProfile.bioEn,
      facultyTh: fallbackProfile.faculty,
      facultyEn: fallbackProfile.facultyEn,
      phone: fallbackProfile.phone,
      email: fallbackProfile.email,
      linkedin: fallbackProfile.linkedin,
      github: fallbackProfile.github,
      avatarUrl: '/20241009_083423_368.JPG',
      captionLeftTh: 'ชั้นปีที่ 3 • D.S.T.',
      captionLeftEn: 'B.SC. D.S.T.',
      captionRight: 'MAHIDOL ICT',
    },
    educations: fallbackEducations.map((e, idx) => ({
      id: String(e.id),
      schoolTh: e.schoolTh,
      schoolEn: e.schoolEn,
      degreeTh: e.degreeTh,
      degreeEn: e.degreeEn,
      yearsTh: e.yearsTh,
      yearsEn: e.yearsEn,
      sortOrder: idx + 1,
      isVisible: true,
    })),
    skillGroups: DEFAULT_SKILL_GROUPS,
    projects: fallbackProjects.map((p, idx) => ({
      id: p.id,
      title: p.title,
      descriptionTh: p.descriptionTh || p.description || '',
      descriptionEn: p.descriptionEn || p.description || '',
      courseTh: p.courseTh || '',
      courseEn: p.courseEn || '',
      imageUrl: p.imageUrl || p.image || '',
      images: Array.isArray(p.images) ? p.images : [],
      links: Array.isArray(p.links) ? p.links : [],
      status: p.tags?.[1] || 'success',
      hostingTag: p.hostingTag || '',
      sortOrder: idx + 1,
      isVisible: true,
    })),
    personalProjects: fallbackPersonalProject
      ? [
          {
            id: fallbackPersonalProject.id,
            title: fallbackPersonalProject.title,
            taglineTh: fallbackPersonalProject.taglineTh,
            taglineEn: fallbackPersonalProject.taglineEn,
            badgeTh: 'โปรเจกต์ส่วนตัว Full-Stack',
            badgeEn: 'Personal Full-Stack Project',
            descriptionTh: fallbackPersonalProject.descriptionTh,
            descriptionEn: fallbackPersonalProject.descriptionEn,
            imageUrl: fallbackPersonalProject.image || '/fintrack/fintrack-dashboard.jpg',
            projectUrl: fallbackPersonalProject.projectUrl,
            hostingBadge: `Backend: Hosted on ${fallbackPersonalProject.hosting?.backend || 'Render'}`,
            techStack: fallbackPersonalProject.techStack || [],
            highlightsTh: fallbackPersonalProject.highlightsTh || [],
            highlightsEn: fallbackPersonalProject.highlightsEn || [],
            sortOrder: 1,
            isVisible: true,
          },
        ]
      : [],
    internships: fallbackInternships.map((item, idx) => ({
      id: item.id,
      companyTh: item.companyTh || item.company || '',
      companyEn: item.companyEn || item.company || '',
      roleTh: item.roleTh || item.role || '',
      roleEn: item.roleEn || item.role || '',
      startDateTh: item.startDateTh || '',
      endDateTh: item.endDateTh || '',
      startDateEn: item.startDateEn || '',
      endDateEn: item.endDateEn || '',
      descriptionTh: item.descriptionTh || '',
      descriptionEn: item.descriptionEn || '',
      logoUrl: item.imageUrl || '',
      sortOrder: idx + 1,
      isVisible: true,
    })),
  };
}

export async function getPortfolioData({ includeHidden = false } = {}) {
  const fallback = getFallbackPortfolioData();

  try {
    const supabase = await createClient();

    const [
      profileRes,
      eduRes,
      groupRes,
      skillRes,
      projRes,
      personalRes,
      internRes,
    ] = await Promise.all([
      supabase.from('portfolio_profile').select('*').eq('id', 1).maybeSingle(),
      supabase.from('portfolio_educations').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
      supabase.from('portfolio_skill_groups').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
      supabase.from('portfolio_skills').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
      supabase.from('portfolio_projects').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
      supabase.from('portfolio_personal_projects').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
      supabase.from('portfolio_internships').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
    ]);

    // If CMS tables don't exist yet in Supabase, return static fallback cleanly
    const anyMissingTable = [profileRes, eduRes, groupRes, skillRes, projRes, personalRes, internRes].some(
      (r) => r.error && (r.error.code === '42P01' || r.error.code === 'PGRST205')
    );
    if (anyMissingTable) {
      return fallback;
    }

    const p = profileRes.data;
    const profile = p
      ? {
          nameTh: p.name_th,
          nameEn: p.name_en,
          bioTh: p.bio_th,
          bioEn: p.bio_en,
          facultyTh: p.faculty_th,
          facultyEn: p.faculty_en,
          phone: p.phone,
          email: p.email,
          linkedin: p.linkedin,
          github: p.github,
          avatarUrl: p.avatar_url || '/20241009_083423_368.JPG',
          captionLeftTh: p.caption_left_th || 'ชั้นปีที่ 3 • D.S.T.',
          captionLeftEn: p.caption_left_en || 'B.SC. D.S.T.',
          captionRight: p.caption_right || 'MAHIDOL ICT',
        }
      : fallback.profile;

    const filterVisible = (list) => (includeHidden ? list : list.filter((item) => item.isVisible !== false));

    const educations = !eduRes.error && Array.isArray(eduRes.data)
      ? filterVisible(
          eduRes.data.map((e) => ({
            id: e.id,
            schoolTh: e.school_th,
            schoolEn: e.school_en,
            degreeTh: e.degree_th,
            degreeEn: e.degree_en,
            yearsTh: e.years_th,
            yearsEn: e.years_en,
            sortOrder: e.sort_order,
            isVisible: e.is_visible,
          }))
        )
      : fallback.educations;

    const skillsByGroup = {};
    if (!skillRes.error && Array.isArray(skillRes.data)) {
      skillRes.data.forEach((s) => {
        if (!skillsByGroup[s.group_id]) skillsByGroup[s.group_id] = [];
        skillsByGroup[s.group_id].push({
          id: s.id,
          groupId: s.group_id,
          name: s.name,
          percent: s.percent,
          sortOrder: s.sort_order,
        });
      });
    }

    const skillGroups = !groupRes.error && Array.isArray(groupRes.data)
      ? filterVisible(
          groupRes.data.map((g) => ({
            id: g.id,
            title: g.title,
            iconKey: g.icon_key || 'desktop',
            sortOrder: g.sort_order,
            isVisible: g.is_visible,
            skills: skillsByGroup[g.id] || [],
          }))
        )
      : fallback.skillGroups;

    const projects = !projRes.error && Array.isArray(projRes.data)
      ? filterVisible(
          projRes.data.map((pr) => ({
            id: pr.id,
            title: pr.title,
            descriptionTh: pr.description_th,
            descriptionEn: pr.description_en,
            courseTh: pr.course_th,
            courseEn: pr.course_en,
            imageUrl: pr.image_url,
            images: Array.isArray(pr.images) ? pr.images : [],
            links: Array.isArray(pr.links) ? pr.links : [],
            status: pr.status || 'success',
            hostingTag: pr.hosting_tag || '',
            sortOrder: pr.sort_order,
            isVisible: pr.is_visible,
          }))
        )
      : fallback.projects;

    const personalProjects = !personalRes.error && Array.isArray(personalRes.data)
      ? filterVisible(
          personalRes.data.map((pp) => ({
            id: pp.id,
            title: pp.title,
            taglineTh: pp.tagline_th,
            taglineEn: pp.tagline_en,
            badgeTh: pp.badge_th,
            badgeEn: pp.badge_en,
            descriptionTh: pp.description_th,
            descriptionEn: pp.description_en,
            imageUrl: pp.image_url,
            projectUrl: pp.project_url,
            hostingBadge: pp.hosting_badge,
            techStack: Array.isArray(pp.tech_stack) ? pp.tech_stack : [],
            highlightsTh: Array.isArray(pp.highlights_th) ? pp.highlights_th : [],
            highlightsEn: Array.isArray(pp.highlights_en) ? pp.highlights_en : [],
            sortOrder: pp.sort_order,
            isVisible: pp.is_visible,
          }))
        )
      : fallback.personalProjects;

    const internships = !internRes.error && Array.isArray(internRes.data)
      ? filterVisible(
          internRes.data.map((it) => ({
            id: it.id,
            companyTh: it.company_th,
            companyEn: it.company_en,
            roleTh: it.role_th,
            roleEn: it.role_en,
            startDateTh: it.start_date_th,
            endDateTh: it.end_date_th,
            startDateEn: it.start_date_en,
            endDateEn: it.end_date_en,
            descriptionTh: it.description_th,
            descriptionEn: it.description_en,
            logoUrl: it.logo_url,
            sortOrder: it.sort_order,
            isVisible: it.is_visible,
          }))
        )
      : fallback.internships;

    return {
      source: 'supabase',
      profile,
      educations,
      skillGroups,
      projects,
      personalProjects,
      internships,
    };
  } catch (err) {
    console.error('Failed to load portfolio data from Supabase, using fallback:', err);
    return fallback;
  }
}
