'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Heart, Download } from 'lucide-react'
import type { SkinData } from '@/types/skin'
import { formatNumber } from '@/lib/mock-data'
import { SkinViewer3D } from '@/components/editor/skin-viewer-3d'
import { cn } from '@/lib/utils'

// Default Steve skin from Minecraft textures (reliable source)
export const DEFAULT_SKIN_URL = 'https://textures.minecraft.net/texture/1a4af718455d4aab528e7a61f86fa25e6a369d1768dcb13f7df319a713eb810b'

interface SkinCardProps {
  skin: SkinData
  className?: string
  showAuthor?: boolean
}

export function SkinCard({ skin, className, showAuthor = true }: SkinCardProps) {
  const [hovered, setHovered] = useState(false)

  return (
    <Link
      href={`/gallery/${skin.id}`}
      className={cn(
        'skin-card group relative flex flex-col overflow-hidden rounded-xl bg-obsidian-card',
        className
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* 3D Preview */}
      <div className="relative aspect-square overflow-hidden bg-obsidian-elevated cyber-grid">
        <SkinViewer3D
          skinUrl={skin.imageUrl ?? DEFAULT_SKIN_URL}
          className="h-full w-full"
          animation="idle"
          autoRotate={hovered}
        />

        {/* Like Button */}
        <button
          onClick={(e) => {
            e.preventDefault()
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

          <div className="ml-auto flex items-center gap-1 text-xs text-neon">
            <Download className="h-3 w-3" />
            <span>{formatNumber(skin.downloads)}</span>
          </div>
        </div>
      </div>

      {/* Hover Overlay */}
      <div className="absolute inset-0 rounded-xl ring-1 ring-transparent transition-all group-hover:ring-neon/30" />
    </Link>
  )
}
