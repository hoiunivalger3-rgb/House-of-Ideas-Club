// Offline/pre-migration fallback for the /team portfolio page.
// Mirrors the structure seeded by supabase/migrations/20261226_club_team.sql so the page
// stays readable even before the tables are created or if Supabase is unreachable.

export type RoleLevel = 'president' | 'vice_president' | 'department_manager' | 'team_leader' | 'member'

export type Mandate = {
  code: string
  label: string
  isCurrent: boolean
  sortOrder: number
}

export type TeamDepartment = {
  id: string
  code: string
  name: string
  accent: string
  description: string | null
  sortOrder: number
}

export type ClubTeam = {
  id: string
  departmentId: string
  name: string
  description: string | null
  sortOrder: number
}

export type TeamMember = {
  id: string
  fullName: string
  photoUrl: string | null
  bio: string | null
  linkedinUrl: string | null
  githubUrl: string | null
  instagramUrl: string | null
}

export type MemberAssignment = {
  id: string
  memberId: string
  mandateCode: string
  roleLevel: RoleLevel
  roleTitle: string | null
  departmentId: string | null
  teamId: string | null
  sortOrder: number
  member: TeamMember
}

export const FALLBACK_MANDATES: Mandate[] = [{ code: '2026-2027', label: '2026–2027', isCurrent: true, sortOrder: 1 }]

export const FALLBACK_DEPARTMENTS: TeamDepartment[] = [
  { id: 'secretariat', code: 'SC', name: 'Secretariat', accent: '#E4D8FF', description: null, sortOrder: 1 },
  { id: 'human-resources', code: 'HR', name: 'Human Resources', accent: '#FFD524', description: null, sortOrder: 2 },
  { id: 'external-relations', code: 'ER', name: 'External Relations', accent: '#FFB347', description: null, sortOrder: 3 },
  { id: 'information-technologies', code: 'IT', name: 'Information Technologies', accent: '#B58CFF', description: null, sortOrder: 4 },
  { id: 'marketing', code: 'MK', name: 'Marketing', accent: '#FF8A5B', description: null, sortOrder: 5 },
  { id: 'internal-activities', code: 'IN', name: 'Internal Activities', accent: '#FF7AB6', description: null, sortOrder: 6 },
]

export const FALLBACK_TEAMS: ClubTeam[] = [
  // SC
  { id: 'sc-demands', departmentId: 'secretariat', name: 'Demands', description: null, sortOrder: 1 },
  { id: 'sc-research-and-development', departmentId: 'secretariat', name: 'Research and development', description: null, sortOrder: 2 },
  { id: 'sc-pv', departmentId: 'secretariat', name: 'PV', description: null, sortOrder: 3 },
  // HR
  { id: 'hr-evaluation', departmentId: 'human-resources', name: 'Evaluation', description: null, sortOrder: 1 },
  { id: 'hr-recruitments', departmentId: 'human-resources', name: 'Recruitments', description: null, sortOrder: 2 },
  { id: 'hr-rapport', departmentId: 'human-resources', name: 'Rapport', description: null, sortOrder: 3 },
  { id: 'hr-planning', departmentId: 'human-resources', name: 'Planning', description: null, sortOrder: 4 },
  // ER
  { id: 'er-company-visits', departmentId: 'external-relations', name: 'Company visits and exploration', description: null, sortOrder: 1 },
  { id: 'er-career-development', departmentId: 'external-relations', name: 'Career development and opportunities', description: null, sortOrder: 2 },
  { id: 'er-sponsorship-partnership', departmentId: 'external-relations', name: 'Sponsorship & partnership', description: null, sortOrder: 3 },
  // IT
  { id: 'it-development', departmentId: 'information-technologies', name: 'Development', description: null, sortOrder: 1 },
  { id: 'it-database', departmentId: 'information-technologies', name: 'Database', description: null, sortOrder: 2 },
  { id: 'it-research-and-creation', departmentId: 'information-technologies', name: 'Research and Creation', description: null, sortOrder: 3 },
  // MK
  { id: 'mk-social-media-managers', departmentId: 'marketing', name: 'Social media managers', description: null, sortOrder: 1 },
  { id: 'mk-design', departmentId: 'marketing', name: 'Design', description: null, sortOrder: 2 },
  { id: 'mk-production', departmentId: 'marketing', name: 'Production', description: null, sortOrder: 3 },
  { id: 'mk-research-and-development', departmentId: 'marketing', name: 'Research and development', description: null, sortOrder: 4 },
  // IN
  { id: 'in-edufan', departmentId: 'internal-activities', name: 'Edufan', description: null, sortOrder: 1 },
  { id: 'in-trail-and-joy', departmentId: 'internal-activities', name: 'Trail and joy', description: null, sortOrder: 2 },
  { id: 'in-organizart', departmentId: 'internal-activities', name: 'Organizart', description: null, sortOrder: 3 },
]

export const ROLE_LABELS: Record<RoleLevel, string> = {
  president: 'President',
  vice_president: 'Vice President',
  department_manager: 'Department Manager',
  team_leader: 'Team Leader',
  member: 'Member',
}
