import type { GlyphKey } from '../world/glyphs'

// The six departments and their services, exactly as the club lists them (houseofideas.club, "our Departements").
// `glyph` picks the point formation each one cuts to; `accent` tints it and the department's name.

export type Department = { id: string; name: string; short: string; glyph: GlyphKey; accent: string; services: string[] }

export const DEPARTMENTS: Department[] = [
  { id: 'human-resources', name: 'Human Resources', short: 'HR', glyph: 'hr', accent: '#FFD524', services: ['Evaluation', 'Recruitments', 'Rapport', 'Planning'] },
  { id: 'information-technologies', name: 'Information Technologies', short: 'IT', glyph: 'it', accent: '#B58CFF', services: ['Development', 'Database', 'Research and Creation'] },
  {
    id: 'external-relations',
    name: 'External Relations',
    short: 'ER',
    glyph: 'er',
    accent: '#FFB347',
    services: ['Company visits and exploration', 'Career development and opportunities', 'Sponsorship & partnership'],
  },
  { id: 'internal-activities', name: 'Internal Activities', short: 'IN', glyph: 'ia', accent: '#FF7AB6', services: ['Edufan', 'Trail and joy', 'Organizart'] },
  { id: 'secretariat', name: 'Secretariat', short: 'SC', glyph: 'sec', accent: '#E4D8FF', services: ['Demands', 'Research and development', 'PV'] },
  { id: 'marketing', name: 'Marketing', short: 'MK', glyph: 'mkt', accent: '#FF8A5B', services: ['Social media managers', 'Design', 'Production', 'Research and development'] },
]
