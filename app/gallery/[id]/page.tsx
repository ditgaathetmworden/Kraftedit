'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { SkinViewer3D } from '@/components/editor/skin-viewer-3d'
import { BottomNav } from '@/components/layout/bottom-nav'
import { GridBackground } from '@/components/ui/grid-background'
import { getMockSkinById, formatNumber } from '@/lib/mock-data'
import { downloadSkinPNG } from '@/lib/skin-utils'
import { ChevronLeft, Download, Edit, Heart, Share2, User } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function SkinDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [liked, setLiked] = useState(false)
  const [activeView, setActiveView] = useState<'front' | 'back' | 'side'>('front')

  const skin = getMockSkinById(params.id as string)

  if (!skin) {
    return (
      <div className="flex min-h-[100dvh] flex-col bg-background pb-16">
        <header className="shrink-0 border-b border-border bg-obsidian-surface/95 backdrop-blur-lg">
          <div className="flex h-11 items-center px-3">
            <button
              onClick={() => router.back()}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-obsidian-elevated hover:text-foreground"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          </div>
        </header>
        <main className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <p className="text-lg font-medium text-foreground">Skin not found</p>
            <p className="mt-1 text-sm text-muted-foreground">This skin may have been removed</p>
            <Link 
              href="/gallery" 
              className="mt-4 inline-block text-sm text-neon hover:underline"
            >
              Back to Gallery
            </Link>
          </div>
        </main>
        <BottomNav />
      </div>
    )
  }

  const handleDownload = () => {
    downloadSkinPNG(skin.imageUrl, skin.name)
  }

  const handleEditSkin = () => {
    sessionStorage.setItem('editSkinUrl', skin.imageUrl)
    router.push('/editor')
  }

  const viewOptions = [
    { value: 'front', label: 'Front' },
    { value: 'back', label: 'Back' },
    { value: 'side', label: 'Side' },
  ] as const

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background pb-16">
      {/* Header */}
      <header className="shrink-0 border-b border-border bg-obsidian-surface/95 backdrop-blur-lg">
        <div className="flex h-11 items-center justify-between px-3">
          {/* Back button */}
          <button
            onClick={() => router.back()}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-obsidian-elevated hover:text-foreground"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          
          {/* Title */}
          <h1 className="absolute left-1/2 -translate-x-1/2 text-xs font-bold uppercase tracking-widest">
            <span className="text-neon">Skin</span>
            <span className="text-foreground"> Details</span>
          </h1>
          
          {/* Share button */}
          <button
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-obsidian-elevated hover:text-foreground"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex min-h-0 flex-1 flex-col">
        {/* 3D Viewer */}
        <section className="relative min-h-0 flex-1">
          <GridBackground className="h-full w-full">
            <SkinViewer3D
              skinUrl={skin.imageUrl}
              className="h-full w-full"
              animation="idle"
              autoRotate={true}
              showControls={true}
            />
          </GridBackground>
        </section>

        {/* View Toggle */}
        <section className="shrink-0 bg-obsidian-surface px-3 py-1.5">
          <div className="flex gap-1">
            {viewOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setActiveView(option.value)}
                className={cn(
                  'flex-1 rounded-lg py-1.5 text-[10px] font-bold uppercase tracking-wide transition-all',
                  activeView === option.value
                    ? 'pill-selected'
                    : 'pill-unselected'
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </section>

        {/* Skin Info Card */}
        <section className="shrink-0 border-t border-border bg-obsidian-surface p-3">
          {/* Title and Creator */}
          <div className="mb-3">
            <h2 className="text-lg font-bold text-foreground">{skin.name}</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">{skin.description}</p>
          </div>

          {/* Creator */}
          <Link 
            href={`/profile/${skin.authorId}`}
            className="mb-3 flex items-center gap-2 rounded-lg bg-obsidian-card p-2 transition-colors hover:bg-obsidian-elevated"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-obsidian-elevated">
              <User className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium text-foreground">{skin.authorName}</p>
              <p className="text-[10px] text-muted-foreground">View profile</p>
            </div>
            <ChevronLeft className="h-4 w-4 rotate-180 text-muted-foreground" />
          </Link>

          {/* Stats */}
          <div className="mb-3 grid grid-cols-3 gap-2">
            <div className="rounded-lg bg-obsidian-card p-2 text-center">
              <div className="text-sm font-bold text-neon">{formatNumber(skin.likes)}</div>
              <div className="text-[10px] text-muted-foreground">Likes</div>
            </div>
            <div className="rounded-lg bg-obsidian-card p-2 text-center">
              <div className="text-sm font-bold text-neon">{formatNumber(skin.downloads)}</div>
              <div className="text-[10px] text-muted-foreground">Downloads</div>
            </div>
            <div className="rounded-lg bg-obsidian-card p-2 text-center">
              <div className="text-sm font-bold text-foreground">
                {new Date(skin.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </div>
              <div className="text-[10px] text-muted-foreground">Created</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <button
              onClick={() => setLiked(!liked)}
              className={cn(
                'flex h-11 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all',
                liked
                  ? 'bg-neon text-obsidian'
                  : 'bg-obsidian-card text-muted-foreground hover:bg-obsidian-elevated hover:text-foreground'
              )}
            >
              <Heart className={cn('h-4 w-4', liked && 'fill-current')} />
              {liked ? 'Liked' : 'Like'}
            </button>
            <button
              onClick={handleDownload}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-obsidian-card text-sm font-semibold text-muted-foreground transition-colors hover:bg-obsidian-elevated hover:text-foreground"
            >
              <Download className="h-4 w-4" />
              Download
            </button>
            <button
              onClick={handleEditSkin}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-neon text-sm font-bold text-obsidian transition-colors hover:bg-neon/90"
            >
              <Edit className="h-4 w-4" />
              Edit
            </button>
          </div>
        </section>
      </main>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  )
}
