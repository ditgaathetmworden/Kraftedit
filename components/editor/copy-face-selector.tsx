'use client'

import { useState, useCallback, useMemo, useEffect } from 'react'
import type { BodyPart, BodyFace, SkinFormat } from '@/types/skin'
import { getUVMap } from '@/types/skin'
import { cloneImageData, imageDataToDataUrl } from '@/lib/skin-utils'

type FaceType = 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom'

interface CopyFaceSelectorProps {
  isOpen: boolean
  onClose: () => void
  sourcePart: BodyPart
  skinUrl: string | null
  skinImageData: ImageData | null
  skinFormat: SkinFormat
  onConfirm: (newImageData: ImageData) => void
}

// Get available faces for each body part type
function getAvailableFaces(part: BodyPart): FaceType[] {
  if (part === 'head') {
    return ['front', 'back', 'left', 'right', 'top', 'bottom']
  }
  if (part === 'body') {
    return ['front', 'back', 'left', 'right']
  }
  // Arms and legs
  return ['front', 'back', 'left', 'right']
}

// Get opposite limb
function getOppositeLimb(part: BodyPart): BodyPart | null {
  if (part === 'left_arm') return 'right_arm'
  if (part === 'right_arm') return 'left_arm'
  if (part === 'left_leg') return 'right_leg'
  if (part === 'right_leg') return 'left_leg'
  return null
}

// Copy a single face to other faces on the same body part
function copyFaceToFaces(
  imageData: ImageData,
  part: BodyPart,
  sourceFace: FaceType,
  targetFaces: FaceType[],
  format: SkinFormat
): ImageData {
  const newImageData = cloneImageData(imageData)
  const uvMap = getUVMap(format)
  const regions = uvMap[part]
  const srcRegion = regions[sourceFace]

  for (const targetFace of targetFaces) {
    if (targetFace === sourceFace) continue
    const dstRegion = regions[targetFace]
    
    const copyHeight = Math.min(srcRegion.height, dstRegion.height)
    const copyWidth = Math.min(srcRegion.width, dstRegion.width)

    for (let y = 0; y < copyHeight; y++) {
      for (let x = 0; x < copyWidth; x++) {
        const srcX = srcRegion.x + x
        const srcY = srcRegion.y + y
        const dstX = dstRegion.x + x
        const dstY = dstRegion.y + y

        const srcIdx = (srcY * imageData.width + srcX) * 4
        const dstIdx = (dstY * imageData.width + dstX) * 4

        newImageData.data[dstIdx] = imageData.data[srcIdx]
        newImageData.data[dstIdx + 1] = imageData.data[srcIdx + 1]
        newImageData.data[dstIdx + 2] = imageData.data[srcIdx + 2]
        newImageData.data[dstIdx + 3] = imageData.data[srcIdx + 3]
      }
    }
  }

  return newImageData
}

// Copy entire limb to opposite side
function copyLimbToOpposite(
  imageData: ImageData,
  sourcePart: BodyPart,
  format: SkinFormat
): ImageData {
  const targetPart = getOppositeLimb(sourcePart)
  if (!targetPart) return imageData

  const newImageData = cloneImageData(imageData)
  const uvMap = getUVMap(format)
  const sourceRegions = uvMap[sourcePart]
  const targetRegions = uvMap[targetPart]

  const faces: FaceType[] = ['front', 'back', 'left', 'right', 'top', 'bottom']

  for (const face of faces) {
    const srcRegion = sourceRegions[face]
    const dstRegion = targetRegions[face]

    for (let y = 0; y < srcRegion.height; y++) {
      for (let x = 0; x < srcRegion.width; x++) {
        const srcX = srcRegion.x + x
        const srcY = srcRegion.y + y
        const dstX = dstRegion.x + x
        const dstY = dstRegion.y + y

        const srcIdx = (srcY * imageData.width + srcX) * 4
        const dstIdx = (dstY * imageData.width + dstX) * 4

        newImageData.data[dstIdx] = imageData.data[srcIdx]
        newImageData.data[dstIdx + 1] = imageData.data[srcIdx + 1]
        newImageData.data[dstIdx + 2] = imageData.data[srcIdx + 2]
        newImageData.data[dstIdx + 3] = imageData.data[srcIdx + 3]
      }
    }
  }

  return newImageData
}

// Face preview component - renders a single face from imageData
function FacePreview({ 
  imageData, 
  part, 
  face, 
  format, 
  size = 40,
  isHighlighted = false,
  label 
}: { 
  imageData: ImageData | null
  part: BodyPart
  face: FaceType
  format: SkinFormat
  size?: number
  isHighlighted?: boolean
  label?: string
}) {
  const canvasRef = useCallback((canvas: HTMLCanvasElement | null) => {
    if (!canvas || !imageData) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const uvMap = getUVMap(format)
    const region = uvMap[part][face]

    canvas.width = size
    canvas.height = size

    // Checkerboard background
    const checkSize = size / 8
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#1a1a1a' : '#252525'
        ctx.fillRect(x * checkSize, y * checkSize, checkSize, checkSize)
      }
    }

    // Draw face pixels
    const pixelSize = size / Math.max(region.width, region.height)
    const offsetX = (size - region.width * pixelSize) / 2
    const offsetY = (size - region.height * pixelSize) / 2

    ctx.imageSmoothingEnabled = false
    for (let y = 0; y < region.height; y++) {
      for (let x = 0; x < region.width; x++) {
        const srcX = region.x + x
        const srcY = region.y + y
        const i = (srcY * imageData.width + srcX) * 4

        const r = imageData.data[i]
        const g = imageData.data[i + 1]
        const b = imageData.data[i + 2]
        const a = imageData.data[i + 3]

        if (a > 0) {
          ctx.fillStyle = `rgba(${r},${g},${b},${a / 255})`
          ctx.fillRect(
            offsetX + x * pixelSize,
            offsetY + y * pixelSize,
            pixelSize,
            pixelSize
          )
        }
      }
    }
  }, [imageData, part, face, format, size])

  return (
    <div className="flex flex-col items-center gap-1">
      <canvas 
        ref={canvasRef}
        className={`rounded border-2 ${isHighlighted ? 'border-neon' : 'border-border'}`}
        style={{ width: size, height: size }}
      />
      {label && <span className="text-[10px] text-muted-foreground uppercase">{label}</span>}
    </div>
  )
}

export function CopyFaceSelector({
  isOpen,
  onClose,
  sourcePart,
  skinUrl,
  skinImageData,
  skinFormat,
  onConfirm,
}: CopyFaceSelectorProps) {
  const [selectedSourceFace, setSelectedSourceFace] = useState<FaceType>('front')
  const [selectedTargetFaces, setSelectedTargetFaces] = useState<Set<FaceType>>(new Set())
  const [copyMode, setCopyMode] = useState<'face' | 'limb'>('face')

  const availableFaces = useMemo(() => getAvailableFaces(sourcePart), [sourcePart])
  const oppositeLimb = useMemo(() => getOppositeLimb(sourcePart), [sourcePart])
  const hasOppositeLimb = oppositeLimb !== null

  // Reset selections when part changes
  useEffect(() => {
    setSelectedSourceFace('front')
    setSelectedTargetFaces(new Set())
    setCopyMode('face')
  }, [sourcePart])

  // Generate preview image data
  const previewImageData = useMemo(() => {
    if (!skinImageData) return null
    
    if (copyMode === 'limb' && hasOppositeLimb) {
      return copyLimbToOpposite(skinImageData, sourcePart, skinFormat)
    }
    
    if (copyMode === 'face' && selectedTargetFaces.size > 0) {
      return copyFaceToFaces(
        skinImageData,
        sourcePart,
        selectedSourceFace,
        Array.from(selectedTargetFaces),
        skinFormat
      )
    }
    
    return skinImageData
  }, [skinImageData, copyMode, hasOppositeLimb, sourcePart, skinFormat, selectedSourceFace, selectedTargetFaces])

  const toggleTargetFace = useCallback((face: FaceType) => {
    if (face === selectedSourceFace) return
    setSelectedTargetFaces(prev => {
      const newSet = new Set(prev)
      if (newSet.has(face)) {
        newSet.delete(face)
      } else {
        newSet.add(face)
      }
      return newSet
    })
  }, [selectedSourceFace])

  const selectAllTargetFaces = useCallback(() => {
    const allFaces = new Set(availableFaces.filter(f => f !== selectedSourceFace))
    setSelectedTargetFaces(allFaces)
  }, [availableFaces, selectedSourceFace])

  const handleConfirm = useCallback(() => {
    if (!previewImageData || !skinImageData) return
    
    // Only confirm if something changed
    if (copyMode === 'limb' && hasOppositeLimb) {
      onConfirm(previewImageData)
    } else if (copyMode === 'face' && selectedTargetFaces.size > 0) {
      onConfirm(previewImageData)
    }
    
    onClose()
  }, [previewImageData, skinImageData, copyMode, hasOppositeLimb, selectedTargetFaces, onConfirm, onClose])

  if (!isOpen) return null

  const partLabel = sourcePart.replace('_', ' ').toUpperCase()
  const oppositePartLabel = oppositeLimb?.replace('_', ' ').toUpperCase()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-obsidian-surface p-4">
        {/* Header */}
        <h2 className="mb-1 text-base font-bold text-foreground">Copy Tool</h2>
        <p className="mb-4 text-xs text-muted-foreground">
          Copy faces from <span className="font-semibold text-neon">{partLabel}</span>
        </p>

        {/* Mode Toggle (only for limbs) */}
        {hasOppositeLimb && (
          <div className="mb-4 flex gap-2">
            <button
              onClick={() => setCopyMode('face')}
              className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-all ${
                copyMode === 'face'
                  ? 'bg-neon text-obsidian'
                  : 'border border-border bg-obsidian-card text-muted-foreground hover:text-foreground'
              }`}
            >
              Copy Face
            </button>
            <button
              onClick={() => setCopyMode('limb')}
              className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-all ${
                copyMode === 'limb'
                  ? 'bg-neon text-obsidian'
                  : 'border border-border bg-obsidian-card text-muted-foreground hover:text-foreground'
              }`}
            >
              Copy to {oppositePartLabel}
            </button>
          </div>
        )}

        {copyMode === 'face' ? (
          <>
            {/* Source Face Selection */}
            <div className="mb-4">
              <p className="mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Select source face
              </p>
              <div className="flex flex-wrap gap-2">
                {availableFaces.map((face) => (
                  <button
                    key={face}
                    onClick={() => {
                      setSelectedSourceFace(face)
                      setSelectedTargetFaces(prev => {
                        const newSet = new Set(prev)
                        newSet.delete(face)
                        return newSet
                      })
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase transition-all ${
                      selectedSourceFace === face
                        ? 'bg-neon text-obsidian'
                        : 'border border-border bg-obsidian-card text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {face}
                  </button>
                ))}
              </div>
            </div>

            {/* Target Faces Selection */}
            <div className="mb-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Copy to faces
                </p>
                <button
                  onClick={selectAllTargetFaces}
                  className="text-[10px] font-medium text-neon hover:underline"
                >
                  Select All
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {availableFaces.map((face) => (
                  <button
                    key={face}
                    onClick={() => toggleTargetFace(face)}
                    disabled={face === selectedSourceFace}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase transition-all ${
                      face === selectedSourceFace
                        ? 'cursor-not-allowed border border-border/50 bg-obsidian-card/50 text-muted-foreground/50'
                        : selectedTargetFaces.has(face)
                          ? 'bg-purple-500 text-white'
                          : 'border border-border bg-obsidian-card text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {face}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Preview */}
            <div className="mb-4">
              <p className="mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Preview
              </p>
              <div className="rounded-xl border border-border bg-obsidian-card p-3">
                <div className="flex items-center justify-center gap-3 flex-wrap">
                  {availableFaces.map((face) => (
                    <FacePreview
                      key={face}
                      imageData={previewImageData}
                      part={sourcePart}
                      face={face}
                      format={skinFormat}
                      size={48}
                      isHighlighted={face === selectedSourceFace || selectedTargetFaces.has(face)}
                      label={face}
                    />
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          /* Limb Copy Preview */
          <div className="mb-4">
            <p className="mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Preview: {partLabel} → {oppositePartLabel}
            </p>
            <div className="rounded-xl border border-border bg-obsidian-card p-3">
              <div className="grid grid-cols-2 gap-4">
                {/* Source Limb */}
                <div>
                  <p className="mb-2 text-center text-[10px] font-medium text-neon">{partLabel}</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {['front', 'back', 'left', 'right'].map((face) => (
                      <FacePreview
                        key={face}
                        imageData={skinImageData}
                        part={sourcePart}
                        face={face as FaceType}
                        format={skinFormat}
                        size={36}
                        label={face}
                      />
                    ))}
                  </div>
                </div>
                {/* Target Limb */}
                <div>
                  <p className="mb-2 text-center text-[10px] font-medium text-purple-400">{oppositePartLabel}</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {['front', 'back', 'left', 'right'].map((face) => (
                      <FacePreview
                        key={face}
                        imageData={previewImageData}
                        part={oppositeLimb!}
                        face={face as FaceType}
                        format={skinFormat}
                        size={36}
                        isHighlighted={true}
                        label={face}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-border bg-obsidian-card py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-obsidian-elevated"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={copyMode === 'face' ? selectedTargetFaces.size === 0 : !hasOppositeLimb}
            className="flex-1 rounded-xl bg-neon py-2.5 text-sm font-bold text-obsidian transition-colors hover:bg-neon/90 disabled:opacity-50"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  )
}
