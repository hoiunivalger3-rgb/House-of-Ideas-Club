# House of Ideas — Team Directory & Supabase Setup

This folder holds the SQL schema and CSV import templates for the `/team` portfolio page.

## 1. Apply the schema in Supabase
1. Open your Supabase project SQL Editor (`uptlgxgakoqfrztnfwok.supabase.co`).
2. Paste and run [`migrations/20261226_club_team.sql`](./migrations/20261226_club_team.sql).
3. This creates 5 tables with Row Level Security (public read-only for published rows):
   - `mandates` (seeded with `2026-2027`)
   - `departments` (seeded with `SC`, `HR`, `ER`, `IT`, `MK`, `IN`)
   - `teams` (seeded with all 20 teams)
   - `members` (public showcase fields only)
   - `member_assignments` (links people to roles, departments, teams, and mandates)

## 2. Upload member photos to Cloudinary
- Put portraits inside a folder such as `hoi/members/2026-2027/`.
- Square or `4:5` portrait framing works best — the site automatically serves optimized crops using `f_auto,q_auto,c_fill,g_face`.
- Leave `photo_url` blank if a member has no photo yet (an initials avatar is shown automatically).

## 3. Add members via Table Editor or CSV
1. Import or add rows to `members` using the columns in [`templates/members.csv`](./templates/members.csv).
2. Copy each member's generated `id` (UUID) into `member_assignments` following [`templates/member_assignments.csv`](./templates/member_assignments.csv).
3. Hierarchy rules enforced by the database:
   - `president` / `vice_president`: leave `department_id` and `team_id` empty.
   - `department_manager`: set `department_id`, leave `team_id` empty.
   - `team_leader` / `member`: set both `department_id` and `team_id` (the team must belong to that department).

## 4. Valid `department_id` and `team_id` slugs

| Department (`department_id`) | Code | Teams (`team_id`) |
|---|---|---|
| `secretariat` | `SC` | `sc-demands`, `sc-research-and-development`, `sc-pv` |
| `human-resources` | `HR` | `hr-evaluation`, `hr-recruitments`, `hr-rapport`, `hr-planning` |
| `external-relations` | `ER` | `er-company-visits`, `er-career-development`, `er-sponsorship-partnership` |
| `information-technologies` | `IT` | `it-development`, `it-database`, `it-research-and-creation` |
| `marketing` | `MK` | `mk-social-media-managers`, `mk-design`, `mk-production`, `mk-research-and-development` |
| `internal-activities` | `IN` | `in-edufan`, `in-trail-and-joy`, `in-organizart` |
