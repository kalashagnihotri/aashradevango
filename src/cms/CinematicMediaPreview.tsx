'use client'

import { useDocumentInfo, useField, useFormFields, useUploadEdits } from '@payloadcms/ui'
import { useEffect, useId, useRef, useState, type PointerEvent } from 'react'
import type { UploadEdits } from 'payload'
import { maxGalleryCards } from '../../cinematic-homepage/scripts/gallery.mjs'
import { collageFrames, reelFrames } from '../../cinematic-homepage/scripts/photo-layout.mjs'
import { editorDevices } from './editor-devices'
import { coverFraming, cropPixelRatio, hasFileCrop, imageFormats, mediaUploadLimit, storedImageDimensions, storedImageEdgeLimit, type ImageDimensions } from './media-framing'
import { MediaUsage } from './MediaUsage'
import styles from './cinematic-media-preview.module.css'

const chapterZooms = [
  { key: 'gallery', label: 'Reel handoff', max: 1.12 },
  { key: 'hero', label: 'Opening scene', max: 1.26 },
  { key: 'story', label: 'Story photograph', max: 1.16 },
  { key: 'closing', label: 'Closing photograph', max: 1.13 },
] as const

type LocalPhoto = {
  file: File
  originalUrl: string
  original?: ImageDimensions
  cropUrl?: string
  output?: ImageDimensions
  issue?: string
}

function focal(value: unknown) {
  if (typeof value !== 'number' && (typeof value !== 'string' || !value.trim())) return 50
  const number = Number(value)
  return Number.isFinite(number) ? Math.min(100, Math.max(0, number * 100)) : 50
}

function fraction(value: number) {
  return Math.min(100, Math.max(0, Math.round(value))) / 100
}

async function cropPreview(image: HTMLImageElement, output: ImageDimensions, edits: UploadEdits) {
  if (!edits.crop) return null
  const { crop } = edits
  // Payload applies its native crop to the normalized WebP after the collection's resize.
  const x = Math.floor(crop.x / 100 * output.width)
  const y = Math.floor(crop.y / 100 * output.height)
  const width = edits.widthInPixels ?? Math.floor(crop.width / 100 * output.width)
  const height = edits.heightInPixels ?? Math.floor(crop.height / 100 * output.height)
  if (width === output.width && height === output.height) return null
  if (width < 1 || height < 1 || x < 0 || y < 0 || x + width > output.width || y + height > output.height) {
    throw new Error('The upload crop exceeds the normalized image dimensions. Clear the upload crop and frame the photo here.')
  }
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, 1000 / Math.max(width, height))
  canvas.width = Math.max(1, Math.round(width * scale))
  canvas.height = Math.max(1, Math.round(height * scale))
  const context = canvas.getContext('2d')
  if (!context) return null
  const scaleX = image.naturalWidth / output.width
  const scaleY = image.naturalHeight / output.height
  context.drawImage(image, x * scaleX, y * scaleY, width * scaleX, height * scaleY, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve))
  return blob ? { blob, width, height } : null
}

function readableSize(bytes: number) {
  return bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.ceil(bytes / 1024)} KB`
}

export function CinematicMediaPreview() {
  const positionID = useId()
  const { data, id } = useDocumentInfo()
  const { resetUploadEdits, uploadEdits } = useUploadEdits()
  const file = useFormFields(([fields]) => fields.file?.value)
  const x = useField({ path: 'focalX' })
  const y = useField({ path: 'focalY' })
  const [local, setLocal] = useState<LocalPhoto>()
  const [viewport, setViewport] = useState<string>('desktop')
  const [dimensions, setDimensions] = useState<{src: string; width: number; height: number}>()
  const [failedUrl, setFailedUrl] = useState('')
  const [settings, setSettings] = useState({ count: 4, motion: 'standard' })
  const [overrideCount, setOverrideCount] = useState<number>()
  const [zoomChapter, setZoomChapter] = useState<string>('gallery')
  const [zoomProgress, setZoomProgress] = useState(100)
  const pointer = useRef<number | null>(null)

  const selectedFile = typeof File !== 'undefined' && file instanceof File ? file : undefined
  const oversized = Boolean(selectedFile && selectedFile.size > mediaUploadLimit)
  const photoFile = selectedFile && !oversized && imageFormats.includes(selectedFile.type) ? selectedFile : undefined
  const savedUrl = typeof data?.filename === 'string' && imageFormats.includes(data.mimeType)
    ? '/api/media/file/' + encodeURIComponent(data.filename) : ''
  const localPhoto = photoFile === local?.file ? local : undefined
  const src = selectedFile ? localPhoto?.cropUrl || localPhoto?.originalUrl || '' : savedUrl
  const pendingSavedCrop = Boolean(savedUrl && hasFileCrop(uploadEdits))

  useEffect(() => {
    if (!photoFile) return
    const originalUrl = URL.createObjectURL(photoFile)
    const image = new Image()
    let cropUrl: string | undefined
    let cancelled = false
    image.src = originalUrl
    setLocal({ file: photoFile, originalUrl })
    void image.decode().then(async () => {
      if (cancelled) return
      const original = { width: image.naturalWidth, height: image.naturalHeight }
      const output = storedImageDimensions(original)
      try {
        const cropped = uploadEdits && await cropPreview(image, output, uploadEdits)
        if (cancelled) return
        if (cropped) cropUrl = URL.createObjectURL(cropped.blob)
        setLocal({ file: photoFile, originalUrl, original, cropUrl, output: cropped || output })
      } catch {
        if (!cancelled) setLocal({ file: photoFile, originalUrl, original,
          issue: 'The upload crop exceeds the normalized image dimensions. Clear the upload crop and frame the photo here.',
        })
      }
    }).catch(() => {
      if (!cancelled) setFailedUrl(originalUrl)
    })
    return () => {
      cancelled = true
      URL.revokeObjectURL(originalUrl)
      if (cropUrl) URL.revokeObjectURL(cropUrl)
    }
  }, [photoFile, uploadEdits])

  useEffect(() => {
    const controller = new AbortController()
    async function readCount() {
      try {
        const response = await fetch('/api/globals/website?depth=0&select[cinematicGallery]=true&select[theme][motion]=true', { signal: controller.signal })
        if (!response.ok) return
        const { cinematicGallery, theme } = await response.json()
        const cards = cinematicGallery?.cards as { enabled?: boolean }[] | undefined
        const count = cinematicGallery?.count ?? (cards?.length ? cards.filter(card => card.enabled !== false).length : 4)
        setSettings({
          count: Number.isInteger(count) && count >= 0 && count <= maxGalleryCards ? count : 4,
          motion: theme?.motion === 'low' || theme?.motion === 'off' ? theme.motion : 'standard',
        })
      } catch {
        // The preview still works with the original four-card layout.
      }
    }
    void readCount()
    return () => controller.abort()
  }, [])

  const usage = id == null ? null : <MediaUsage key={id} id={id} />
  const missing = Boolean(src && failedUrl === src)
  if (!src || missing) {
    let message = 'Choose a photograph above to see its homepage crops before saving.'
    if (selectedFile && !photoFile || data?.mimeType === 'video/mp4') message = 'Homepage crop previews apply to JPEG, PNG and WebP photographs.'
    if (oversized) message = 'The selected file exceeds the 8 MB upload limit.'
    if (missing) message = 'This photograph could not be loaded. Check the selected file or upload a replacement asset.'
    return <>
      <p className={styles.empty} role={oversized || missing ? 'alert' : undefined}>{message}</p>
      {usage}
    </>
  }

  const count = overrideCount ?? (settings.count || 4)
  const { width, height } = editorDevices.find(item => item.name === viewport) ?? editorDevices[2]
  const horizontal = focal(x.value)
  const vertical = focal(y.value)
  const position = `${horizontal}% ${vertical}%`
  const disabled = x.disabled || y.disabled || x.formProcessing
  const usableDimensions = localPhoto ? localPhoto.output : dimensions?.src === src ? dimensions : undefined
  const fileSize = photoFile?.size ?? data?.filesize
  const maximumZoom = chapterZooms.find(chapter => chapter.key === zoomChapter)?.max ?? chapterZooms[0].max
  const motionScale = settings.motion === 'low' ? .45 : 1
  const zoomed = 1 + (maximumZoom - 1) * motionScale
  const previewZoom = 1 + (zoomed - 1) * zoomProgress / 100
  const outline = usableDimensions && coverFraming(usableDimensions, { width, height }, previewZoom)
  const frames = [
    { label: 'Collage', ...collageFrames(width, height, count)[0], zoom: 1 + .02 * motionScale },
    { label: 'Reel', ...reelFrames(width, height, count)[0], zoom: 1 },
    { label: 'Expanded', w: width, h: height, pad: 0, foot: 0, zoom: previewZoom, qualityZoom: zoomed },
  ]

  function updatePointer(event: PointerEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const nextX = fraction((event.clientX - rect.left) / rect.width * 100)
    const nextY = fraction((event.clientY - rect.top) / rect.height * 100)
    if (nextX !== horizontal / 100) x.setValue(nextX)
    if (nextY !== vertical / 100) y.setValue(nextY)
  }

  return <>
  <section className={styles.preview} aria-label="Homepage crop preview">
    <h3>Homepage crop preview</h3>
    <p>Click or drag on the source photo, or use the arrow keys. The outline shows the visible area of the fullscreen crop.</p>
    {settings.count === 0 && <p>The saved card count is zero. Choose a count below to check the crop.</p>}
    {localPhoto?.issue && <p className={styles.warning} role="alert">{localPhoto.issue}</p>}
    {pendingSavedCrop && <div className={styles.cropNotice}>
      <p className={styles.warning} role="alert">Saved image pixels are protected. Discard this file crop and adjust the focal point below, or upload a new asset.</p>
      <button type="button" className={styles.reset} onClick={resetUploadEdits}>Discard file crop</button>
    </div>}
    <div className={styles.source}>
      <button className={styles.sourcePhoto} type="button" disabled={disabled}
        aria-label="Set photo focal point" aria-describedby={positionID}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return
          pointer.current = event.pointerId
          event.currentTarget.setPointerCapture(event.pointerId)
          updatePointer(event)
        }}
        onPointerMove={event => {
          if (pointer.current === event.pointerId) updatePointer(event)
        }}
        onPointerUp={event => {
          if (pointer.current === event.pointerId) updatePointer(event)
        }}
        onLostPointerCapture={() => {
          pointer.current = null
        }}
        onKeyDown={event => {
          const offset = event.shiftKey ? 1 : 5
          switch (event.key) {
            case 'ArrowLeft': x.setValue(fraction(horizontal - offset)); break
            case 'ArrowRight': x.setValue(fraction(horizontal + offset)); break
            case 'ArrowUp': y.setValue(fraction(vertical - offset)); break
            case 'ArrowDown': y.setValue(fraction(vertical + offset)); break
            default: return
          }
          event.preventDefault()
        }}>
        <img src={src} alt="" draggable={false} onError={() => setFailedUrl(src)} onLoad={event => setDimensions({
          src, width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight,
        })} />
        {outline && <span className={styles.outline} aria-hidden="true" style={{
          left: `${(1 - outline.visibleWidth) * horizontal}%`, top: `${(1 - outline.visibleHeight) * vertical}%`,
          width: `${outline.visibleWidth * 100}%`, height: `${outline.visibleHeight * 100}%`,
        }} />}
        <span className={styles.marker} aria-hidden="true" style={{ left: `${horizontal}%`, top: `${vertical}%` }} />
      </button>
      <div>
        <p><strong>{photoFile ? 'Selected file · unsaved' : 'Saved image'}</strong><br />
          {photoFile?.name || data?.alt}{usableDimensions && <><br />{usableDimensions.width} × {usableDimensions.height} px{photoFile && ' after upload'}</>}
          {typeof fileSize === 'number' && <><br />{readableSize(fileSize)}</>}</p>
        {localPhoto?.original && (localPhoto.cropUrl || localPhoto.original.width !== usableDimensions?.width || localPhoto.original.height !== usableDimensions?.height) && <details>
          <summary>Selected original ({localPhoto.original.width} × {localPhoto.original.height} px)</summary>
          <img className={styles.original} src={localPhoto.originalUrl} alt="Selected photograph before upload processing" />
        </details>}
        <p id={positionID} aria-live="polite">Focal point {Math.round(horizontal)}% across, {Math.round(vertical)}% down</p>
        <button type="button" className={styles.reset} disabled={disabled} onClick={() => {
          x.setValue(.5)
          y.setValue(.5)
        }}>Center focal point</button>
      </div>
    </div>
    <div className={styles.controls}>
      <label>Screen
        <select aria-label="Screen" value={viewport} onChange={event => setViewport(event.target.value)}>
          {editorDevices.map(device => <option key={device.name} value={device.name}>{device.label}</option>)}
        </select>
      </label>
      <label>Preview card count
        <select value={count} onChange={event => setOverrideCount(Number(event.target.value))}>
          {Array.from({ length: maxGalleryCards }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
        </select>
      </label>
      <label>Fullscreen scene
        <select value={zoomChapter} onChange={event => setZoomChapter(event.target.value)}>
          {chapterZooms.map(chapter => <option key={chapter.key} value={chapter.key}>{chapter.label}</option>)}
        </select>
      </label>
      <label>Fullscreen zoom <output>{previewZoom.toFixed(2)}×</output>
        <input type="range" min="0" max="100" step="5" value={zoomProgress}
          aria-valuetext={`${previewZoom.toFixed(2)} times`}
          onChange={event => setZoomProgress(Number(event.target.value))} />
      </label>
    </div>
    <p className={styles.hint}>Resolution target · {cropPixelRatio}× pixels for the chosen screen and the strongest zoom. Library images are stored at up to {storedImageEdgeLimit} px per side. {settings.motion === 'off' && 'Fullscreen shows the full-motion reference.'}</p>
    <div className={styles.frames}>
      {frames.map(({ label, w, h, pad, foot, zoom, qualityZoom }) => {
        const photoWidth = w - 2 * pad
        const photoHeight = h - pad - foot
        const frame = { width: photoWidth, height: photoHeight }
        const currentCrop = usableDimensions && coverFraming(usableDimensions, frame, zoom)
        const quality = usableDimensions && coverFraming(usableDimensions, frame, qualityZoom ?? zoom)
        const visible = currentCrop && Math.round(currentCrop.visibleWidth * currentCrop.visibleHeight * 100)
        const soft = quality && quality.density < cropPixelRatio
        return <figure key={label}>
          <div className={styles.crop} style={{
            aspectRatio: `${photoWidth} / ${photoHeight}`,
            width: `min(100%, ${184 * photoWidth / photoHeight}px)`,
          }}>
            <img src={src} alt="" style={{ objectPosition: position, transformOrigin: position, transform: `scale(${zoom})` }} />
          </div>
          <figcaption>
            <strong>{label}</strong>
            {visible !== undefined && <span>{visible < 55 ? 'Tight crop · ' : ''}{visible}% of the image visible</span>}
            {quality && <span className={soft ? styles.warning : styles.hint}>
              {soft ? `May look soft${qualityZoom ? ' at maximum zoom' : ''}. Target for this photo shape is ${quality.requiredWidth} × ${quality.requiredHeight} px.` : 'Meets resolution target.'}
            </span>}
          </figcaption>
        </figure>
      })}
    </div>
  </section>
  {usage}
  </>
}
