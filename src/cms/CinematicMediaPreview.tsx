'use client'

import { useDocumentInfo, useField, useFormFields, useUploadEdits } from '@payloadcms/ui'
import { useEffect, useId, useState } from 'react'
import type { UploadEdits } from 'payload'
import { maxGalleryCards } from '../../cinematic-homepage/scripts/gallery.mjs'
import { collageFrames, reelFrames } from '../../cinematic-homepage/scripts/photo-layout.mjs'
import { editorDevices } from './editor-devices'
import styles from './cinematic-media-preview.module.css'

const formats = ['image/jpeg', 'image/png', 'image/webp']

function focal(value: unknown) {
  if (typeof value !== 'number' && (typeof value !== 'string' || !value.trim())) return 50
  const number = Number(value)
  return Number.isFinite(number) ? Math.min(100, Math.max(0, number * 100)) : 50
}

function fraction(value: number) {
  return Math.min(100, Math.max(0, Math.round(value))) / 100
}

async function cropPreview(source: string, crop: NonNullable<UploadEdits['crop']>) {
  const image = new Image()
  image.src = source
  await image.decode()
  const fraction = (value: number, dimension: number) => crop.unit === '%' ? value * dimension / 100 : value
  const x = Math.max(0, Math.floor(fraction(crop.x, image.naturalWidth)))
  const y = Math.max(0, Math.floor(fraction(crop.y, image.naturalHeight)))
  const width = Math.min(image.naturalWidth - x, Math.floor(fraction(crop.width, image.naturalWidth)))
  const height = Math.min(image.naturalHeight - y, Math.floor(fraction(crop.height, image.naturalHeight)))
  if (width < 1 || height < 1) return null
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, 1000 / Math.max(width, height))
  canvas.width = Math.max(1, Math.round(width * scale))
  canvas.height = Math.max(1, Math.round(height * scale))
  const context = canvas.getContext('2d')
  if (!context) return null
  context.drawImage(image, x, y, width, height, 0, 0, canvas.width, canvas.height)
  return new Promise<Blob | null>(resolve => canvas.toBlob(resolve))
}

export function CinematicMediaPreview() {
  const positionID = useId()
  const { data } = useDocumentInfo()
  const { uploadEdits } = useUploadEdits()
  const crop = uploadEdits?.crop
  const file = useFormFields(([fields]) => fields.file?.value)
  const x = useField({ path: 'focalX' })
  const y = useField({ path: 'focalY' })
  const [local, setLocal] = useState<{file: File; url: string}>()
  const [viewport, setViewport] = useState<string>('desktop')
  const [dimensions, setDimensions] = useState<{src: string; width: number; height: number}>()
  const [savedCount, setSavedCount] = useState(4)
  const [overrideCount, setOverrideCount] = useState<number>()

  const selectedFile = typeof File !== 'undefined' && file instanceof File ? file : undefined
  const photoFile = selectedFile && formats.includes(selectedFile.type) ? selectedFile : undefined
  const savedUrl = typeof data?.filename === 'string' && formats.includes(data.mimeType)
    ? '/api/media/file/' + encodeURIComponent(data.filename) : ''
  const src = selectedFile ? (local?.file === selectedFile ? local?.url : '') : savedUrl

  useEffect(() => {
    if (!photoFile) return
    let url = URL.createObjectURL(photoFile)
    let cancelled = false
    setLocal({ file: photoFile, url })
    if (crop) {
      void cropPreview(url, crop).then(blob => {
        if (cancelled || !blob) return
        URL.revokeObjectURL(url)
        url = URL.createObjectURL(blob)
        setLocal({ file: photoFile, url })
      }).catch(() => {
        // Retain the original file preview if the pending crop cannot be decoded.
      })
    }
    return () => {
      cancelled = true
      URL.revokeObjectURL(url)
    }
  }, [photoFile, crop])

  useEffect(() => {
    const controller = new AbortController()
    async function readCount() {
      try {
        const response = await fetch('/api/globals/website?depth=0&select[cinematicGallery]=true', { signal: controller.signal })
        if (!response.ok) return
        const { cinematicGallery } = await response.json()
        const count = cinematicGallery?.count ?? (cinematicGallery?.cards?.length || 4)
        if (Number.isInteger(count) && count >= 0 && count <= maxGalleryCards) setSavedCount(count)
      } catch {
        // The preview still works with the original four-card layout.
      }
    }
    void readCount()
    return () => controller.abort()
  }, [])

  if (!src) return <p className={styles.empty}>{selectedFile && !photoFile
    ? 'Homepage crop previews apply to JPEG, PNG and WebP photographs.'
    : 'Choose a photograph above to see its homepage crops before saving.'}</p>

  const count = overrideCount ?? (savedCount || 4)
  const { width, height } = editorDevices.find(item => item.name === viewport) ?? editorDevices[2]
  const horizontal = focal(x.value)
  const vertical = focal(y.value)
  const position = `${horizontal}% ${vertical}%`
  const disabled = x.disabled || y.disabled || x.formProcessing
  const usableDimensions = dimensions?.src === src ? dimensions : undefined
  const frames = [
    { label: 'Collage', ...collageFrames(width, height, count)[0], zoom: 1.02 },
    { label: 'Reel', ...reelFrames(width, height, count)[0], zoom: 1 },
    { label: 'Expanded', w: width, h: height, pad: 0, foot: 0, zoom: 1 },
  ]

  return <section className={styles.preview} aria-label="Homepage crop preview">
    <h3>Homepage crop preview</h3>
    <p>Click the subject in the source photo or use the arrow keys. The three crops update as you move the focal point.</p>
    {savedCount === 0 && <p>The saved card count is zero. Choose a count below to check the crop.</p>}
    <div className={styles.source}>
      <button className={styles.sourcePhoto} type="button" disabled={disabled}
        aria-label="Set photo focal point" aria-describedby={positionID}
        onClick={event => {
          if (event.detail === 0) return
          const rect = event.currentTarget.getBoundingClientRect()
          x.setValue(fraction((event.clientX - rect.left) / rect.width * 100))
          y.setValue(fraction((event.clientY - rect.top) / rect.height * 100))
        }}
        onKeyDown={event => {
          const offset = 5
          switch (event.key) {
            case 'ArrowLeft': x.setValue(fraction(horizontal - offset)); break
            case 'ArrowRight': x.setValue(fraction(horizontal + offset)); break
            case 'ArrowUp': y.setValue(fraction(vertical - offset)); break
            case 'ArrowDown': y.setValue(fraction(vertical + offset)); break
            default: return
          }
          event.preventDefault()
        }}>
        <img src={src} alt="" onLoad={event => setDimensions({
          src, width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight,
        })} />
        <span className={styles.marker} aria-hidden="true" style={{ left: `${horizontal}%`, top: `${vertical}%` }} />
      </button>
      <div>
        <p><strong>{photoFile ? 'Selected file · unsaved' : 'Saved image'}</strong><br />
          {photoFile?.name || data?.alt}{usableDimensions && <><br />{usableDimensions.width} × {usableDimensions.height} px</>}</p>
        <p id={positionID} aria-live="polite">Focal point {Math.round(horizontal)}% across, {Math.round(vertical)}% down</p>
        <button type="button" className={styles.reset} disabled={disabled} onClick={() => {
          x.setValue(.5)
          y.setValue(.5)
        }}>Center focal point</button>
      </div>
    </div>
    <div className={styles.controls}>
      <label>Screen
        <select value={viewport} onChange={event => setViewport(event.target.value)}>
          {editorDevices.map(device => <option key={device.name} value={device.name}>{device.label}</option>)}
        </select>
      </label>
      <label>Preview card count
        <select value={count} onChange={event => setOverrideCount(Number(event.target.value))}>
          {Array.from({ length: maxGalleryCards }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
        </select>
      </label>
    </div>
    <div className={styles.frames}>
      {frames.map(({ label, w, h, pad, foot, zoom }) => {
        const photoWidth = w - 2 * pad
        const photoHeight = h - pad - foot
        return <figure key={label}>
          <div className={styles.crop} style={{
            aspectRatio: `${photoWidth} / ${photoHeight}`,
            width: `min(100%, ${184 * photoWidth / photoHeight}px)`,
          }}>
            <img src={src} alt="" style={{ objectPosition: position, transformOrigin: position, transform: `scale(${zoom})` }} />
          </div>
          <figcaption>{label}</figcaption>
        </figure>
      })}
    </div>
  </section>
}
