'use client'

import Link from 'next/link'
import { Heart, Download } from 'lucide-react'
import type { SkinData } from '@/types/skin'
import { formatNumber } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

interface SkinCardProps {
  skin: SkinData
  className?: string
  showAuthor?: boolean
  priority?: boolean
}

export function SkinCard({ 
  skin, 
  className, 
  showAuthor = true,
  priority = false 
}: SkinCardProps) {
  return (
    <Link
      href={`/gallery/${skin.id}`}
      className={cn(
        'skin-card group relative flex flex-col overflow-hidden rounded-xl bg-obsidian-card',
        className
      )}
    >
      {/* Thumbnail */}
      <div className="relative aspect-square overflow-hidden bg-obsidian-elevated cyber-grid">
        {/* 3D Preview placeholder - in production would use skinview3d thumbnail */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative h-[80%] w-[60%]">
            {/* Simplified Minecraft character silhouette */}
            <svg
              viewBox="0 0 64 64"
              className="h-full w-full opacity-80"
              style={{ filter: 'drop-shadow(0 4px 12px rgba(0, 0, 0, 0.5))' }}
            >
              {/* Head */}
              <rect x="20" y="4" width="24" height="24" fill="#4ade80" opacity="0.8" />
              {/* Body */}
              <rect x="20" y="28" width="24" height="20" fill="#22c55e" opacity="0.7" />
              {/* Left Arm */}
              <rect x="8" y="28" width="12" height="20" fill="#16a34a" opacity="0.6" />
              {/* Right Arm */}
              <rect x="44" y="28" width="12" height="20" fill="#16a34a" opacity="0.6" />
              {/* Left Leg */}
              <rect x="20" y="48" width="12" height="16" fill="#15803d" opacity="0.5" />
              {/* Right Leg */}
              <rect x="32" y="48" width="12" height="16" fill="#15803d" opacity="0.5" />
            </svg>
          </div>
        </div>

        {/* Like Button */}
        <button
          onClick={(e) => {
            e.preventDefault()
            // Handle like
          }}
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-obsidian/60 text-muted-foreground backdrop-blur-sm transition-all hover:bg-obsidian hover:text-neon"
        >
          <Heart className="h-4 w-4" />
        </button>

        {/* HD Badge */}
        {skin.format === '128x128' && (
          <div className="absolute left-2 top-2 rounded bg-neon/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-neon backdrop-blur-sm">
            HD
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-col gap-1 p-3">
        <h3 className="truncate text-sm font-bold uppercase tracking-wide text-foreground">
          {skin.name}
        </h3>
        
        <div className="flex items-center justify-between">
          {showAuthor && skin.authorName && (
            <span className="truncate text-xs text-muted-foreground">
              by {skin.authorName}
            </span>
          )}
          
          <div className="flex items-center gap-1 text-xs text-neon">
            <Download className="h-3 w-3" />
            <span>{formatNumber(skin.downloads)}</span>
          </div>
        </div>
      </div>

      {/* Hover Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-neon/10 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
    </Link>
  )
}
