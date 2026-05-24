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
  onConfirm: (sourceFaces: Array<'front' | 'back' | 'left' | 'right' | 'top' | 'bottom'>, destinationFaces: Array<'front' | 'back' | 'left' | 'right' | 'top' | 'bottom'>) => void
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
  const [sourceFaces, setSourceFaces] = useState<Set<'front' | 'back' | 'left' | 'right' | 'top' | 'bottom'>>(
    new Set(['front', 'back', 'left', 'right'])
  )
  const [destinationFaces, setDestinationFaces] = useState<Set<'front' | 'back' | 'left' | 'right' | 'top' | 'bottom'>>(
    new Set(['front', 'back', 'left', 'right'])
  )
  
  const similarParts = getSimilarBodyParts(sourcePart)
  const targetParts = similarParts.filter(p => p !== sourcePart)
  const hasSimilarParts = targetParts.length > 0

  const toggleSourceFace = useCallback((face: 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom') => {
    setSourceFaces(prev => {
      const newSet = new Set(prev)
      if (newSet.has(face)) {
        newSet.delete(face)
      } else {
        newSet.add(face)
      }
      return newSet
    })
  }, [])

  const toggleDestinationFace = useCallback((face: 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom') => {
    setDestinationFaces(prev => {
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
    onConfirm(Array.from(sourceFaces), Array.from(destinationFaces))
    onClose()
  }, [sourceFaces, destinationFaces, onConfirm, onClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-border bg-obsidian-surface p-6">
        <h2 className="mb-2 text-lg font-bold text-foreground">Copy Faces</h2>
        <p className="mb-6 text-sm text-muted-foreground">
          Copy selected sides from <span className="font-semibold text-neon">{sourcePart.replace('_', ' ').toUpperCase()}</span> to all sides of <span className="font-semibold text-neon">{targetParts.map(p => p.replace('_', ' ').toUpperCase()).join(' & ')}</span>
        </p>

        <div className="mb-6 grid gap-4 lg:grid-cols-2">
          {/* 3D Viewer */}
          <div>
            <div className="relative h-48 overflow-hidden rounded-xl border border-border bg-obsidian-elevated">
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

          {/* Instructions */}
          <div className="flex flex-col gap-1 text-xs text-muted-foreground">
            <p><span className="font-semibold text-neon">SOURCE SIDES:</span> Choose which sides of {sourcePart.replace('_', ' ')} to copy</p>
            <p><span className="font-semibold text-neon">DESTINATION SIDES:</span> Choose where to paste them on {targetParts.map(p => p.replace('_', ' ')).join(' & ')}</p>
          </div>
        </div>

        {/* Source Face Selection */}
        <div className="mb-6">
          <p className="mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Source Sides</p>
          <div className="grid grid-cols-3 gap-2 lg:grid-cols-6">
            {(Object.keys(FACE_LABELS) as Array<'front' | 'back' | 'left' | 'right' | 'top' | 'bottom'>).map((face) => (
              <button
                key={face}
                onClick={() => toggleSourceFace(face)}
                className={`rounded-lg py-2 px-2 text-xs font-semibold uppercase transition-all ${
                  sourceFaces.has(face)
                    ? 'bg-neon text-obsidian'
                    : 'border border-muted-foreground bg-obsidian-card text-muted-foreground hover:bg-obsidian-elevated hover:text-foreground'
                }`}
              >
                {FACE_LABELS[face]}
              </button>
            ))}
          </div>
        </div>

        {/* Destination Face Selection */}
        <div className="mb-6">
          <p className="mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Destination Sides</p>
          <div className="grid grid-cols-3 gap-2 lg:grid-cols-6">
            {(Object.keys(FACE_LABELS) as Array<'front' | 'back' | 'left' | 'right' | 'top' | 'bottom'>).map((face) => (
              <button
                key={face}
                onClick={() => toggleDestinationFace(face)}
                className={`rounded-lg py-2 px-2 text-xs font-semibold uppercase transition-all ${
                  destinationFaces.has(face)
                    ? 'bg-neon text-obsidian'
                    : 'border border-muted-foreground bg-obsidian-card text-muted-foreground hover:bg-obsidian-elevated hover:text-foreground'
                }`}
              >
                {FACE_LABELS[face]}
              </button>
            ))}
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
            disabled={sourceFaces.size === 0 || destinationFaces.size === 0}
            className="flex-1 rounded-xl bg-neon py-3 text-sm font-bold text-obsidian transition-colors hover:bg-neon/90 disabled:opacity-50"
          >
            Copy
          </button>
        </div>
      </div>
    </div>
  )
}
