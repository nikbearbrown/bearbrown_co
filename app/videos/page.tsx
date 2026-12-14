import publishedVideos from '@/data/public-content/videos.json'
import type { Metadata } from 'next'
import VideosBrowser from './VideosBrowser'

export const dynamic = 'force-static'

export const metadata: Metadata = {
  title: 'Videos',
  description: 'Video tutorials, talks, and educational content from Bear Brown.',
}

export default async function VideosPage() {
  const pinned = publishedVideos.filter(video => video.pinned)
  const videos = publishedVideos.filter(video => !video.pinned)

  return (
    <div className="container px-4 md:px-6 mx-auto py-12">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold tracking-tighter mb-4">Videos</h1>
        <p className="text-muted-foreground mb-10">
          Video tutorials, talks, and educational content.
        </p>
        <VideosBrowser
          pinnedVideos={pinned}
          videos={videos}
        />
      </div>
    </div>
  )
}
