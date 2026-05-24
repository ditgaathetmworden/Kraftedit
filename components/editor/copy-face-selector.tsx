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

// Copy selected faces to all other faces on the same body part
function copyFacesToOthers(
  imageData: ImageData,
  part: BodyPart,
  selectedFaces: FaceType[],
  format: SkinFormat
): ImageData {
  if (selectedFaces.length === 0) return imageData
  
  const newImageData = cloneImageData(imageData)
  const uvMap = getUVMap(format)
  const regions = uvMap[part]
  
  // Use first selected face as source
  const sourceFace = selectedFaces[0]
  const srcRegion = regions[sourceFace]
  
  // Get all available faces for this part
  const allFaces = getAvailableFaces(part)
  
  // Copy to non-selected faces
  for (const targetFace of allFaces) {
    if (selectedFaces.includes(targetFace)) continue
    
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

// Focused 3D Preview component that zooms into the selected body part
function FocusedPreview3D({ 
  skinUrl,
  bodyPart,
  selectedFaces,
  width = 200,
  height = 200,
}: { 
  skinUrl: string | null
  bodyPart: BodyPart
  selectedFaces: FaceType[]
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

      // Set camera position based on body part for focused view
      viewer.fov = 50
      viewer.autoRotate = true
      viewer.autoRotateSpeed = 1.2
      viewer.controls.enableRotate = true
      viewer.controls.enableZoom = false
      viewer.controls.enablePan = false

      // Focus camera on the selected body part
      switch (bodyPart) {
        case 'head':
          viewer.camera.position.set(0, 12, 20)
          viewer.camera.lookAt(0, 8, 0)
          viewer.zoom = 1.8
          break
        case 'body':
          viewer.camera.position.set(0, 4, 24)
          viewer.camera.lookAt(0, 2, 0)
          viewer.zoom = 1.4
          break
        case 'left_arm':
        case 'right_arm':
          const armX = bodyPart === 'left_arm' ? -8 : 8
          viewer.camera.position.set(armX, 6, 20)
          viewer.camera.lookAt(armX * 0.4, 4, 0)
          viewer.zoom = 1.6
          break
        case 'left_leg':
        case 'right_leg':
          const legX = bodyPart === 'left_leg' ? -4 : 4
          viewer.camera.position.set(legX, -4, 20)
          viewer.camera.lookAt(legX * 0.3, -6, 0)
          viewer.zoom = 1.5
          break
        default:
          viewer.zoom = 0.9
      }

      viewerRef.current = viewer
    } catch (error) {
      console.error('Failed to initialize 3D preview:', error)
    }

    return () => {
      viewerRef.current?.dispose()
      viewerRef.current = null
    }
  }, [skinUrl, bodyPart, width, height])

  // Update skin when URL changes
  useEffect(() => {
    if (viewerRef.current && skinUrl) {
      viewerRef.current.loadSkin(skinUrl).catch(console.error)
    }
  }, [skinUrl])

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        className="rounded-2xl"
        style={{ width, height }}
      />
      {/* Green indicator line showing selected face */}
      {selectedFaces.length > 0 && (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <div className="h-1 w-16 rounded-full bg-neon shadow-lg shadow-neon/50" />
        </div>
      )}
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
  const [selectedFaces, setSelectedFaces] = useState<Set<FaceType>>(new Set())
  const [copyMode, setCopyMode] = useState<'face' | 'limb'>('face')

  const availableFaces = useMemo(() => getAvailableFaces(sourcePart), [sourcePart])
  const oppositeLimb = useMemo(() => getOppositeLimb(sourcePart), [sourcePart])
  const hasOppositeLimb = oppositeLimb !== null

  // Reset selections when part changes or modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedFaces(new Set())
      setCopyMode('face')
    }
  }, [sourcePart, isOpen])

  // Generate preview image data
  const previewImageData = useMemo(() => {
    if (!skinImageData) return null
    
    if (copyMode === 'limb' && hasOppositeLimb) {
      return copyLimbToOpposite(skinImageData, sourcePart, skinFormat)
    }
    
    if (copyMode === 'face' && selectedFaces.size > 0) {
      return copyFacesToOthers(
        skinImageData,
        sourcePart,
        Array.from(selectedFaces),
        skinFormat
      )
    }
    
    return skinImageData
  }, [skinImageData, copyMode, hasOppositeLimb, sourcePart, skinFormat, selectedFaces])

  // Convert to URL for 3D preview
  const previewUrl = useMemo(() => {
    if (!previewImageData) return null
    return imageDataToDataUrl(previewImageData)
  }, [previewImageData])

  const toggleFace = useCallback((face: FaceType) => {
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
    if (!previewImageData || !skinImageData) return
    
    if (copyMode === 'limb' && hasOppositeLimb) {
      onConfirm(previewImageData)
    } else if (copyMode === 'face' && selectedFaces.size > 0) {
      onConfirm(previewImageData)
    }
    
    onClose()
  }, [previewImageData, skinImageData, copyMode, hasOppositeLimb, selectedFaces, onConfirm, onClose])

  if (!isOpen) return null

  const partLabel = sourcePart.replace('_', ' ').toUpperCase()
  const oppositePartLabel = oppositeLimb?.replace('_', ' ').toUpperCase()
  const canApply = copyMode === 'limb' ? hasOppositeLimb : selectedFaces.size > 0

  return (
    <div 
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-sm animate-in slide-in-from-bottom-4 duration-300 rounded-t-3xl border border-border/50 bg-obsidian-surface p-5 sm:rounded-3xl sm:slide-in-from-bottom-0 sm:zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <h2 className="text-lg font-bold text-foreground">Copy Faces</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Copy selected sides from <span className="font-semibold text-neon">{partLabel}</span> to all sides of
        </p>

        {/* 3D Preview - Focused on body part */}
        <div className="mb-5 flex justify-center rounded-2xl bg-obsidian-card p-3">
          <FocusedPreview3D 
            skinUrl={previewUrl} 
            bodyPart={sourcePart}
            selectedFaces={Array.from(selectedFaces)}
            width={220} 
            height={200} 
          />
        </div>

        {/* Mode toggle for limbs */}
        {hasOppositeLimb && (
          <div className="mb-4 flex gap-2">
            <button
              onClick={() => setCopyMode('face')}
              className={`flex-1 rounded-xl py-2.5 text-xs font-semibold transition-all ${
                copyMode === 'face'
                  ? 'bg-neon text-obsidian'
                  : 'bg-obsidian-card text-muted-foreground'
              }`}
            >
              Copy Faces
            </button>
            <button
              onClick={() => setCopyMode('limb')}
              className={`flex-1 rounded-xl py-2.5 text-xs font-semibold transition-all ${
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
          <>
            {/* Destination Sides */}
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Destination Sides
            </p>
            <div className="mb-5 grid grid-cols-3 gap-2">
              {availableFaces.map((face) => (
                <button
                  key={face}
                  onClick={() => toggleFace(face)}
                  className={`rounded-xl py-3 text-sm font-semibold uppercase transition-all ${
                    selectedFaces.has(face)
                      ? 'bg-neon text-obsidian'
                      : 'bg-obsidian-card text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {face}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="mb-5 rounded-xl bg-obsidian-card p-4 text-center text-sm text-muted-foreground">
            Copies all faces from <span className="font-semibold text-neon">{partLabel}</span> to{' '}
            <span className="font-semibold text-neon">{oppositePartLabel}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl bg-obsidian-card py-3.5 text-sm font-semibold text-muted-foreground transition-all hover:bg-obsidian-elevated hover:text-foreground"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!canApply}
            className="flex-1 rounded-xl bg-neon py-3.5 text-sm font-bold text-obsidian transition-all disabled:opacity-40"
          >
            Copy
          </button>
        </div>
      </div>
    </div>
  )
}
