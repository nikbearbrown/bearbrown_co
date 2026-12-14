import { NextRequest, NextResponse } from 'next/server'
import posts from '@/data/public-content/posts.json'

export const dynamic = 'force-static'
export const dynamicParams = false
export function generateStaticParams() { return posts.map(({ slug }) => ({ slug })) }

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = posts.find(item => item.slug === slug)
  return post
    ? NextResponse.json({ ...post, published: true })
    : NextResponse.json({ error: 'Not found' }, { status: 404 })
}
