import { gsap, ScrollTrigger } from '@/motion/gsap'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(DrawSVGPlugin, SplitText)

function progressDriver(section: HTMLElement) {
  return {
    trigger: section,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    invalidateOnRefresh: true,
    onUpdate: (state: ScrollTrigger) => { section.dataset.progress = state.progress.toFixed(3) },
    onRefresh: (state: ScrollTrigger) => { section.dataset.progress = state.progress.toFixed(3) },
  }
}

function setup(section: HTMLElement, build: () => void) {
  const context = gsap.context(build, section)
  const refresh = requestAnimationFrame(() => ScrollTrigger.refresh())
  return () => {
    cancelAnimationFrame(refresh)
    context.revert()
    delete section.dataset.story
    delete section.dataset.progress
    ScrollTrigger.refresh()
  }
}

export function branchSequence(section: HTMLElement) {
  return setup(section, () => {
    const emphasis = section.querySelector('.atlas-branch-copy strong')
    const split = emphasis ? SplitText.create(emphasis, { type: 'words', aria: 'none' }) : undefined
    const sequence = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: progressDriver(section) })
      .fromTo('.atlas-stem', { drawSVG: 0 }, { drawSVG: '100%', duration: .4, ease: 'power1.out' }, 0)
      .from('.atlas-leaf', {
        x: (i: number) => [95, -65, -55, 73, -95, 81, -64][i],
        y: (i: number) => [-70, -80, 52, 46, 12, -44, 78][i],
        rotation: (i: number) => i % 2 ? 50 : -58,
        scale: .64, opacity: .76, duration: .28, stagger: .024, ease: 'power2.out',
      }, .04)
      .to('.atlas-rift-left', { xPercent: -58, rotation: -3, duration: .43, ease: 'power2.inOut' }, .47)
      .to('.atlas-rift-right', { xPercent: 58, rotation: 3, duration: .43, ease: 'power2.inOut' }, .47)
      .fromTo('.atlas-rift-view img', { yPercent: 10 }, { yPercent: 0, duration: .63 }, .30)
      .to('.atlas-sprig', { yPercent: -12, xPercent: 29, opacity: .15, duration: .4, ease: 'power1.in' }, .48)
      .fromTo('.atlas-rift-caption', { opacity: 0 }, { opacity: 1, duration: .2 }, .78)
      .to('.atlas-rift-view', { scale: 1.01, duration: .07 }, .93)
    if (split) sequence.fromTo(split.words, { color: '#fcf2db' }, { color: '#f5c978', stagger: .062, duration: .14 }, .19)
  })
}

export function collageSequence(section: HTMLElement) {
  const field = section.querySelector<HTMLElement>('.atlas-field')
  if (!field) return
  return setup(section, () => {
    const endScale = () => Math.min(1.91, (field.clientWidth * .72) / (field.querySelector<HTMLElement>('.atlas-primary')?.offsetWidth || 480))
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: progressDriver(section) })
      .from('.atlas-primary', { y: -40, xPercent: 7, rotation: -5, duration: .32, ease: 'power2.out' }, 0)
      .from('.atlas-left-plate', { xPercent: -32, yPercent: 25, rotation: -10, duration: .32, ease: 'power2.out' }, 0)
      .from('.atlas-right-plate', { xPercent: 30, yPercent: -21, rotation: 9, duration: .32, ease: 'power2.out' }, 0)
      .to('.atlas-left-plate', { xPercent: -66, yPercent: 10, rotation: -9, autoAlpha: 0, duration: .36 }, .37)
      .to('.atlas-right-plate', { xPercent: 62, yPercent: -12, rotation: 9, autoAlpha: 0, duration: .36 }, .37)
      .to('.atlas-primary', { scale: endScale, y: 4, duration: .4, ease: 'power1.inOut' }, .34)
      .to('.atlas-primary .atlas-card-caption', { opacity: 1, duration: .19 }, .75)
      .to('.atlas-field-rule', { scaleX: 1, duration: .22 }, .78)
  })
}
