import { Search, X } from 'lucide-react'
import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { useSearchParams } from 'react-router'
import { Dialog } from '../components/Dialog'
import { MemberCard, MemberSocials } from '../components/MemberCard'
import { ROLE_LABELS, type MemberAssignment, type TeamMember } from '../content/teamSnapshot'
import { cldPortrait } from '../lib/cld'
import { cn } from '../lib/cn'
import { getInitials, useTeamData } from '../lib/team'
import { useFrozenWorld } from '../world/freeze'
import { PageHead } from './PageHead'

function ProfileModal({
  member,
  assignments,
  deptName,
  deptAccent,
  teamName,
  mandateLabel,
  onClose,
}: {
  member: TeamMember | null
  assignments: MemberAssignment[]
  deptName: (id: string | null) => string | null
  deptAccent: (id: string | null) => string
  teamName: (id: string | null) => string | null
  mandateLabel: (code: string) => string
  onClose: () => void
}) {
  const [imgFailed, setImgFailed] = useState(false)
  useEffect(() => setImgFailed(false), [member?.id])
  const history = useMemo(
    () => (member ? assignments.filter((a) => a.memberId === member.id) : []),
    [member, assignments],
  )

  return (
    <Dialog open={Boolean(member)} onClose={onClose} title="Member profile">
      {member && (
        <div className="space-y-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="aspect-square w-28 shrink-0 overflow-hidden border hairline bg-night sm:w-32">
              {member.photoUrl && !imgFailed ? (
                <img
                  src={cldPortrait(member.photoUrl, 480)}
                  alt={member.fullName}
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="grid h-full w-full place-items-center font-display text-3xl font-semibold text-white/90">
                  {getInitials(member.fullName)}
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white">{member.fullName}</h2>
              <div className="mt-4">
                <MemberSocials member={member} />
              </div>
            </div>
          </div>

          {member.bio && (
            <div>
              <p className="t-eyebrow mb-2 text-mute">About</p>
              <p className="leading-relaxed text-bone/85">{member.bio}</p>
            </div>
          )}

          {history.length > 0 && (
            <div>
              <p className="t-eyebrow mb-3 text-mute">Roles in House of Ideas</p>
              <ul className="divide-y hairline border-y hairline">
                {history.map((a) => {
                  const accent = deptAccent(a.departmentId)
                  const dept = deptName(a.departmentId)
                  const team = teamName(a.teamId)
                  return (
                    <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                      <div>
                        <p className="font-display font-semibold text-white">{a.roleTitle || ROLE_LABELS[a.roleLevel]}</p>
                        {(dept || team) && (
                          <p className="text-sm text-mute">
                            {[dept, team].filter(Boolean).join(' · ')}
                          </p>
                        )}
                      </div>
                      <span
                        className="chip"
                        style={{ borderColor: `color-mix(in srgb, ${accent} 45%, transparent)`, color: accent }}
                      >
                        {mandateLabel(a.mandateCode)}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>
      )}
    </Dialog>
  )
}

export default function TeamPage() {
  useFrozenWorld()
  const { mandates, departments, teams, assignments, loading } = useTeamData()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<TeamMember | null>(null)

  const defaultMandate = mandates.find((m) => m.isCurrent)?.code ?? mandates[0]?.code ?? '2026-2027'
  const activeMandate = params.get('mandate') && mandates.some((m) => m.code === params.get('mandate')) ? params.get('mandate')! : defaultMandate
  const activeDept = params.get('dept') && departments.some((d) => d.id === params.get('dept')) ? params.get('dept')! : 'all'

  const setFilter = (key: 'mandate' | 'dept', value: string) => {
    const next = new URLSearchParams(params)
    if ((key === 'dept' && value === 'all') || (key === 'mandate' && value === defaultMandate)) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const normalizedQuery = query.trim().toLowerCase()

  const mandateAssignments = useMemo(
    () => assignments.filter((a) => a.mandateCode === activeMandate),
    [assignments, activeMandate],
  )

  const matchesQuery = (a: MemberAssignment, teamLabel = '') => {
    if (!normalizedQuery) return true
    const roleLabel = a.roleTitle || ROLE_LABELS[a.roleLevel]
    return (
      a.member.fullName.toLowerCase().includes(normalizedQuery) ||
      roleLabel.toLowerCase().includes(normalizedQuery) ||
      teamLabel.toLowerCase().includes(normalizedQuery)
    )
  }

  const execBoard = useMemo(
    () =>
      mandateAssignments
        .filter((a) => (a.roleLevel === 'president' || a.roleLevel === 'vice_president') && matchesQuery(a))
        .sort((a, b) => {
          const rank = (r: MemberAssignment['roleLevel']) => (r === 'president' ? 0 : 1)
          return rank(a.roleLevel) - rank(b.roleLevel) || a.sortOrder - b.sortOrder
        }),
    [mandateAssignments, normalizedQuery],
  )

  const uniqueMemberCount = useMemo(
    () => new Set(mandateAssignments.map((a) => a.memberId)).size,
    [mandateAssignments],
  )

  const visibleDepartments = useMemo(
    () => (activeDept === 'all' ? departments : departments.filter((d) => d.id === activeDept)),
    [departments, activeDept],
  )

  const deptById = useMemo(() => new Map(departments.map((d) => [d.id, d])), [departments])
  const teamById = useMemo(() => new Map(teams.map((t) => [t.id, t])), [teams])
  const mandateByCode = useMemo(() => new Map(mandates.map((m) => [m.code, m])), [mandates])

  const hasExecSection = activeDept === 'all'

  return (
    <>
      <PageHead eyebrow="House of Ideas · Organization" title="Meet the house">
        <p className="max-w-[32rem] text-mute">
          From the executive board to the six departments and twenty teams turning student ideas into projects at the University of Algiers 3.
        </p>
        <p className="t-mono text-bone">
          {departments.length} departments · {teams.length} teams ·{' '}
          {loading ? 'syncing…' : `${uniqueMemberCount} ${uniqueMemberCount === 1 ? 'member' : 'members'}`}
        </p>
      </PageHead>

      <section data-act="page" className="shell space-y-16 pb-[16vh]" aria-label="Club hierarchy and members">
        {/* Controls: mandate switcher, department filters, search */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by department">
              <button
                type="button"
                aria-pressed={activeDept === 'all'}
                onClick={() => setFilter('dept', 'all')}
                className={cn(
                  'chip h-9 cursor-pointer bg-night/60 transition-colors hover:bg-bone hover:text-ink',
                  activeDept === 'all' && '!border-gold !bg-gold !text-ink',
                )}
              >
                All departments
              </button>
              {departments.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={activeDept === d.id}
                  onClick={() => setFilter('dept', d.id)}
                  className={cn(
                    'chip h-9 cursor-pointer bg-night/60 transition-colors hover:bg-bone hover:text-ink',
                    activeDept === d.id && '!text-ink',
                  )}
                  style={
                    activeDept === d.id
                      ? ({ background: d.accent, borderColor: d.accent } as CSSProperties)
                      : ({ borderColor: `color-mix(in srgb, ${d.accent} 40%, transparent)` } as CSSProperties)
                  }
                >
                  <span
                    className="size-1.5 rounded-full"
                    style={{ background: activeDept === d.id ? '#141126' : d.accent }}
                    aria-hidden="true"
                  />
                  {d.code}
                </button>
              ))}
            </div>

            {mandates.length > 1 && (
              <div className="flex items-center gap-1.5" role="group" aria-label="Select mandate">
                {mandates.map((m) => (
                  <button
                    key={m.code}
                    type="button"
                    aria-pressed={activeMandate === m.code}
                    onClick={() => setFilter('mandate', m.code)}
                    className={cn(
                      'chip h-9 cursor-pointer bg-night/60 transition-colors hover:bg-bone hover:text-ink',
                      activeMandate === m.code && '!border-bone !bg-bone !text-ink',
                    )}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative max-w-md">
            <Search size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-mute" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search member, role, or team…"
              aria-label="Search member, role, or team"
              className="h-11 w-full border hairline bg-night/70 pr-10 pl-10 text-sm text-bone placeholder:text-mute/75 focus:border-gold focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 grid size-7 -translate-y-1/2 place-items-center text-mute hover:text-white"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>

        {/* Executive Board */}
        {hasExecSection && (!normalizedQuery || execBoard.length > 0) && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b hairline pb-4">
              <div>
                <p className="t-eyebrow text-gold">00 — Executive board</p>
                <h2 className="t-act mt-2 text-white">Leadership</h2>
              </div>
              <span className="t-mono text-xs text-mute">
                Mandate {mandateByCode.get(activeMandate)?.label ?? activeMandate}
              </span>
            </div>

            {execBoard.length > 0 ? (
              <div className="grid gap-4 lg:grid-cols-2">
                {execBoard.map((a) => (
                  <MemberCard
                    key={a.id}
                    assignment={a}
                    accent={a.roleLevel === 'president' ? '#FFD524' : '#B58CFF'}
                    variant="exec"
                    onSelect={setSelected}
                  />
                ))}
              </div>
            ) : (
              <div className="grid gap-4 lg:grid-cols-2">
                {['President', 'Vice President'].map((title) => (
                  <div key={title} className="border border-dashed hairline bg-night-up/35 px-6 py-8">
                    <p className="t-eyebrow text-gold">{title}</p>
                    <p className="mt-2 text-sm text-mute">
                      {loading ? 'Loading from database…' : 'Not published yet — add this role in Supabase to display it here.'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Departments & Teams */}
        <div className="space-y-20">
          {visibleDepartments.map((dept, index) => {
            const deptTeams = teams.filter((t) => t.departmentId === dept.id)
            const deptAssignments = mandateAssignments.filter((a) => a.departmentId === dept.id)
            const managers = deptAssignments.filter((a) => a.roleLevel === 'department_manager' && matchesQuery(a, dept.name))

            const teamGroups = deptTeams
              .map((team) => {
                const rawTeamMembers = deptAssignments.filter((a) => a.teamId === team.id)
                const leaders = rawTeamMembers.filter((a) => a.roleLevel === 'team_leader' && matchesQuery(a, team.name))
                const members = rawTeamMembers.filter((a) => a.roleLevel === 'member' && matchesQuery(a, team.name))
                const teamMatchesName = Boolean(normalizedQuery) && team.name.toLowerCase().includes(normalizedQuery)
                return { team, leaders, members, show: !normalizedQuery || teamMatchesName || leaders.length > 0 || members.length > 0 }
              })
              .filter((g) => g.show)

            if (normalizedQuery && !managers.length && !teamGroups.length) return null

            const deptTotal = new Set(deptAssignments.map((a) => a.memberId)).size
            const numLabel = String((activeDept === 'all' ? index : departments.findIndex((d) => d.id === dept.id)) + 1).padStart(2, '0')

            return (
              <section key={dept.id} id={dept.id} aria-labelledby={`team-dept-${dept.id}`} className="space-y-8 scroll-mt-28">
                {/* Department Header */}
                <div className="grid gap-6 border-b hairline pb-8 lg:grid-cols-[1.15fr_1fr] lg:items-end">
                  <div>
                    <p className="t-mono flex items-center gap-3 text-mute">
                      <span style={{ color: dept.accent }}>{numLabel}</span>
                      <span className="h-px w-8 bg-[var(--line-strong)]" />
                      <span style={{ color: dept.accent }}>{dept.code}</span>
                      <span>· {deptTeams.length} teams</span>
                      {deptTotal > 0 && <span>· {deptTotal} members</span>}
                    </p>
                    <h2 id={`team-dept-${dept.id}`} className="t-act mt-3 text-white">
                      {dept.name}
                    </h2>
                    {dept.description && <p className="mt-3 max-w-[34rem] text-sm text-mute">{dept.description}</p>}
                  </div>

                  {/* Department Manager(s) */}
                  <div className="space-y-3">
                    {managers.length > 0 ? (
                      managers.map((m) => (
                        <MemberCard key={m.id} assignment={m} accent={dept.accent} variant="manager" onSelect={setSelected} />
                      ))
                    ) : (
                      <div
                        className="border border-dashed bg-night-up/35 px-5 py-4"
                        style={{ borderColor: `color-mix(in srgb, ${dept.accent} 35%, var(--line))` }}
                      >
                        <p className="t-eyebrow" style={{ color: dept.accent }}>
                          {dept.code} Manager
                        </p>
                        <p className="mt-1 text-sm text-mute">
                          {loading ? 'Loading…' : 'Manager profile coming soon.'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Teams Grid */}
                <div className="grid gap-5 md:grid-cols-2">
                  {teamGroups.map(({ team, leaders, members }) => (
                    <div
                      key={team.id}
                      className="flex flex-col gap-4 border hairline bg-night-up/45 p-5 backdrop-blur-sm"
                    >
                      <div className="flex items-start justify-between gap-3 border-b hairline pb-3">
                        <div>
                          <h3 className="font-display text-lg font-bold tracking-tight text-white">{team.name}</h3>
                          {team.description && <p className="mt-1 text-xs text-mute">{team.description}</p>}
                        </div>
                        <span
                          className="t-mono shrink-0 text-[11px] uppercase"
                          style={{ color: dept.accent }}
                        >
                          {leaders.length + members.length} {leaders.length + members.length === 1 ? 'person' : 'people'}
                        </span>
                      </div>

                      {leaders.length > 0 && (
                        <div className="space-y-2">
                          <p className="t-eyebrow text-[11px] text-mute">Team leader</p>
                          {leaders.map((leader) => (
                            <MemberCard key={leader.id} assignment={leader} accent={dept.accent} variant="leader" onSelect={setSelected} />
                          ))}
                        </div>
                      )}

                      {members.length > 0 ? (
                        <div className="space-y-2">
                          <p className="t-eyebrow text-[11px] text-mute">Members</p>
                          <div className="grid gap-2">
                            {members.map((m) => (
                              <MemberCard key={m.id} assignment={m} accent={dept.accent} variant="member" onSelect={setSelected} />
                            ))}
                          </div>
                        </div>
                      ) : (
                        leaders.length === 0 && (
                          <p className="py-2 text-sm text-mute/80">
                            {loading ? 'Loading team roster…' : 'No team leader or members published yet.'}
                          </p>
                        )
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )
          })}
        </div>

        {/* Empty search state */}
        {normalizedQuery &&
          !execBoard.length &&
          visibleDepartments.every((dept) => {
            const deptAssignments = mandateAssignments.filter((a) => a.departmentId === dept.id)
            const hasManager = deptAssignments.some((a) => a.roleLevel === 'department_manager' && matchesQuery(a, dept.name))
            const hasTeamMatch = teams
              .filter((t) => t.departmentId === dept.id)
              .some(
                (t) =>
                  t.name.toLowerCase().includes(normalizedQuery) ||
                  deptAssignments.some((a) => a.teamId === t.id && matchesQuery(a, t.name)),
              )
            return !hasManager && !hasTeamMatch
          }) && (
            <div className="border hairline bg-night-up/45 px-6 py-12 text-center">
              <p className="font-display text-xl text-white">No matches for “{query}”</p>
              <button type="button" onClick={() => setQuery('')} className="btn mt-6">
                Clear search
              </button>
            </div>
          )}
      </section>

      <ProfileModal
        member={selected}
        assignments={assignments}
        deptName={(id) => (id ? deptById.get(id)?.name ?? null : null)}
        deptAccent={(id) => (id ? deptById.get(id)?.accent ?? '#FFD524' : '#FFD524')}
        teamName={(id) => (id ? teamById.get(id)?.name ?? null : null)}
        mandateLabel={(code) => mandateByCode.get(code)?.label ?? code}
        onClose={() => setSelected(null)}
      />
    </>
  )
}
