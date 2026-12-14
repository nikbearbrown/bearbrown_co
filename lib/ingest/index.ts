// Public audit directory: a committed snapshot is the only source for rendering.
// The refresh workflow writes it with scripts/ingest-to-file.mjs, separately
// from the Next build. Missing or malformed data must fail the build rather
// than silently publishing starter examples or fetching from GitHub at runtime.
import * as fs from 'node:fs'
import * as path from 'node:path'
import type { AuditEntry } from '@/data/catalog/audit-entry'

const STATIC_FILE = path.join(process.cwd(), 'data', 'catalog', 'audit-entries.json')
let staticEntries: AuditEntry[] | undefined

export async function getAllAuditEntries(): Promise<AuditEntry[]> {
  if (!staticEntries) {
    const entries: unknown = JSON.parse(fs.readFileSync(STATIC_FILE, 'utf8'))
    if (!Array.isArray(entries) || entries.length === 0) {
      throw new Error('The public audit catalog must be a non-empty committed snapshot.')
    }
    staticEntries = entries as AuditEntry[]
  }
  return staticEntries
}

// Get entries for a given type URL slug (e.g. "skills", "agents")
export async function getAuditEntriesByType(typeSlug: string): Promise<AuditEntry[]> {
  const all = await getAllAuditEntries()
  return all.filter(e => e.typeSlug === typeSlug)
}

// Get a single entry by type slug + url slug
export async function getAuditEntry(typeSlug: string, urlSlug: string): Promise<AuditEntry | null> {
  const all = await getAllAuditEntries()
  return all.find(e => e.typeSlug === typeSlug && e.urlSlug === urlSlug) ?? null
}

// ── Ledger pipeline statistics ───────────────────────────────────────────────
// Full-funnel counts from the auditor's ledger.json — how many repos were
// examined, how many failed each gate, and how many cleared.
// Pre-generated locally by the same ingest script; committed with the site.

export interface LedgerStats {
  total: number
  grades: Record<string, number>
  rejectReasons: { reason: string; count: number }[]
  generatedAt: string
}

const LEDGER_STATS_FILE = path.join(process.cwd(), 'data', 'catalog', 'ledger-stats.json')

export function getLedgerStats(): LedgerStats {
  try {
    const raw = fs.readFileSync(LEDGER_STATS_FILE, 'utf-8')
    return JSON.parse(raw) as LedgerStats
  } catch {
    return { total: 0, grades: {}, rejectReasons: [], generatedAt: '' }
  }
}

// ── Scan statistics ──────────────────────────────────────────────────────────
// Real counts, derived from the audit corpus at build time. Never hardcoded:
// if the corpus changes, these numbers change with it.
//
// NOTE ON HONESTY: every entry in this corpus carries grade CLEARED_STATIC —
// it passed the automated static clearance. That is NOT the same standard as a
// directory listing, which additionally has a completed install check, risk
// scan, and a written verdict. Keep the two numbers separately labelled
// wherever they are displayed.

export interface ScanStats {
  reposScanned: number
  componentsFound: number
  componentsHighConfidence: number
  reposByType: { type: string; count: number }[]
  distinctOwners: number
  firstAudit: string
  lastAudit: string
}

export async function getScanStats(): Promise<ScanStats> {
  const all = await getAllAuditEntries()

  const components = all.flatMap(e => e.components ?? [])

  const typeCounts = new Map<string, number>()
  for (const e of all) {
    typeCounts.set(e.type, (typeCounts.get(e.type) ?? 0) + 1)
  }

  const dates = all
    .map(e => e.auditedAt ?? '')
    .filter(Boolean)
    .map(d => d.slice(0, 10))
    .sort()

  return {
    reposScanned: all.length,
    componentsFound: components.length,
    componentsHighConfidence: components.filter(c => c.confidence === 'high').length,
    reposByType: [...typeCounts.entries()]
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count),
    distinctOwners: new Set(all.map(e => e.owner)).size,
    firstAudit: dates[0] ?? '',
    lastAudit: dates[dates.length - 1] ?? '',
  }
}
