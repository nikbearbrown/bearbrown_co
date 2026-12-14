import { MetadataRoute } from 'next'
import posts from '@/data/public-content/posts.json'
import tools from '@/data/public-content/tools.json'
import sections from '@/data/public-content/sections.json'
import articles from '@/data/public-content/articles.json'
import { CLAUDE_TYPES, sampleSlug } from '@/data/claude-types'
import { getAllVideos } from '@/lib/video-articles'
import n8nWorkflows from '@/data/n8n/catalog.json'
import { skills } from '@/lib/skill-catalog'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://bearbrown.co'

export const dynamic = "force-static"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    { url: `${BASE_URL}/ai`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/directory`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/corpus`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/corpus/workflows`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/consulting`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/talent`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/roll-your-own`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/tools`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE_URL}/about`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/blog`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/videos`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE_URL}/substack`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/privacy`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.3 },
    { url: `${BASE_URL}/privacy/cookies`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.3 },
    { url: `${BASE_URL}/terms-of-service`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.3 },
  ]

  entries.push({ url: `${BASE_URL}/agents`, changeFrequency: 'weekly', priority: 0.9 })
  for (const workflow of n8nWorkflows) {
    entries.push({ url: `${BASE_URL}/agents/n8n/${workflow.slug}`, changeFrequency: 'monthly', priority: 0.6 })
  }

  entries.push({ url: `${BASE_URL}/skills`, changeFrequency: 'weekly', priority: 0.9 })
  for (const skill of skills) {
    entries.push({ url: `${BASE_URL}/skills/${skill.slug}`, changeFrequency: 'monthly', priority: 0.7 })
  }

  // AI section: the "How to AI" playlist, one article per video (data/youtube)
  for (const v of getAllVideos()) {
    entries.push({
      url: `${BASE_URL}/ai/${v.slug}`,
      lastModified: v.uploadDate ? new Date(v.uploadDate) : new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    })
  }

  for (const type of CLAUDE_TYPES) {
    entries.push({
      url: `${BASE_URL}/claude/${type.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    })
    for (const sample of type.samples) {
      entries.push({
        url: `${BASE_URL}/claude/${type.slug}/${sampleSlug(sample)}`,
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority: 0.5,
      })
    }
  }

  for (const p of posts) {
    entries.push({
      url: `${BASE_URL}/blog/${p.slug}`,
      lastModified: p.updated_at ? new Date(p.updated_at) : p.published_at ? new Date(p.published_at) : new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    })
  }

  for (const t of tools.filter(item => item.tool_type === 'artifact')) {
    entries.push({
      url: `${BASE_URL}/tools/${t.slug}`,
      lastModified: t.updated_at ? new Date(t.updated_at) : new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    })
  }

  for (const s of sections) {
    entries.push({
      url: `${BASE_URL}/substack/${s.slug}`,
      lastModified: new Date(s.updated_at),
      changeFrequency: 'weekly',
      priority: 0.7,
    })
  }

  const idToSlug = new Map(sections.map((s: { id: string; slug: string }) => [s.id, s.slug]))
  for (const a of articles) {
    const sectionSlug = idToSlug.get(a.section_id)
    if (sectionSlug) {
      entries.push({
        url: `${BASE_URL}/substack/${sectionSlug}/${a.slug}`,
        lastModified: a.published_at ? new Date(a.published_at) : new Date(),
        changeFrequency: 'monthly',
        priority: 0.6,
      })
    }
  }
  return entries
}
