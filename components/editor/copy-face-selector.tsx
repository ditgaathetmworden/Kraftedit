'use client'

import { useState, useCallback, useMemo, useEffect, useRef } from 'react'
import { SkinViewer } from 'skinview3d'
import type { BodyPart, SkinFormat } from '@/types/skin'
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

// Small 2D face preview
function SourceFacePreview({ 
  imageData, 
  part, 
  face, 
  format,
}: { 
  imageData: ImageData | null
  part: BodyPart
  face: FaceType
  format: SkinFormat
}) {
  const canvasRef = useCallback((canvas: HTMLCanvasElement | null) => {
    if (!canvas || !imageData) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const uvMap = getUVMap(format)
    const region = uvMap[part][face]
    const size = 64

    canvas.width = size
    canvas.height = size

    // Dark background
    ctx.fillStyle = '#0a0a0a'
    ctx.fillRect(0, 0, size, size)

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
  }, [imageData, part, face, format])

  return (
    <canvas 
      ref={canvasRef}
      className="rounded-lg border-2 border-neon"
      style={{ width: 64, height: 64 }}
    />
  )
}

// 3D Preview component
function Preview3D({ 
  skinUrl,
  width = 200,
  height = 240,
}: { 
  skinUrl: string | null
  width?: number
  height?: number
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const viewerRef = useRef<SkinViewer | null>(null)

  useEffect(() => {
    if (!canvasRef.current || !skinUrl) return

    if (viewerRef.current) {
      viewerRef.current.loadSkin(skinUrl).catch(console.error)
      return
    }

    try {
      const viewer = new SkinViewer({
        canvas: canvasRef.current,
        width,
        height,
        skin: skinUrl,
      })

      viewer.fov = 40
      viewer.zoom = 0.95
      viewer.autoRotate = true
      viewer.autoRotateSpeed = 1.5
      viewer.controls.enableRotate = true
      viewer.controls.enableZoom = false
      viewer.controls.enablePan = false

      viewerRef.current = viewer
    } catch (error) {
      console.error('Failed to initialize 3D preview:', error)
    }

    return () => {
      viewerRef.current?.dispose()
      viewerRef.current = null
    }
  }, [skinUrl, width, height])

  // Update skin when URL changes
  useEffect(() => {
    if (viewerRef.current && skinUrl) {
      viewerRef.current.loadSkin(skinUrl).catch(console.error)
    }
  }, [skinUrl])

  return (
    <canvas
      ref={canvasRef}
      className="rounded-xl"
      style={{ width, height }}
    />
  )
}

export function CopyFaceSelector({
  isOpen,
  onClose,
  sourcePart,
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

  // Convert to URL for 3D preview
  const previewUrl = useMemo(() => {
    if (!previewImageData) return null
    return imageDataToDataUrl(previewImageData)
  }, [previewImageData])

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

  const handleConfirm = useCallback(() => {
    if (!previewImageData || !skinImageData) return
    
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
  const canApply = copyMode === 'limb' ? hasOppositeLimb : selectedTargetFaces.size > 0

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-obsidian p-4">
        
        {/* 3D Preview - Main focus */}
        <div className="mb-4 flex justify-center rounded-xl bg-obsidian-card p-2">
          <Preview3D skinUrl={previewUrl} width={180} height={220} />
        </div>

        {/* Mode toggle for limbs */}
        {hasOppositeLimb && (
          <div className="mb-3 flex gap-2">
            <button
              onClick={() => setCopyMode('face')}
              className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-all ${
                copyMode === 'face'
                  ? 'bg-neon text-obsidian'
                  : 'bg-obsidian-card text-muted-foreground'
              }`}
            >
              Copy Face
            </button>
            <button
              onClick={() => setCopyMode('limb')}
              className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-all ${
                copyMode === 'limb'
                  ? 'bg-neon text-obsidian'
                  : 'bg-obsidian-card text-muted-foreground'
              }`}
            >
              Mirror to {oppositePartLabel}
            </button>
          </div>
        )}

        {copyMode === 'face' ? (
          <div className="flex gap-3">
            {/* Source preview */}
            <div className="flex flex-col items-center">
              <span className="mb-1.5 text-[10px] font-semibold text-neon uppercase">Source</span>
              <SourceFacePreview
                imageData={skinImageData}
                part={sourcePart}
                face={selectedSourceFace}
                format={skinFormat}
              />
              {/* Source face buttons */}
              <div className="mt-2 flex flex-wrap justify-center gap-1">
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
                    className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase transition-all ${
                      selectedSourceFace === face
                        ? 'bg-neon text-obsidian'
                        : 'bg-obsidian-card text-muted-foreground'
                    }`}
                  >
                    {face.slice(0, 2)}
                  </button>
                ))}
              </div>
            </div>

            {/* Arrow */}
            <div className="flex items-center justify-center text-muted-foreground">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </div>

            {/* Target faces */}
            <div className="flex-1">
              <span className="mb-1.5 block text-[10px] font-semibold text-purple-400 uppercase">Copy to</span>
              <div className="flex flex-wrap gap-1.5">
                {availableFaces.map((face) => (
                  <button
                    key={face}
                    onClick={() => toggleTargetFace(face)}
                    disabled={face === selectedSourceFace}
                    className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold uppercase transition-all ${
                      face === selectedSourceFace
                        ? 'cursor-not-allowed bg-obsidian-card/30 text-muted-foreground/30'
                        : selectedTargetFaces.has(face)
                          ? 'bg-purple-500 text-white'
                          : 'bg-obsidian-card text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {face}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center text-sm text-muted-foreground">
            Copies all faces from <span className="font-semibold text-neon">{partLabel}</span> to <span className="font-semibold text-purple-400">{oppositePartLabel}</span>
          </div>
        )}

        {/* Actions */}
        <div className="mt-4 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl bg-obsidian-card py-2.5 text-sm font-medium text-foreground"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!canApply}
            className="flex-1 rounded-xl bg-neon py-2.5 text-sm font-bold text-obsidian disabled:opacity-40"
          >
            Copy
          </button>
        </div>
      </div>
    </div>
  )
}
