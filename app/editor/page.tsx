'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Upload, Download, Save, Plus } from 'lucide-react'
import { useEditorStore } from '@/stores/editor-store'
import { SkinViewer3D } from '@/components/editor/skin-viewer-3d'
import { PixelCanvas2D } from '@/components/editor/pixel-canvas-2d'
import { BodyPartSelector } from '@/components/editor/body-part-selector'
import { LayerToggle } from '@/components/editor/layer-toggle'
import { CombinedToolbar } from '@/components/editor/combined-toolbar'
import { ColorPickerModal } from '@/components/editor/color-picker-modal'
import { SaveModal } from '@/components/editor/save-modal'
import { BottomNav } from '@/components/layout/bottom-nav'
import { 
  loadSkinFromUrl, 
  loadSkinFromFile, 
  createBlankSkin, 
  imageDataToDataUrl,
  downloadSkin,
  cloneImageData,
  copyBodyPartToSimilar,
  getSimilarBodyParts,
  copyBodyPartToTargets
} from '@/lib/skin-utils'
import { extractPalette } from '@/lib/brush-algorithms'
import type { HistoryState, BodyFace } from '@/types/skin'
import { BODY_FACES } from '@/types/skin'

export default function EditorPage() {
  const router = useRouter()
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d')
  const [isLoading, setIsLoading] = useState(true)
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [showColorPicker, setShowColorPicker] = useState(false)
  const [showNewSkinConfirm, setShowNewSkinConfirm] = useState(false)
  const [showCopyModal, setShowCopyModal] = useState(false)
  const [copySourceFace, setCopySourceFace] = useState<BodyFace>('front')
  const [copyTargetFaces, setCopyTargetFaces] = useState<Set<BodyFace>>(new Set(['front', 'back', 'left', 'right']))
  const [copyTargetParts, setCopyTargetParts] = useState<Set<string>>(new Set())
  const [isSaving, setIsSaving] = useState(false)
  const [shadingMode, setShadingMode] = useState<'darken' | 'lighten'>('darken')
  
  const {
    skinImageData,
    skinFormat,
    skinUrl,
    selectedPart,
    selectedFace,
    selectedLayer,
    currentTool,
    brushSize,
    currentColor,
    palette,
    undoStack,
    redoStack,
    setSkinImageData,
    setSkinFormat,
    setSkinUrl,
    setSelectedPart,
    setSelectedFace,
    setSelectedLayer,
    setCurrentTool,
    setCurrentColor,
    setPalette,
    pushHistory,
    undo,
    redo,
  } = useEditorStore()

  // Load skin on mount
  useEffect(() => {
    const initSkin = async () => {
      setIsLoading(true)
      
      try {
        const storedUrl = sessionStorage.getItem('editSkinUrl')
        
        if (storedUrl) {
          sessionStorage.removeItem('editSkinUrl')
          const imageData = await loadSkinFromUrl(storedUrl)
          const format = imageData.width >= 128 ? '128x128' : '64x64'
          
          setSkinImageData(imageData)
          setSkinFormat(format)
          setSkinUrl(imageDataToDataUrl(imageData))
          
          const extractedPalette = extractPalette(imageData, 20)
          if (extractedPalette.length > 0) {
            setPalette(extractedPalette)
            setCurrentColor(extractedPalette[0])
          }
        } else {
          const blankSkin = createBlankSkin('64x64')
          setSkinImageData(blankSkin)
          setSkinFormat('64x64')
        }
      } catch (error) {
        console.error('Failed to load skin:', error)
        const blankSkin = createBlankSkin('64x64')
        setSkinImageData(blankSkin)
        setSkinFormat('64x64')
      } finally {
        setIsLoading(false)
      }
    }

    initSkin()
  }, [setSkinImageData, setSkinFormat, setSkinUrl, setPalette, setCurrentColor])

  const handlePixelChange = useCallback((newImageData: ImageData) => {
    if (skinImageData) {
      const historyState: HistoryState = {
        imageData: cloneImageData(skinImageData),
        layer: selectedLayer,
        timestamp: Date.now(),
      }
      pushHistory(historyState)
    }
    
    setSkinImageData(newImageData)
    setSkinUrl(imageDataToDataUrl(newImageData))
  }, [skinImageData, selectedLayer, pushHistory, setSkinImageData, setSkinUrl])

  const handleUndo = useCallback(() => {
    const prevState = undo()
    if (prevState) {
      setSkinImageData(prevState.imageData)
      setSkinUrl(imageDataToDataUrl(prevState.imageData))
    }
  }, [undo, setSkinImageData, setSkinUrl])

  const handleRedo = useCallback(() => {
    const nextState = redo()
    if (nextState) {
      setSkinImageData(nextState.imageData)
      setSkinUrl(imageDataToDataUrl(nextState.imageData))
    }
  }, [redo, setSkinImageData, setSkinUrl])

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setIsLoading(true)
      const imageData = await loadSkinFromFile(file)
      const format = imageData.width >= 128 ? '128x128' : '64x64'
      
      setSkinImageData(imageData)
      setSkinFormat(format)
      setSkinUrl(imageDataToDataUrl(imageData))
      
      const extractedPalette = extractPalette(imageData, 20)
      if (extractedPalette.length > 0) {
        setPalette(extractedPalette)
      }
    } catch (error) {
      console.error('Failed to load file:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownload = () => {
    if (skinImageData) {
      downloadSkin(skinImageData, `ainecraft-skin-${Date.now()}.png`)
    }
  }

  const handleNewSkin = () => {
    const blankSkin = createBlankSkin('64x64')
    setSkinImageData(blankSkin)
    setSkinFormat('64x64')
    setSkinUrl(null)
    setPalette([])
    setCurrentColor({ r: 74, g: 222, b: 128, a: 255 })
  }

  const handleCopyPart = useCallback(() => {
    // Reset selections and show modal
    const similarParts = getSimilarBodyParts(selectedPart)
    
    // Initialize target parts (all similar parts except current)
    const initialTargets = new Set(similarParts.filter(p => p !== selectedPart))
    setCopyTargetParts(initialTargets)
    
    // Initialize source face to first available face
    setCopySourceFace('front')
    
    // Initialize target faces to copy to (all by default)
    setCopyTargetFaces(new Set(['front', 'back', 'left', 'right', 'top', 'bottom']))
    
    setShowCopyModal(true)
  }, [selectedPart])

  const handleToggleCopyTargetFace = (face: BodyFace) => {
    const newFaces = new Set(copyTargetFaces)
    if (newFaces.has(face)) {
      newFaces.delete(face)
    } else {
      newFaces.add(face)
    }
    setCopyTargetFaces(newFaces)
  }

  const handleToggleCopyPart = (part: string) => {
    const newParts = new Set(copyTargetParts)
    if (newParts.has(part)) {
      newParts.delete(part)
    } else {
      newParts.add(part)
    }
    setCopyTargetParts(newParts)
  }

  const confirmCopyPart = useCallback(() => {
    if (!skinImageData || copyTargetFaces.size === 0 || copyTargetParts.size === 0) return
    
    // Save to history first
    const historyState: HistoryState = {
      imageData: cloneImageData(skinImageData),
      layer: selectedLayer,
      timestamp: Date.now(),
    }
    pushHistory(historyState)
    
    // Perform the copy: take one source face and copy it to multiple target faces on target parts
    const newImageData = copyBodyPartToTargets(
      skinImageData,
      selectedPart,
      copySourceFace,
      Array.from(copyTargetParts) as any[],
      Array.from(copyTargetFaces),
      skinFormat
    )
    setSkinImageData(newImageData)
    setSkinUrl(imageDataToDataUrl(newImageData))
    setShowCopyModal(false)
  }, [skinImageData, selectedPart, skinFormat, selectedLayer, copySourceFace, copyTargetFaces, copyTargetParts, pushHistory, setSkinImageData, setSkinUrl])

  const handleSave = async (name: string, isPublic: boolean) => {
    setIsSaving(true)
    
    // Simulate saving to profile (in real app, this would be an API call)
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Store in localStorage for now (mock)
    const savedSkins = JSON.parse(localStorage.getItem('savedSkins') || '[]')
    savedSkins.push({
      id: `skin-${Date.now()}`,
      name,
      textureData: skinUrl,
      published: isPublic,
      createdAt: new Date().toISOString(),
    })
    localStorage.setItem('savedSkins', JSON.stringify(savedSkins))
    
    setIsSaving(false)
    setShowSaveModal(false)
    
    // Navigate to profile if published
    if (isPublic) {
      router.push('/profile')
    }
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!e.ctrlKey && !e.metaKey) {
        switch (e.key.toLowerCase()) {
          case 'p': setCurrentTool('pen'); break
          case 'e': setCurrentTool('eraser'); break
          case 'i': setCurrentTool('eyedropper'); break
          case 'g': setCurrentTool('bucket'); break
          case 's': setCurrentTool('shading'); break
        }
      }
      
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        if (e.shiftKey) {
          handleRedo()
        } else {
          handleUndo()
        }
        e.preventDefault()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [setCurrentTool, handleUndo, handleRedo])

  return (
    <div className="flex h-[100dvh] flex-col bg-background pb-16">
      {/* Header - compact */}
      <header className="shrink-0 border-b border-border bg-obsidian-surface/95 backdrop-blur-lg">
        <div className="flex h-11 items-center justify-between px-3">
          {/* Left: Upload and Download */}
          <div className="flex items-center gap-0.5">
            <label className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-obsidian-elevated hover:text-foreground">
              <Upload className="h-4 w-4" />
              <input
                type="file"
                accept="image/png,image/jpeg"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            <button
              onClick={handleDownload}
              disabled={!skinImageData}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-obsidian-elevated hover:text-foreground disabled:opacity-50"
              title="Download skin"
            >
              <Download className="h-4 w-4" />
            </button>
          </div>
          
          {/* Center: Title */}
          <h1 className="absolute left-1/2 -translate-x-1/2 text-xs font-bold uppercase tracking-widest">
            <span className="text-neon">Skin</span>
            <span className="text-foreground"> Editor</span>
          </h1>
          
          {/* Right: Save and New skin */}
          <div className="flex items-center gap-0.5">
            <button
              onClick={() => setShowSaveModal(true)}
              disabled={!skinImageData}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-obsidian-elevated hover:text-foreground disabled:opacity-50"
              title="Save to profile"
            >
              <Save className="h-4 w-4" />
            </button>
            <button
              onClick={() => setShowNewSkinConfirm(true)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-obsidian-elevated hover:text-foreground"
              title="New skin"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Loading State */}
      {isLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/90">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-neon border-t-transparent" />
        </div>
      )}

      {/* Main Editor - flex grow to fill space */}
      <main className="flex min-h-0 flex-1 flex-col">
        {/* Body Part Selector - compact */}
        <section className="shrink-0 border-b border-border bg-obsidian-surface px-3 py-1.5">
          <BodyPartSelector
            selectedPart={selectedPart}
            selectedFace={selectedFace}
            onPartChange={setSelectedPart}
            onFaceChange={setSelectedFace}
          />
        </section>

        {/* 3D/2D View - flex-1 to take all available space */}
        <section className="relative min-h-0 flex-1 cyber-grid">
          <div className="flex h-full w-full items-center justify-center p-2">
            {viewMode === '3d' ? (
              <div className="relative flex h-full w-full max-w-sm items-center justify-center">
                <SkinViewer3D
                  skinUrl={skinUrl}
                  width={Math.min(320, typeof window !== 'undefined' ? window.innerWidth - 32 : 320)}
                  height={Math.min(360, typeof window !== 'undefined' ? window.innerHeight - 340 : 360)}
                  animation="idle"
                  autoRotate={false}
                  selectedPart={selectedPart}
                  selectedFace={selectedFace}
                  showControls={true}
                />
                <button
                  onClick={() => setViewMode('2d')}
                  className="absolute bottom-2 right-2 flex items-center gap-1 rounded-lg bg-obsidian-elevated/90 px-2 py-1.5 text-[10px] font-medium text-foreground backdrop-blur-sm transition-colors hover:bg-obsidian-card"
                >
                  Edit 2D
                </button>
              </div>
            ) : (
              <div className="relative flex h-full w-full max-w-sm items-center justify-center">
                <PixelCanvas2D
                  imageData={skinImageData}
                  format={skinFormat}
                  selectedPart={selectedPart}
                  selectedFace={selectedFace}
                  selectedLayer={selectedLayer}
                  currentTool={currentTool}
                  currentColor={currentColor}
                  brushSize={brushSize}
                  shadingMode={shadingMode}
                  onPixelChange={handlePixelChange}
                  onColorPick={setCurrentColor}
                  className="max-h-full max-w-full rounded-xl"
                />
                <button
                  onClick={() => setViewMode('3d')}
                  className="absolute bottom-2 right-2 flex items-center gap-1 rounded-lg bg-obsidian-elevated/90 px-2 py-1.5 text-[10px] font-medium text-foreground backdrop-blur-sm transition-colors hover:bg-obsidian-card"
                >
                  View 3D
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Layer Toggle - compact */}
        <section className="shrink-0 border-t border-border bg-obsidian-surface px-3 py-1.5">
          <LayerToggle
            selectedLayer={selectedLayer}
            onLayerChange={setSelectedLayer}
          />
        </section>

        {/* Combined Toolbar (Tools + Colors) */}
        <section className="shrink-0 border-t border-border bg-obsidian-surface px-3 py-1.5">
          <CombinedToolbar
            currentTool={currentTool}
            onToolChange={setCurrentTool}
            onUndo={handleUndo}
            onRedo={handleRedo}
            canUndo={undoStack.length > 0}
            canRedo={redoStack.length > 0}
            currentColor={currentColor}
            onColorClick={() => setShowColorPicker(true)}
            onCopyPart={handleCopyPart}
            shadingMode={shadingMode}
            onShadingModeChange={setShadingMode}
          />
        </section>
      </main>

      {/* Bottom Navigation */}
      <BottomNav />

      {/* Save Modal */}
      <SaveModal
        isOpen={showSaveModal}
        onClose={() => setShowSaveModal(false)}
        onSave={handleSave}
        isSaving={isSaving}
      />

      {/* Color Picker Modal */}
      <ColorPickerModal
        isOpen={showColorPicker}
        onClose={() => setShowColorPicker(false)}
        currentColor={currentColor}
        onColorChange={setCurrentColor}
        skinPalette={palette}
      />

      {/* New Skin Confirmation Modal */}
      {showNewSkinConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-obsidian-surface p-6">
            <h2 className="mb-2 text-lg font-bold text-foreground">New Skin</h2>
            <p className="mb-6 text-sm text-muted-foreground">
              Are you sure you want to create a new skin? Your current skin will be lost if you haven&apos;t saved it.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowNewSkinConfirm(false)}
                className="flex-1 rounded-xl border border-border bg-obsidian-card py-3 text-sm font-medium text-foreground transition-colors hover:bg-obsidian-elevated"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  handleNewSkin()
                  setShowNewSkinConfirm(false)
                }}
                className="flex-1 rounded-xl bg-neon py-3 text-sm font-bold text-obsidian transition-colors hover:bg-neon/90"
              >
                Create New
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Copy Body Part Modal */}
      {showCopyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-obsidian-surface p-6 max-h-[80vh] overflow-y-auto">
            {getSimilarBodyParts(selectedPart).length > 1 ? (
              <>
                <h2 className="mb-2 text-lg font-bold text-foreground">Copy {selectedPart.replace('_', ' ')}</h2>
                <p className="mb-4 text-xs text-muted-foreground">Select which side to copy from, where to copy to, and which sides on the target:</p>
                
                {/* Source Face Selection */}
                <div className="mb-6">
                  <h3 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Side to copy from</h3>
                  <div className="flex flex-wrap gap-2">
                    {BODY_FACES.map((face) => (
                      <button
                        key={face}
                        onClick={() => setCopySourceFace(face)}
                        className={`px-3 py-2 rounded-lg text-xs font-medium capitalize transition-colors ${
                          copySourceFace === face
                            ? 'bg-neon text-obsidian'
                            : 'bg-obsidian-card text-foreground hover:bg-obsidian-elevated'
                        }`}
                      >
                        {face}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Parts Selection */}
                <div className="mb-6">
                  <h3 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Copy to parts</h3>
                  <div className="space-y-2">
                    {getSimilarBodyParts(selectedPart)
                      .filter(p => p !== selectedPart)
                      .map((part) => (
                        <label key={part} className="flex items-center gap-2 cursor-pointer hover:bg-obsidian-elevated p-2 rounded-lg transition-colors">
                          <input
                            type="checkbox"
                            checked={copyTargetParts.has(part)}
                            onChange={() => handleToggleCopyPart(part)}
                            className="h-4 w-4 rounded border-border bg-obsidian-card accent-neon"
                          />
                          <span className="text-sm text-foreground capitalize">{part.replace('_', ' ')}</span>
                        </label>
                      ))}
                  </div>
                </div>

                {/* Target Faces Selection */}
                <div className="mb-6">
                  <h3 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Sides to paste on</h3>
                  <div className="space-y-2">
                    {BODY_FACES.map((face) => (
                      <label key={face} className="flex items-center gap-2 cursor-pointer hover:bg-obsidian-elevated p-2 rounded-lg transition-colors">
                        <input
                          type="checkbox"
                          checked={copyTargetFaces.has(face)}
                          onChange={() => handleToggleCopyTargetFace(face)}
                          className="h-4 w-4 rounded border-border bg-obsidian-card accent-neon"
                        />
                        <span className="text-sm text-foreground capitalize">{face}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowCopyModal(false)}
                    className="flex-1 rounded-xl border border-border bg-obsidian-card py-3 text-sm font-medium text-foreground transition-colors hover:bg-obsidian-elevated"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmCopyPart}
                    disabled={copyTargetFaces.size === 0 || copyTargetParts.size === 0}
                    className="flex-1 rounded-xl bg-neon py-3 text-sm font-bold text-obsidian transition-colors hover:bg-neon/90 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Copy
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="mb-2 text-lg font-bold text-foreground">Copy {selectedPart.replace('_', ' ')}</h2>
                <p className="mb-4 text-xs text-muted-foreground">Select which side to copy from and which sides to paste it on:</p>

                {/* Source Face Selection for head/body */}
                <div className="mb-6">
                  <h3 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Side to copy from</h3>
                  <div className="flex flex-wrap gap-2">
                    {BODY_FACES.map((face) => (
                      <button
                        key={face}
                        onClick={() => setCopySourceFace(face)}
                        className={`px-3 py-2 rounded-lg text-xs font-medium capitalize transition-colors ${
                          copySourceFace === face
                            ? 'bg-neon text-obsidian'
                            : 'bg-obsidian-card text-foreground hover:bg-obsidian-elevated'
                        }`}
                      >
                        {face}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Target Faces Selection for head/body */}
                <div className="mb-6">
                  <h3 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Sides to paste on</h3>
                  <div className="space-y-2">
                    {BODY_FACES.map((face) => (
                      <label key={face} className="flex items-center gap-2 cursor-pointer hover:bg-obsidian-elevated p-2 rounded-lg transition-colors">
                        <input
                          type="checkbox"
                          checked={copyTargetFaces.has(face)}
                          onChange={() => handleToggleCopyTargetFace(face)}
                          className="h-4 w-4 rounded border-border bg-obsidian-card accent-neon"
                        />
                        <span className="text-sm text-foreground capitalize">{face}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowCopyModal(false)}
                    className="flex-1 rounded-xl border border-border bg-obsidian-card py-3 text-sm font-medium text-foreground transition-colors hover:bg-obsidian-elevated"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmCopyPart}
                    disabled={copyTargetFaces.size === 0}
                    className="flex-1 rounded-xl bg-neon py-3 text-sm font-bold text-obsidian transition-colors hover:bg-neon/90 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Copy
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
