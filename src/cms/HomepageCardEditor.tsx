'use client'

import { NumberField, useField, useFormFields, useFormModified, useRowLabel } from '@payloadcms/ui'
import { useEffect, useId, useMemo, useState, type ComponentProps } from 'react'
import photos from '../../cinematic-homepage/config/photos.json'
import { maxGalleryCards } from '../../cinematic-homepage/scripts/gallery.mjs'
import HomepagePreview from './HomepagePreview'
import styles from './editor-preview.module.css'
import fields from './settings-preview.module.css'

type Card = { title?: string; description?: string; photo?: string; asset?: number; enabled?: boolean }
type Asset = { id: number; filename: string; alt: string; status: string; focalX?: number; focalY?: number }
const cardsPath = 'cinematicGallery.cards'
const originalCards = photos.slice(1).map(photo => ({ title:photo.title, photo:photo.key, description:photo.description }))

function assetID(value: unknown) {
  const raw = typeof value === 'object' && value && 'id' in value ? value.id : value
  const id = Number(raw)
  return Number.isSafeInteger(id) && id > 0 ? id : undefined
}

export function HomepageCardEditor() {
  const modified = useFormModified()
  const currentCount = useFormFields(([fields]) => fields['cinematicGallery.count']?.value)
  const formCards = useFormFields(([fields]) => {
    const field = fields[cardsPath]
    const total = Math.min(maxGalleryCards, field?.rows?.length ?? (Number(field?.value) || 0))
    return JSON.stringify(Array.from({ length: total }, (_, i) => {
      const row = cardsPath + '.' + i
      return {
        title:fields[row + '.title']?.value, description:fields[row + '.description']?.value,
        photo:fields[row + '.photo']?.value, asset:assetID(fields[row + '.asset']?.value), enabled:fields[row + '.enabled']?.value,
      }
    }))
  })
  const custom = useMemo(() => JSON.parse(formCards) as Card[], [formCards])
  const ids = [...new Set(custom.map(card => card.asset).filter(id => id !== undefined))].sort().join(',')
  const [assets, setAssets] = useState<{ ids: string; byID: Record<number, Asset> }>()
  const requested = currentCount == null || currentCount === '' ? undefined : Number(currentCount)
  const cards: Card[] = custom.length ? custom : originalCards
  const available = cards.filter(card => card.enabled !== false).length
  const shown = requested !== undefined && Number.isInteger(requested) ? Math.max(0, Math.min(requested, available)) : available
  const visible = new Set(cards.filter(card => card.enabled !== false).slice(0,shown))

  useEffect(() => {
    if (!ids) return
    const controller = new AbortController()
    const query = new URLSearchParams({ 'where[id][in]': ids, depth: '0', limit: String(maxGalleryCards) })
    for (const field of ['filename', 'alt', 'status', 'focalX', 'focalY']) query.set('select[' + field + ']', 'true')
    async function loadAssets() {
      try {
        const response = await fetch('/api/media?' + query, { signal: controller.signal })
        if (!response.ok) throw new Error()
        const { docs } = await response.json() as { docs: Asset[] }
        setAssets({ ids, byID: Object.fromEntries(docs.map(asset => [asset.id, asset])) })
      } catch {
        if (!controller.signal.aborted) setAssets({ ids, byID: {} })
      }
    }
    void loadAssets()
    return () => controller.abort()
  }, [ids])

  return <section className={styles.panel} aria-label="Homepage card layout">
    <div className={styles.panelHeader}>
      <div>
        <h3>Homepage card layout</h3>
        <p>{shown === 0 ? 'The collage and reel are hidden.' : `${shown} of ${cards.length} cards shown in the collage and reel.`}
          {!custom.length && ' Using the four original cards.'}</p>
      </div>
      <HomepagePreview />
    </div>
    {requested !== undefined && requested > available && <p className={styles.note} role="status">
      Enable more cards or lower the count to {available} or fewer before reviewing the saved homepage.
    </p>}
    <ol className={styles.cards}>
      {cards.map((card, index) => {
        const photo = photos.find(item => item.key === card.photo)
        const asset = card.asset && assets?.ids === ids ? assets.byID[card.asset] : undefined
        const src = card.asset ? (asset?.filename ? '/api/media/file/' + encodeURIComponent(asset.filename) : '') : photo ? '/cinematic/' + photo.local : ''
        const position = asset ? `${(asset.focalX ?? .5) * 100}% ${(asset.focalY ?? .5) * 100}%` : photo?.pos
        const active = visible.has(card)
        return <li className={styles.card} key={index} data-shown={active}>
          <div className={styles.cardPhoto}>{src ? <img src={src} alt={asset?.alt || photo?.alt || ''} style={{ objectPosition: position }} />
            : card.asset ? (assets?.ids === ids ? 'Photo unavailable' : 'Loading photo…') : 'Choose a photograph'}</div>
          <div className={styles.cardInfo}>
            <strong>{index + 1}. {card.title?.trim() || 'Untitled card'}</strong>
            <small className={active ? styles.shown : undefined}>{active ? 'Shown' : card.enabled === false ? 'Turned off' : 'Hidden by card count'}</small>
            {asset && asset.status !== 'approved' && <small className={styles.review}>Needs an approved photo</small>}
            <details className={styles.cardDetails}>
              <summary>Pop-up text</summary>
              <p>{card.description?.trim() || 'Add a pop-up description.'}</p>
            </details>
          </div>
        </li>
      })}
    </ol>
    <p className={styles.note}>{modified ? 'Unsaved changes are shown here. Save to review the real homepage preview.' : 'Cards appear in this order. Open the homepage preview to check their crops during scrolling.'}</p>
  </section>
}

export function CardCountField({path,readOnly}: ComponentProps<typeof NumberField>) {
  const id = useId()
  const field = useField<number | null>({ path })
  const available = useFormFields(([fields]) => {
    const total = fields[cardsPath]?.rows?.length ?? Number(fields[cardsPath]?.value ?? 0)
    if (!total) return originalCards.length
    return Array.from({length:total},(_,i) => fields[`${cardsPath}.${i}.enabled`]?.value).filter(enabled => enabled !== false).length
  })
  return <div className={fields.selectField}>
    <label htmlFor={id}>Number of cards to show</label>
    <select className={fields.quietButton} id={id} value={field.value ?? ''} aria-describedby={id + '-help'}
      disabled={readOnly || field.disabled} aria-invalid={field.showError}
      onChange={event => field.setValue(event.target.value === '' ? null : Number(event.target.value))}>
      <option value="">Show all available cards</option>
      <option value="0">Hide collage and reel</option>
      {Array.from({ length:maxGalleryCards }, (_,i) => <option key={i + 1} value={i + 1} disabled={i >= available}>Show {i + 1} {i === 0 ? 'card' : 'cards'}</option>)}
    </select>
    <p id={id + '-help'}>Cards appear in order from the top of the list. The preview above shows which ones are visible.</p>
    {field.showError && <p role="alert">{field.errorMessage}</p>}
  </div>
}

export function PhotoCardRowLabel() {
  const { data, rowNumber } = useRowLabel<Card>()
  return <span className={styles.rowLabel}>{(rowNumber ?? 0) + 1}. {data?.title?.trim() || 'Untitled photo card'}</span>
}

export function PageSectionRowLabel() {
  const { data, rowNumber } = useRowLabel<{ title?: string; visible?: boolean }>()
  return <span className={styles.rowLabel}>{(rowNumber ?? 0) + 1}. {data?.title?.trim() || 'Untitled section'}{data?.visible === false && ' (hidden)'}</span>
}
