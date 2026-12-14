import { NextResponse } from 'next/server'
import publishedVideos from '@/data/public-content/videos.json'

const pinned = publishedVideos.filter(video => video.pinned)
const unpinned = publishedVideos.filter(video => !video.pinned)

export function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '', 10) || 1)
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') ?? '', 10) || 5))
  const tag = searchParams.get('tag')
  const filtered = tag ? unpinned.filter(video => video.tags?.includes(tag)) : unpinned
  const offset = (page - 1) * limit
  return NextResponse.json({
    pinned,
    videos: filtered.slice(offset, offset + limit),
    page,
    totalPages: Math.max(1, Math.ceil(filtered.length / limit)),
    total: filtered.length,
  })
}
