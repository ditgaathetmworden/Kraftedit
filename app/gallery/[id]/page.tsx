'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { SkinViewer3D } from '@/components/editor/skin-viewer-3d'
import { BottomNav } from '@/components/layout/bottom-nav'
import { mockSkins } from '@/lib/mock-data'
import { downloadSkinPNG } from '@/lib/skin-utils'
import { ChevronLeft, Download, Edit, Heart, MessageCircle } from 'lucide-react'

export default function SkinDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [liked, setLiked] = useState(false)

  const skin = mockSkins.find((s) => s.id === params.id)

  if (!skin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-lg text-muted-foreground">Skin not found</p>
          <Link href="/gallery" className="mt-4 text-accent hover:underline">
            Back to Gallery
          </Link>
        </div>
      </main>
    )
  }

  const handleDownload = () => {
    downloadSkinPNG(skin.textureData, skin.name)
  }

  return (
    <main className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="border-b border-border bg-background/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="rounded-lg p-2 hover:bg-accent/10 transition-colors"
            >
              <ChevronLeft className="h-6 w-6 text-accent" />
            </button>
            <h1 className="text-xl font-bold text-accent">BACK TO GALLERY</h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 rounded-lg border border-accent bg-accent/10 px-4 py-2 text-accent hover:bg-accent/20 transition-colors"
            >
              <Download className="h-5 w-5" />
              Download
            </button>
            <Link
              href={`/editor?remix=${skin.id}`}
              className="flex items-center gap-2 rounded-lg border border-accent bg-accent/10 px-4 py-2 text-accent hover:bg-accent/20 transition-colors"
            >
              <Edit className="h-5 w-5" />
              Edit This Skin
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* 3D Viewer */}
          <div className="lg:col-span-2">
            <div className="rounded-lg border border-border bg-background/50 p-6">
              <SkinViewer3D skinUrl={skin.textureData} />
            </div>
          </div>

          {/* Info Panel */}
          <div className="space-y-6">
            {/* Skin Info */}
            <div className="rounded-lg border border-border bg-background/50 p-6">
              <h1 className="mb-2 text-2xl font-bold text-foreground">{skin.name}</h1>
              <p className="mb-4 text-sm text-muted-foreground">{skin.description}</p>

              <div className="mb-4 space-y-2 border-t border-border pt-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Creator:</span>
                  <Link href={`/profile/${skin.creatorId}`} className="text-accent hover:underline">
                    {skin.creator}
                  </Link>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created:</span>
                  <span className="text-foreground">
                    {new Date(skin.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 border-t border-border pt-4">
                <div className="text-center">
                  <div className="text-lg font-bold text-accent">{skin.likes}</div>
                  <div className="text-xs text-muted-foreground">Likes</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-accent">{skin.downloads}</div>
                  <div className="text-xs text-muted-foreground">Downloads</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-accent">{skin.comments?.length || 0}</div>
                  <div className="text-xs text-muted-foreground">Comments</div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2">
              <button
                onClick={() => setLiked(!liked)}
                className={`w-full flex items-center justify-center gap-2 rounded-lg border px-4 py-3 transition-colors ${
                  liked
                    ? 'border-accent bg-accent/20 text-accent'
                    : 'border-border bg-background/50 text-muted-foreground hover:text-foreground'
                }`}
              >
                <Heart className={`h-5 w-5 ${liked ? 'fill-accent' : ''}`} />
                {liked ? 'Liked' : 'Like'}
              </button>
              <button className="w-full flex items-center justify-center gap-2 rounded-lg border border-border bg-background/50 px-4 py-3 text-muted-foreground hover:text-foreground transition-colors">
                <MessageCircle className="h-5 w-5" />
                Comment
              </button>
            </div>
          </div>
        </div>
      </div>

      <BottomNav />
    </main>
  )
}
