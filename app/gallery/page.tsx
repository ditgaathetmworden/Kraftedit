'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Search, TrendingUp, Clock, Flame, Grid3X3, List, Heart, Download, MessageCircle, User } from 'lucide-react'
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
            /* Feed View - Instagram style */
            <div className="flex flex-col gap-4">
              {filteredAndSortedSkins.map((skin) => {
                const commentCount = getCommentsBySkinId(skin.id).length
                return (
                  <article key={skin.id} className="overflow-hidden rounded-xl bg-obsidian-card">
                    {/* Author Header */}
                    <div className="flex items-center gap-2.5 px-3 py-2.5">
                      <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-obsidian-elevated">
                        {skin.authorAvatar ? (
                          <Image
                            src={skin.authorAvatar}
                            alt={skin.authorName ?? ''}
                            width={32}
                            height={32}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <User className="h-4 w-4 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link 
                          href={`/profile/${skin.authorId}`}
                          className="block truncate text-sm font-semibold text-foreground hover:text-neon transition-colors"
                        >
                          {skin.authorName ?? 'Unknown'}
                        </Link>
                        <span className="text-[10px] text-muted-foreground">
                          {formatTimeAgo(skin.createdAt)}
                        </span>
                      </div>
                    </div>

                    {/* 3D Preview */}
                    <Link href={`/gallery/${skin.id}`} className="block">
                      <div className="relative aspect-square overflow-hidden bg-obsidian-elevated">
                        <SkinViewer3D
                          skinUrl={skin.imageUrl}
                          className="h-full w-full"
                          animation="walk"
                          autoRotate={false}
                          showControls={false}
                        />
                      </div>
                    </Link>

                    {/* Actions & Info */}
                    <div className="px-3 py-2.5">
                      {/* Action buttons */}
                      <div className="flex items-center gap-4 mb-2">
                        <button className="flex items-center gap-1.5 text-muted-foreground hover:text-neon transition-colors">
                          <Heart className="h-5 w-5" />
                        </button>
                        <button className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors">
                          <MessageCircle className="h-5 w-5" />
                        </button>
                        <button className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors">
                          <Download className="h-5 w-5" />
                        </button>
                      </div>

                      {/* Stats */}
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mb-2">
                        <span className="font-semibold text-foreground">{formatNumber(skin.likes)} likes</span>
                        <span>{formatNumber(skin.downloads)} downloads</span>
                        <span>{commentCount} comments</span>
                      </div>

                      {/* Title & Description */}
                      <Link href={`/gallery/${skin.id}`}>
                        <h3 className="text-sm font-bold text-foreground hover:text-neon transition-colors">
                          {skin.name}
                        </h3>
                      </Link>
                      {skin.description && (
                        <p className="mt-1 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                          {skin.description}
                        </p>
                      )}

                      {/* Tags */}
                      {skin.tags && skin.tags.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {skin.tags.slice(0, 4).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md bg-obsidian-elevated px-2 py-0.5 text-[10px] text-muted-foreground"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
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
