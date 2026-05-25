'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Search, TrendingUp, Clock, Flame, Heart, Download } from 'lucide-react'
import { BottomNav } from '@/components/layout/bottom-nav'
import { mockSkins } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

type SortOption = 'trending' | 'newest' | 'popular'

export default function GalleryPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('trending')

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
        <div className="flex h-11 items-center justify-center px-4">
          <h1 className="text-xs font-bold uppercase tracking-widest">
            <span className="text-neon">Community</span>
            <span className="text-foreground"> Gallery</span>
          </h1>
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
                'flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-[11px] font-bold uppercase tracking-wide transition-all',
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

      {/* Skin Grid */}
      <main className="flex-1 overflow-auto p-3">
        {filteredAndSortedSkins.length > 0 ? (
          <div className="grid grid-cols-2 gap-2">
            {filteredAndSortedSkins.map((skin) => (
              <Link
                key={skin.id}
                href={`/gallery/${skin.id}`}
                className="group relative overflow-hidden rounded-xl border border-border bg-obsidian-card transition-all hover:border-neon/50 active:scale-[0.98]"
              >
                {/* Skin Preview */}
                <div className="relative aspect-square overflow-hidden bg-obsidian-elevated">
                  {skin.imageUrl && (
                    <Image
                      src={skin.thumbnailUrl || skin.imageUrl}
                      alt={skin.name}
                      fill
                      className="object-cover transition-transform group-hover:scale-105"
                    />
                  )}
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-transparent" />
                </div>

                {/* Info */}
                <div className="absolute bottom-0 left-0 right-0 p-2">
                  <h3 className="truncate text-xs font-bold text-foreground">
                    {skin.name}
                  </h3>
                  <p className="truncate text-[10px] text-muted-foreground">
                    by {skin.authorName || 'Unknown'}
                  </p>
                  
                  {/* Stats */}
                  <div className="mt-1.5 flex items-center gap-3 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Heart className="h-3 w-3" />
                      {skin.likes >= 1000 ? `${(skin.likes / 1000).toFixed(1)}k` : skin.likes}
                    </span>
                    <span className="flex items-center gap-1">
                      <Download className="h-3 w-3" />
                      {skin.downloads >= 1000 ? `${(skin.downloads / 1000).toFixed(1)}k` : skin.downloads}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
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
