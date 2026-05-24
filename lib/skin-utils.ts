import type { SkinFormat } from '@/types/skin'

/**
 * Load an image from URL and return ImageData
 */
export async function loadSkinFromUrl(url: string): Promise<ImageData> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    
    img.onload = () => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('Could not get canvas context'))
        return
      }

      // Determine format based on image dimensions
      const size = img.width >= 128 ? 128 : 64
      canvas.width = size
      canvas.height = size

      // Draw image scaled to target size
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(img, 0, 0, size, size)

      const imageData = ctx.getImageData(0, 0, size, size)
      resolve(imageData)
    }

    img.onerror = () => reject(new Error('Failed to load image'))
    img.src = url
  })
}

/**
 * Load an image from File and return ImageData
 */
export async function loadSkinFromFile(file: File, targetSize: SkinFormat = '64x64'): Promise<ImageData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (e) => {
      const img = new Image()
      
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Could not get canvas context'))
          return
        }

        const size = targetSize === '128x128' ? 128 : 64
        canvas.width = size
        canvas.height = size

        // Downscale with nearest neighbor for pixel art
        ctx.imageSmoothingEnabled = false
        ctx.drawImage(img, 0, 0, size, size)

        const imageData = ctx.getImageData(0, 0, size, size)
        resolve(imageData)
      }

      img.onerror = () => reject(new Error('Failed to load image'))
      img.src = e.target?.result as string
    }

    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsDataURL(file)
  })
}

/**
 * Create a blank skin ImageData
 */
export function createBlankSkin(format: SkinFormat = '64x64'): ImageData {
  const size = format === '128x128' ? 128 : 64
  return new ImageData(size, size)
}

/**
 * Convert ImageData to PNG data URL
 */
export function imageDataToDataUrl(imageData: ImageData): string {
  const canvas = document.createElement('canvas')
  canvas.width = imageData.width
  canvas.height = imageData.height
  
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  
  ctx.putImageData(imageData, 0, 0)
  return canvas.toDataURL('image/png')
}

/**
 * Convert ImageData to PNG Blob
 */
export async function imageDataToBlob(imageData: ImageData): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    canvas.width = imageData.width
    canvas.height = imageData.height
    
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      reject(new Error('Could not get canvas context'))
      return
    }
    
    ctx.putImageData(imageData, 0, 0)
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob)
      } else {
        reject(new Error('Failed to create blob'))
      }
    }, 'image/png')
  })
}

/**
 * Download ImageData as PNG file
 */
export function downloadSkin(imageData: ImageData, filename: string = 'skin.png'): void {
  const dataUrl = imageDataToDataUrl(imageData)
  const link = document.createElement('a')
  link.download = filename
  link.href = dataUrl
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

/**
 * Scale ImageData to different size
 */
export function scaleImageData(imageData: ImageData, newSize: number): ImageData {
  const canvas = document.createElement('canvas')
  canvas.width = imageData.width
  canvas.height = imageData.height
  
  const ctx = canvas.getContext('2d')
  if (!ctx) return imageData
  
  ctx.putImageData(imageData, 0, 0)
  
  const scaledCanvas = document.createElement('canvas')
  scaledCanvas.width = newSize
  scaledCanvas.height = newSize
  
  const scaledCtx = scaledCanvas.getContext('2d')
  if (!scaledCtx) return imageData
  
  scaledCtx.imageSmoothingEnabled = false
  scaledCtx.drawImage(canvas, 0, 0, newSize, newSize)
  
  return scaledCtx.getImageData(0, 0, newSize, newSize)
}

/**
 * Clone ImageData
 */
export function cloneImageData(imageData: ImageData): ImageData {
  return new ImageData(
    new Uint8ClampedArray(imageData.data),
    imageData.width,
    imageData.height
  )
}

/**
 * Download a skin from a data URL or URL string
 */
export function downloadSkinPNG(dataUrl: string, filename: string = 'skin.png'): void {
  const link = document.createElement('a')
  link.download = filename.endsWith('.png') ? filename : `${filename}.png`
  link.href = dataUrl
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
