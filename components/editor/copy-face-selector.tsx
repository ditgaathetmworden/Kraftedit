'use client'

import { useState, useCallback } from 'react'
import type { BodyPart } from '@/types/skin'
import { getSimilarBodyParts } from '@/lib/skin-utils'
import { SkinViewer3D } from './skin-viewer-3d'

interface CopyFaceSelectorProps {
  isOpen: boolean
  onClose: () => void
  sourcePart: BodyPart
  skinUrl: string | null
  onConfirm: (selectedFaces: Array<'front' | 'back' | 'left' | 'right' | 'top' | 'bottom'>) => void
}

const FACE_LABELS: Record<'front' | 'back' | 'left' | 'right' | 'top' | 'bottom', string> = {
  front: 'Front',
  back: 'Back',
  left: 'Left',
  right: 'Right',
  top: 'Top',
  bottom: 'Bottom',
}

export function CopyFaceSelector({
  isOpen,
  onClose,
  sourcePart,
  skinUrl,
  onConfirm,
}: CopyFaceSelectorProps) {
  const [selectedFaces, setSelectedFaces] = useState<Set<'front' | 'back' | 'left' | 'right' | 'top' | 'bottom'>>(
    new Set(['front', 'back', 'left', 'right'])
  )
  
  const similarParts = getSimilarBodyParts(sourcePart)
  const targetParts = similarParts.filter(p => p !== sourcePart)
  const hasSimilarParts = targetParts.length > 0

  const toggleFace = useCallback((face: 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom') => {
    setSelectedFaces(prev => {
      const newSet = new Set(prev)
      if (newSet.has(face)) {
        newSet.delete(face)
      } else {
        newSet.add(face)
      }
      return newSet
    })
  }, [])

  const handleConfirm = useCallback(() => {
    onConfirm(Array.from(selectedFaces))
    onClose()
  }, [selectedFaces, onConfirm, onClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-border bg-obsidian-surface p-6">
        <h2 className="mb-2 text-lg font-bold text-foreground">Select Faces to Copy</h2>
        <p className="mb-6 text-sm text-muted-foreground">
          Choose which sides of the <span className="font-semibold text-neon">{sourcePart.replace('_', ' ').toUpperCase()}</span> you want to copy
          {hasSimilarParts && (
            <>
              {' '}to <span className="font-semibold text-neon">{targetParts.map(p => p.replace('_', ' ').toUpperCase()).join(' & ')}</span></>
          )}
        </p>

        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:gap-6">
          {/* 3D Viewer */}
          <div className="lg:flex-1">
            <div className="relative h-48 overflow-hidden rounded-xl border border-border bg-obsidian-elevated lg:aspect-square lg:h-auto">
              <SkinViewer3D
                skinUrl={skinUrl}
                selectedPart={sourcePart}
                autoRotate={true}
                showControls={false}
                width={250}
                height={200}
              />
            </div>
          </div>

          {/* Face Selection */}
          <div className="flex flex-col gap-3 lg:flex-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Sides</p>
            <div className="grid grid-cols-3 gap-2 lg:grid-cols-2">
              {(Object.keys(FACE_LABELS) as Array<'front' | 'back' | 'left' | 'right' | 'top' | 'bottom'>).map((face) => (
                <button
                  key={face}
                  onClick={() => toggleFace(face)}
                  className={`rounded-lg py-2 px-2 text-xs font-semibold uppercase transition-all ${
                    selectedFaces.has(face)
                      ? 'bg-neon text-obsidian'
                      : 'border border-muted-foreground bg-obsidian-card text-muted-foreground hover:bg-obsidian-elevated hover:text-foreground'
                  }`}
                >
                  {FACE_LABELS[face]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-border bg-obsidian-card py-3 text-sm font-medium text-foreground transition-colors hover:bg-obsidian-elevated"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={selectedFaces.size === 0}
            className="flex-1 rounded-xl bg-neon py-3 text-sm font-bold text-obsidian transition-colors hover:bg-neon/90 disabled:opacity-50"
          >
            Copy
          </button>
        </div>
      </div>
    </div>
  )
}
