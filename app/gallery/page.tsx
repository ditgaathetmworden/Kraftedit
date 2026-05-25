'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { Search, TrendingUp, Clock, Flame, Grid3X3, List, Heart, Download, MessageCircle, Send } from 'lucide-react'
import { BottomNav } from '@/components/layout/bottom-nav'
import { SkinCard } from '@/components/gallery/skin-card'
import { SkinViewer3D } from '@/components/editor/skin-viewer-3d'
import { mockSkins, formatNumber, getCommentsBySkinId, formatTimeAgo } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

type SortOption = 'trending' | 'newest' | 'popular'
type ViewMode = 'grid' | 'feed'

export default function GalleryPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('trending')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')

  const filteredAndSortedSkins = useMemo(() => {
    let result = mockSkins.filter((skin) =>
      skin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (skin.authorName?.toLowerCase() || '').includes(searchQuery.toLowerCase())
    )

    if (sortBy === 'newest') {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    } else if (sortBy === 'popular') {
      result.sort((a, b) => b.downloads - a.downloads)
    } else {
      result.sort((a, b) => b.likes - a.likes)
    }

    return result
  }, [searchQuery, sortBy])

  const sortOptions: { value: SortOption; label: string; icon: typeof TrendingUp }[] = [
    { value: 'trending', label: 'Hot', icon: Flame },
    { value: 'newest', label: 'New', icon: Clock },
    { value: 'popular', label: 'Top', icon: TrendingUp },
  ]

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background pb-16">
      {/* Header */}
      <header className="shrink-0 border-b border-border bg-obsidian-surface/95 backdrop-blur-lg">
        <div className="flex h-11 items-center justify-between px-4">
          <h1 className="text-xs font-bold tracking-wide">
            <span className="text-neon">Community</span>
            <span className="text-foreground"> Gallery</span>
          </h1>
          
          {/* View Toggle */}
          <div className="flex items-center gap-1 rounded-lg bg-obsidian-card p-0.5">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded-md transition-colors',
                viewMode === 'grid'
                  ? 'bg-neon text-obsidian'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Grid3X3 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setViewMode('feed')}
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded-md transition-colors',
                viewMode === 'feed'
                  ? 'bg-neon text-obsidian'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Search & Filters */}
      <section className="shrink-0 border-b border-border bg-obsidian-surface px-3 py-2 space-y-2">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search skins..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-10 w-full rounded-xl border border-border bg-obsidian-card pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-neon focus:outline-none"
          />
        </div>

        {/* Sort Pills */}
        <div className="flex gap-1.5">
          {sortOptions.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => setSortBy(value)}
              className={cn(
                'flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-[11px] font-semibold tracking-wide transition-all',
                sortBy === value
                  ? 'pill-selected'
                  : 'pill-unselected'
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* Content */}
      <main className="flex-1 overflow-auto p-3">
        {filteredAndSortedSkins.length > 0 ? (
          viewMode === 'grid' ? (
            /* Grid View */
            <div className="grid grid-cols-2 gap-2">
              {filteredAndSortedSkins.map((skin) => (
                <SkinCard key={skin.id} skin={skin} />
              ))}
            </div>
          ) : (
            /* Feed View */
            <div className="flex flex-col gap-px">
              {filteredAndSortedSkins.map((skin) => {
                const comments = getCommentsBySkinId(skin.id)
                return (
                  <FeedCard key={skin.id} skin={skin} comments={comments} />
                )
              })}
            </div>
          )
        ) : (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">No skins found</p>
              <p className="mt-1 text-xs text-muted-foreground/60">Try a different search</p>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  )
}

// ─── Feed Card ────────────────────────────────────────────────────────────────

import type { SkinData, Comment } from '@/types/skin'

function FeedCard({ skin, comments }: { skin: SkinData; comments: Comment[] }) {
  const [liked, setLiked] = useState(false)
  const [commentInput, setCommentInput] = useState('')
  const [localComments, setLocalComments] = useState(comments)

  function handleLike() { setLiked((v) => !v) }

  function handleComment(e: React.FormEvent) {
    e.preventDefault()
    const text = commentInput.trim()
    if (!text) return
    setLocalComments((prev) => [
      ...prev,
      {
        id: `local-${Date.now()}`,
        skinId: skin.id,
        authorId: 'me',
        authorName: 'You',
        content: text,
        likes: 0,
        createdAt: new Date(),
      },
    ])
    setCommentInput('')
  }

  return (
    <article className="overflow-hidden rounded-xl bg-obsidian-card mb-3">
      {/* 3D Preview — no controls so scroll works */}
      <Link href={`/gallery/${skin.id}`} className="block">
        <div className="relative aspect-square overflow-hidden bg-obsidian-elevated">
          <div className="pointer-events-none absolute inset-0 z-10" />
          <SkinViewer3D
            skinUrl={skin.imageUrl}
            className="h-full w-full"
            animation="walk"
            autoRotate={false}
            showControls={false}
          />
        </div>
      </Link>

      {/* Action bar */}
      <div className="flex items-center gap-4 px-3 pt-3">
        <button
          onClick={handleLike}
          className={cn('transition-colors', liked ? 'text-red-500' : 'text-muted-foreground hover:text-foreground')}
        >
          <Heart className={cn('h-5 w-5', liked && 'fill-current')} />
        </button>
        <button className="text-muted-foreground hover:text-foreground transition-colors">
          <MessageCircle className="h-5 w-5" />
        </button>
        <button className="text-muted-foreground hover:text-foreground transition-colors">
          <Download className="h-5 w-5" />
        </button>
      </div>

      {/* Info */}
      <div className="px-3 pt-2 pb-1">
        <p className="text-xs font-semibold text-foreground">
          {formatNumber(skin.likes + (liked ? 1 : 0))} likes
        </p>
        <Link href={`/gallery/${skin.id}`} className="block mt-1">
          <span className="text-xs font-semibold text-foreground">{skin.name}</span>
          {skin.description && (
            <span className="ml-1.5 text-xs text-muted-foreground line-clamp-2">{skin.description}</span>
          )}
        </Link>
        <p className="mt-0.5 text-[10px] text-muted-foreground/60">{formatTimeAgo(skin.createdAt)}</p>
      </div>

      {/* Comments */}
      {localComments.length > 0 && (
        <div className="px-3 pb-1 space-y-1.5">
          <div className="h-px bg-border" />
          {localComments.slice(0, 3).map((c) => (
            <div key={c.id} className="flex gap-2">
              <span className="shrink-0 text-xs font-semibold text-foreground">{c.authorName}</span>
              <span className="text-xs text-muted-foreground leading-relaxed">{c.content}</span>
            </div>
          ))}
          {localComments.length > 3 && (
            <Link href={`/gallery/${skin.id}`} className="block text-[10px] text-muted-foreground/60 hover:text-muted-foreground transition-colors">
              View all {localComments.length} comments
            </Link>
          )}
        </div>
      )}

      {/* Comment input */}
      <form onSubmit={handleComment} className="flex items-center gap-2 border-t border-border px-3 py-2">
        <input
          type="text"
          value={commentInput}
          onChange={(e) => setCommentInput(e.target.value)}
          placeholder="Add a comment..."
          className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
        />
        {commentInput.trim() && (
          <button type="submit" className="shrink-0 text-neon">
            <Send className="h-3.5 w-3.5" />
          </button>
        )}
      </form>
    </article>
  )
}
