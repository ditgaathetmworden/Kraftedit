'use client'

import { use, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Heart, Download, Eye, Share2, UserPlus, UserMinus } from 'lucide-react'
import { BottomNav } from '@/components/layout/bottom-nav'
import { mockSkins, getMockUserById, getMockSkinsByAuthor, formatNumber } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

export default function UserProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  
  // In a real app, this would fetch from API
  const user = getMockUserById(id)
  const userSkins = useMemo(() => getMockSkinsByAuthor(id), [id])
  
  // Mock follow state - in real app, this would come from auth context
  const isFollowing = false
  const isOwnProfile = false // Check against logged-in user

  if (!user) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-background pb-16">
        <p className="text-muted-foreground">User not found</p>
        <button
          onClick={() => router.back()}
          className="mt-4 rounded-lg bg-obsidian-elevated px-4 py-2 text-sm text-foreground"
        >
          Go Back
        </button>
        <BottomNav />
      </div>
    )
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background pb-16">
      {/* Header */}
      <header className="shrink-0 border-b border-border bg-obsidian-surface/95 backdrop-blur-lg">
        <div className="flex h-11 items-center justify-between px-3">
          <button
            onClick={() => router.back()}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-obsidian-elevated hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <h1 className="text-xs font-bold uppercase tracking-widest">
            <span className="text-neon">User</span>
            <span className="text-foreground"> Profile</span>
          </h1>
          <button className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-obsidian-elevated hover:text-foreground">
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Profile Card */}
      <section className="shrink-0 border-b border-border bg-obsidian-surface px-4 py-4">
        <div className="flex items-center gap-4">
          {/* Avatar */}
          <div className="relative">
            <div className="h-16 w-16 overflow-hidden rounded-full border-2 border-neon/50 bg-obsidian-elevated">
              {user.avatarUrl ? (
                <Image
                  src={user.avatarUrl}
                  alt={user.username}
                  width={64}
                  height={64}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-lg font-bold text-muted-foreground">
                  {user.username.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1">
            <h2 className="text-base font-bold text-foreground">{user.displayName || user.username}</h2>
            <p className="text-xs text-muted-foreground">@{user.username}</p>
            <div className="mt-1 flex items-center gap-4 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                {formatNumber(user.skinsCreated)} skins
              </span>
              <span className="flex items-center gap-1">
                <Download className="h-3 w-3" />
                {formatNumber(user.totalDownloads)}
              </span>
              <span className="flex items-center gap-1">
                <Heart className="h-3 w-3" />
                {formatNumber(user.followers)}
              </span>
            </div>
          </div>

          {/* Follow Button */}
          {!isOwnProfile && (
            <button
              className={cn(
                'flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-bold uppercase tracking-wide transition-all',
                isFollowing
                  ? 'bg-obsidian-elevated text-foreground hover:bg-destructive hover:text-destructive-foreground'
                  : 'bg-neon text-obsidian hover:bg-neon-bright'
              )}
            >
              {isFollowing ? (
                <>
                  <UserMinus className="h-3.5 w-3.5" />
                  Following
                </>
              ) : (
                <>
                  <UserPlus className="h-3.5 w-3.5" />
                  Follow
                </>
              )}
            </button>
          )}
        </div>

        {/* Bio */}
        {user.bio && (
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{user.bio}</p>
        )}
      </section>

      {/* Section Header */}
      <div className="shrink-0 border-b border-border bg-obsidian-surface px-4 py-2">
        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
          Published Skins ({userSkins.length})
        </h3>
      </div>

      {/* Skins Grid */}
      <main className="flex-1 overflow-auto p-3">
        {userSkins.length > 0 ? (
          <div className="grid grid-cols-2 gap-2">
            {userSkins.map((skin) => (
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
                  
                  {/* Stats */}
                  <div className="mt-1 flex items-center gap-3 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Heart className="h-3 w-3" />
                      {formatNumber(skin.likes)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Download className="h-3 w-3" />
                      {formatNumber(skin.downloads)}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center py-12">
            <p className="text-sm text-muted-foreground">No published skins yet</p>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  )
}
