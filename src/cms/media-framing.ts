export const imageFormats = ['image/jpeg', 'image/png', 'image/webp']
export const mediaUploadLimit = 8 * 1024 * 1024
export const storedImageEdgeLimit = 2400
export const cropPixelRatio = 2

export type ImageDimensions = { width: number; height: number }

export function hasFileCrop(edits: unknown) {
  if (typeof edits !== 'object' || !edits) return false
  return Boolean(('crop' in edits && edits.crop) || ('widthInPixels' in edits && edits.widthInPixels) || ('heightInPixels' in edits && edits.heightInPixels))
}

export function storedImageDimensions({ width, height }: ImageDimensions): ImageDimensions {
  const scale = Math.min(1, storedImageEdgeLimit / Math.max(width, height))
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) }
}

export function coverFraming(source: ImageDimensions, frame: ImageDimensions, zoom: number) {
  const scale = Math.max(frame.width / source.width, frame.height / source.height) * zoom
  return {
    density: 1 / scale,
    visibleWidth: frame.width / (source.width * scale),
    visibleHeight: frame.height / (source.height * scale),
    requiredWidth: Math.ceil(source.width * scale * cropPixelRatio),
    requiredHeight: Math.ceil(source.height * scale * cropPixelRatio),
  }
}
