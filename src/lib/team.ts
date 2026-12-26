import { useSyncExternalStore } from 'react'
import {
  FALLBACK_DEPARTMENTS,
  FALLBACK_MANDATES,
  FALLBACK_TEAMS,
  type ClubTeam,
  type Mandate,
  type MemberAssignment,
  type RoleLevel,
  type TeamDepartment,
  type TeamMember,
} from '../content/teamSnapshot'
import { getSupabase } from './supabase'

// Live team hierarchy synced from Supabase (mandates, departments, teams, members, member_assignments),
// following the same snapshot-first + useSyncExternalStore pattern as src/lib/data.ts.

export type TeamData = {
  mandates: Mandate[]
  departments: TeamDepartment[]
  teams: ClubTeam[]
  assignments: MemberAssignment[]
  live: boolean
  loading: boolean
}

let state: TeamData = {
  mandates: FALLBACK_MANDATES,
  departments: FALLBACK_DEPARTMENTS,
  teams: FALLBACK_TEAMS,
  assignments: [],
  live: false,
  loading: true,
}

const subs = new Set<() => void>()
let started = false

type Row = Record<string, unknown>

const str = (v: unknown) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '')
const optStr = (v: unknown) => {
  const s = typeof v === 'string' ? v.trim() : ''
  return s || null
}
const safeUrl = (v: unknown) => {
  const s = optStr(v)
  if (!s) return null
  return /^https?:\/\//i.test(s) ? s : null
}
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0)

const ROLE_LEVELS = new Set<RoleLevel>(['president', 'vice_president', 'department_manager', 'team_leader', 'member'])

function notify() {
  subs.forEach((cb) => cb())
}

async function refresh() {
  const supabase = await getSupabase()
  if (!supabase) {
    state = { ...state, loading: false }
    notify()
    return
  }
  try {
    const q = (table: string) =>
      supabase
        .from(table)
        .select('*')
        .then((r) => (r.error ? Promise.reject(r.error) : (r.data as Row[])))

    const [mandateRows, deptRows, teamRows, memberRows, assignmentRows] = await Promise.all([
      q('mandates'),
      q('departments'),
      q('teams'),
      q('members'),
      q('member_assignments'),
    ])

    const mandates: Mandate[] = mandateRows
      .filter((m) => m.is_public !== false && str(m.code))
      .map((m) => ({
        code: str(m.code),
        label: str(m.label) || str(m.code),
        isCurrent: Boolean(m.is_current),
        sortOrder: num(m.sort_order),
      }))
      .sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent) || a.sortOrder - b.sortOrder || b.code.localeCompare(a.code))

    const departments: TeamDepartment[] = deptRows
      .filter((d) => str(d.id) && str(d.name))
      .map((d) => ({
        id: str(d.id),
        code: str(d.code) || str(d.id).toUpperCase().slice(0, 3),
        name: str(d.name),
        accent: str(d.accent) || '#FFD524',
        description: optStr(d.description),
        sortOrder: num(d.sort_order),
      }))
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))

    const teams: ClubTeam[] = teamRows
      .filter((t) => str(t.id) && str(t.department_id) && str(t.name))
      .map((t) => ({
        id: str(t.id),
        departmentId: str(t.department_id),
        name: str(t.name),
        description: optStr(t.description),
        sortOrder: num(t.sort_order),
      }))
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))

    const memberMap = new Map<string, TeamMember>()
    for (const m of memberRows) {
      const id = str(m.id)
      const fullName = str(m.full_name)
      if (!id || !fullName || m.is_public === false) continue
      memberMap.set(id, {
        id,
        fullName,
        photoUrl: safeUrl(m.photo_url),
        bio: optStr(m.bio),
        linkedinUrl: safeUrl(m.linkedin_url),
        githubUrl: safeUrl(m.github_url),
        instagramUrl: safeUrl(m.instagram_url),
      })
    }

    const assignments: MemberAssignment[] = []
    for (const a of assignmentRows) {
      const id = str(a.id)
      const memberId = str(a.member_id)
      const mandateCode = str(a.mandate_code)
      const rawRole = str(a.role_level) as RoleLevel
      const member = memberMap.get(memberId)
      if (!id || !member || !mandateCode || !ROLE_LEVELS.has(rawRole) || a.is_active === false) continue
      assignments.push({
        id,
        memberId,
        mandateCode,
        roleLevel: rawRole,
        roleTitle: optStr(a.role_title),
        departmentId: optStr(a.department_id),
        teamId: optStr(a.team_id),
        sortOrder: num(a.sort_order),
        member,
      })
    }
    assignments.sort((a, b) => a.sortOrder - b.sortOrder || a.member.fullName.localeCompare(b.member.fullName))

    state = {
      mandates: mandates.length ? mandates : FALLBACK_MANDATES,
      departments: departments.length ? departments : FALLBACK_DEPARTMENTS,
      teams: teams.length ? teams : FALLBACK_TEAMS,
      assignments,
      live: true,
      loading: false,
    }
    notify()
  } catch (e) {
    console.warn('House of Ideas: live team directory unavailable, showing department structure.', e)
    state = { ...state, loading: false }
    notify()
  }
}

export function useTeamData() {
  if (!started) {
    started = true
    void refresh()
  }
  return useSyncExternalStore(
    (cb) => (subs.add(cb), () => void subs.delete(cb)),
    () => state,
    () => state,
  )
}

export function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'HOI'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}
