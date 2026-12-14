import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import WorkflowNotes from '@/components/agents/WorkflowNotes'
import WorkflowPreview from '@/components/agents/WorkflowPreview'
import { NodeCategoryBadge } from '@/components/agents/NodeCategoryIcon'
import { getWorkflow, getWorkflowDetail, repositoryUrl, workflows } from '@/lib/n8n-catalog'

export const dynamic = 'force-static'
export const dynamicParams = false
export function generateStaticParams() {
  return workflows.filter(({ slug }) => getWorkflowDetail(slug)).map(({ slug }) => ({ slug }))
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const entry = getWorkflow((await params).slug)
  if (!entry) return { title: 'Workflow not found | Bear Brown' }
  return { title: `${entry.title} | N8N · Bear Brown`, description: entry.description, alternates: { canonical: `https://www.bearbrown.co/agents/n8n/${entry.slug}` } }
}
export default async function WorkflowPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const entry = getWorkflow(slug); const detail = getWorkflowDetail(slug)
  if (!entry || !detail) notFound()
  const related = workflows.filter(w => w.slug !== slug && w.category === entry.category).slice(0, 3)
  const executable = detail.nodes.filter(n => !n.sticky)
  return <article style={{ background: 'var(--p-bg)', color: 'var(--p-ink)' }} className="px-5 py-10 md:px-8">
    <div className="mx-auto max-w-6xl"><Link href={`/agents/${slug}`} className="text-sm underline" style={{ color: 'var(--p-ink-soft)' }}>← Agent overview and other implementations</Link>
      <header className="my-8"><div className="mb-4 flex flex-wrap gap-2 text-xs"><span className="rounded border px-3 py-1">{entry.category}</span>{entry.integrations.slice(0, 5).map(i => <span key={i} className="rounded border px-3 py-1">{i}</span>)}</div><h1 className="max-w-5xl text-4xl leading-tight md:text-5xl break-words" style={{ fontFamily: 'var(--font-serif)' }}>{entry.title}</h1><p className="mt-5 max-w-3xl text-lg leading-relaxed" style={{ color: 'var(--p-ink-soft)' }}>{entry.description}</p><div className="mt-6 flex flex-wrap items-center gap-4"><a href={`/n8n/workflows/${entry.file}`} download className="rounded px-5 py-3 text-sm font-medium" style={{ background: 'var(--p-ink)', color: 'var(--p-bg)' }}>Download workflow JSON</a><a href={`${repositoryUrl}/tree/main/agents/${slug}/implementations/n8n`} target="_blank" rel="noopener noreferrer" className="text-sm underline">View files on GitHub ↗</a><span className="text-sm" style={{ color: 'var(--p-ink-soft)' }}>{entry.nodeCount} nodes · {entry.license}</span></div></header>
      <WorkflowPreview nodes={detail.nodes} edges={detail.edges} />
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0 space-y-10">
          <section><h2 className="mb-4 text-3xl" style={{ fontFamily: 'var(--font-serif)' }}>How it works</h2><p className="mb-5 leading-relaxed" style={{ color: 'var(--p-ink-soft)' }}>The exported workflow contains the following configured nodes. Their connections are shown above; inspect the JSON for the complete logic, expressions, and external actions.</p><div className="overflow-x-auto rounded border" style={{ borderColor: 'var(--p-border)' }}><table className="w-full text-left text-sm"><caption className="sr-only">Workflow node names, types, and operations</caption><thead style={{ background: 'var(--p-bg-card)' }}><tr><th className="p-3">Node</th><th className="p-3">Category</th><th className="p-3">Type</th><th className="p-3">Operation</th></tr></thead><tbody>{executable.map((n, i) => <tr key={`${n.id}-${i}`} className="border-t" style={{ borderColor: 'var(--p-border)' }}><td className="p-3 break-words">{n.name}</td><td className="p-3"><NodeCategoryBadge type={n.type} /></td><td className="p-3">{n.type}</td><td className="p-3">{n.operation || 'See node parameters'}</td></tr>)}</tbody></table></div></section>
          <section><h2 className="mb-4 text-3xl" style={{ fontFamily: 'var(--font-serif)' }}>Setup</h2><ol className="list-decimal space-y-3 pl-5 leading-relaxed"><li>Download the JSON and import it into an isolated n8n instance. Leave the workflow inactive.</li><li>Connect your own credentials through n8n’s credential store. Replace <code>REPLACE_WITH_*</code> values with your resource identifiers.</li><li>Inspect API destinations, Code nodes, database queries, file paths, and outbound actions.</li><li>Run with synthetic data and harmless destinations. Enable triggers only after checking the actual outputs.</li></ol></section>
          <section><h2 className="mb-4 text-3xl" style={{ fontFamily: 'var(--font-serif)' }}>Requirements</h2><p className="leading-relaxed">An n8n instance with the listed node types and compatible versions. Service-connected workflows may require accounts, credentials, or paid APIs.</p><h3 className="mt-5 mb-2 font-medium">Credential types declared in the source</h3>{detail.credentials.length ? <ul className="list-disc space-y-1 pl-5">{detail.credentials.map(c => <li key={c}><code>{c}</code></li>)}</ul> : <p style={{ color: 'var(--p-ink-soft)' }}>None declared. HTTP requests and Code nodes may still need configuration.</p>}</section>
          <WorkflowNotes nodes={detail.nodes} />
        </div>
        <aside className="space-y-6"><section className="rounded-lg border p-5" style={{ borderColor: 'var(--p-border-strong)', background: 'var(--p-bg-card)' }}><h2 className="mb-3 text-2xl" style={{ fontFamily: 'var(--font-serif)' }}>Verification status</h2><p className="font-medium">Not runtime-tested</p><p className="mt-3 text-sm leading-relaxed">This source has been deduplicated, sanitized, and documented. Those checks do not verify its live integrations or production behavior.</p><p className="mt-3 text-sm">Selected from {detail.snapshotCount} snapshots. {detail.configurationChanges} configuration or metadata removals recorded.</p><a href={`${repositoryUrl}/blob/main/agents/${slug}/implementations/n8n/configuration.json`} className="mt-3 block text-sm underline">Review configuration changes ↗</a></section>
          <section className="rounded-lg border p-5" style={{ borderColor: 'var(--p-border)' }}><h2 className="mb-3 text-2xl" style={{ fontFamily: 'var(--font-serif)' }}>Source & license</h2><p className="mb-3 text-sm leading-relaxed">Curated by Nik Bear Brown. Original creators retain their attribution. This is not an official n8n endorsement.</p><p className="text-sm">License: <strong>{entry.license}</strong></p>{detail.sourceUrl ? <a href={detail.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-3 block text-sm underline">Original source ↗</a> : <p className="mt-3 text-sm">Redistribution rights and MIT licensing confirmed by the repository owner.</p>}<a href={`${repositoryUrl}/blob/main/licenses/${detail.licenseNotice}`} className="mt-3 block text-sm underline">Read the license notice ↗</a><details className="mt-4"><summary className="cursor-pointer text-sm">File provenance</summary><p className="mt-3 text-xs">Publication SHA-256</p><code className="mt-1 block break-all text-xs">{detail.publicationHash}</code><p className="mt-3 text-xs">Original SHA-256</p><code className="mt-1 block break-all text-xs">{detail.sourceHash}</code></details></section>
        </aside>
      </div>
      {!!related.length && <section className="mt-14 border-t pt-8" style={{ borderColor: 'var(--p-border)' }}><h2 className="mb-5 text-3xl" style={{ fontFamily: 'var(--font-serif)' }}>More in {entry.category}</h2><div className="grid gap-4 md:grid-cols-3">{related.map(r => <Link key={r.slug} href={`/agents/n8n/${r.slug}`} prefetch={false} className="rounded border p-5 underline" style={{ borderColor: 'var(--p-border)' }}>{r.title}</Link>)}</div></section>}
    </div>
  </article>
}
