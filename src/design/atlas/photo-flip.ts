import { gsap } from '@/motion/gsap'
import { Flip } from 'gsap/Flip'

gsap.registerPlugin(Flip)

export function photoFlip(photo: HTMLImageElement, source: HTMLImageElement) {
  const state = Flip.getState(source)
  const initial = Flip.fit(photo, state, { scale: true, getVars: true })
  return gsap.from(photo, { ...initial, duration: .46, ease: 'power3.out' })
}

export function returnPhoto(photo: HTMLImageElement, source: HTMLImageElement, onComplete: () => void) {
  const target = Flip.fit(photo, source, { scale: true, getVars: true })
  return gsap.to(photo, { ...target, duration: .28, ease: 'power2.inOut', onComplete })
}
