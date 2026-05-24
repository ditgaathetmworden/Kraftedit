'use client'

import { useState } from 'react'
import { X, Save, Globe, Lock } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SaveModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (name: string, isPublic: boolean) => void
  isSaving?: boolean
}

export function SaveModal({ isOpen, onClose, onSave, isSaving }: SaveModalProps) {
  const [name, setName] = useState('')
  const [isPublic, setIsPublic] = useState(false)

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim()) {
      onSave(name.trim(), isPublic)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-obsidian/90 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-sm rounded-2xl border border-border bg-obsidian-surface p-5">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-obsidian-elevated hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="mb-5 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-neon/10">
            <Save className="h-6 w-6 text-neon" />
          </div>
          <h2 className="text-lg font-bold text-foreground">Save Skin</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Give your creation a name
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name Input */}
          <div>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter skin name..."
              className="h-12 w-full rounded-xl border border-border bg-obsidian-card px-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-neon focus:outline-none"
              autoFocus
            />
          </div>

          {/* Visibility Toggle */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setIsPublic(false)}
              className={cn(
                'flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-xs font-medium transition-all',
                !isPublic
                  ? 'bg-obsidian-elevated text-foreground ring-1 ring-neon'
                  : 'bg-obsidian-card text-muted-foreground hover:text-foreground'
              )}
            >
              <Lock className="h-4 w-4" />
              Private
            </button>
            <button
              type="button"
              onClick={() => setIsPublic(true)}
              className={cn(
                'flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-xs font-medium transition-all',
                isPublic
                  ? 'bg-obsidian-elevated text-foreground ring-1 ring-neon'
                  : 'bg-obsidian-card text-muted-foreground hover:text-foreground'
              )}
            >
              <Globe className="h-4 w-4" />
              Public
            </button>
          </div>

          {isPublic && (
            <p className="text-center text-[10px] text-muted-foreground">
              Public skins will appear in the community gallery
            </p>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!name.trim() || isSaving}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-neon font-bold uppercase tracking-wider text-obsidian transition-all hover:bg-neon-bright disabled:opacity-50"
          >
            {isSaving ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-obsidian border-t-transparent" />
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save to Profile
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
