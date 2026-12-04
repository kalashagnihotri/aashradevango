'use client'

import Image from 'next/image'
import { Maximize2, X } from 'lucide-react'
import { useContext, useEffect, useRef, useState } from 'react'
import { MotionPermission } from '../journey/motion-permission'
import { Action } from '../Elements'
import { MotionStage } from './MotionStage'

const root = '/assets/aashrayalaya'
const plates = [
  { name: 'Tea and conversation', path: 'life/tea-and-conversation-590.webp', width: 590, height: 393, className: 'atlas-left-plate', alt: 'Older people sit together over tea.' },
  { name: 'A moment in the sun', path: 'alternatives/hero-alternative-02-1122.webp', width: 1122, height: 1402, className: 'atlas-primary', alt: 'An older woman sits near a sunny doorway.' },
  { name: 'Time in the garden', path: 'life/friends-in-the-garden-404.webp', width: 404, height: 269, className: 'atlas-right-plate', alt: 'Older people share a conversation outside.' },
] as const

export function Gallery() {
  const motion = useContext(MotionPermission)
  const panel = useRef<HTMLDialogElement>(null)
  const display = useRef<HTMLImageElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const version = useRef(0)
  const activeTween = useRef<gsap.core.Tween | null>(null)
  const flip = useRef<typeof import('./photo-flip') | null>(null)
  const returning = useRef(false)
  const [current, setCurrent] = useState<number | null>(null)
  const [slide, setSlide] = useState(0)
  const selected = current === null ? null : plates[current]

  useEffect(() => {
    const dialog = panel.current
    const photo = display.current
    if (current === null || !dialog || !photo) return
    const attempt = ++version.current
    dialog.showModal()
    const source = trigger.current?.querySelector('img')
    if (motion && source && matchMedia('(min-width: 850px)').matches) {
      void import('./photo-flip').then(transition => {
        if (attempt !== version.current || !dialog.open) return
        flip.current = transition
        activeTween.current = transition.photoFlip(photo, source)
      }).catch(() => {})
    }
    return () => {
      ++version.current
      returning.current = false
      activeTween.current?.revert()
      activeTween.current = null
      if (dialog.open) dialog.close()
    }
  }, [current, motion])

  function dismiss(animated = true) {
    if (returning.current) return
    const close = () => {
      panel.current?.close()
      setCurrent(null)
      trigger.current?.focus({ preventScroll: true })
    }
    const photo = display.current
    const source = trigger.current?.querySelector('img')
    if (!animated || !motion || !photo || !source || !flip.current || !matchMedia('(min-width: 850px)').matches) {
      close()
      return
    }
    returning.current = true
    activeTween.current?.kill()
    activeTween.current = flip.current.returnPhoto(photo, source, close)
  }

  function goTo(index: number) {
    const target = strip.current?.children[index] as HTMLElement | undefined
    if (!target || !strip.current) return
    strip.current.scrollTo({ left: target.offsetLeft, behavior: motion ? 'smooth' : 'instant' })
  }

  return <>
    <MotionStage scene="collage" id="life">
      <div className="atlas-stage atlas-collage-stage">
        <div className="atlas-collage-heading">
          <div>
            <p className="atlas-eyebrow">Daily life</p>
            <h2 id="life-heading">Life, in good company.</h2>
          </div>
          <Action href="/life">Explore daily life</Action>
        </div>
        <div className="atlas-field" ref={strip} role="group" aria-label="Concept photographs of daily life" tabIndex={0} onScroll={event => {
          const { currentTarget: field } = event
          const closest = Array.from(field.querySelectorAll<HTMLElement>('.atlas-card'))
            .reduce((nearest, card, index, cards) =>
              Math.abs(card.offsetLeft - field.scrollLeft) < Math.abs(cards[nearest].offsetLeft - field.scrollLeft) ? index : nearest, 0)
          setSlide(closest)
        }}>
          {plates.map((plate, index) => <figure className={`atlas-card ${plate.className}`} key={plate.path}>
            <button type="button" aria-label={`Enlarge image: ${plate.name}`} aria-haspopup="dialog" onClick={event => {
              trigger.current = event.currentTarget
              setCurrent(index)
            }}>
              <Image src={`${root}/${plate.path}`} alt={plate.alt} width={plate.width} height={plate.height}
                sizes={index === 1 ? '(max-width: 850px) 85vw, 890px' : '340px'} />
              <span className="atlas-enlarge" aria-hidden="true"><Maximize2 size={17} /></span>
            </button>
            <figcaption className="atlas-card-caption">{plate.name} <span>· Concept illustration</span></figcaption>
          </figure>)}
          <span className="atlas-field-rule" aria-hidden="true" />
        </div>
        <div className="atlas-gallery-controls">
          <button type="button" disabled={slide === 0} onClick={() => goTo(slide - 1)}>Previous image</button>
          <button type="button" disabled={slide === plates.length - 1} onClick={() => goTo(slide + 1)}>Next image</button>
        </div>
      </div>
    </MotionStage>
    <dialog ref={panel} className="atlas-lightbox" aria-labelledby="atlas-lightbox-caption"
      onCancel={event => { event.preventDefault(); dismiss(false) }}
      onClick={event => { if (event.target === event.currentTarget) dismiss() }}>
      {selected && <figure>
        <button type="button" className="atlas-lightbox-close" onClick={() => dismiss()} autoFocus aria-label="Close image"><X size={23} /></button>
        <Image ref={display} src={`${root}/${selected.path}`} alt={selected.alt} width={selected.width} height={selected.height}
          sizes="85vw" style={{maxWidth: selected.width}} />
        <figcaption id="atlas-lightbox-caption">{selected.name} · Concept illustration</figcaption>
      </figure>}
    </dialog>
  </>
}
