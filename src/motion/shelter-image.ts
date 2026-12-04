import { gsap } from './gsap'

export function animateShelterImage(host: HTMLElement, chapter: HTMLElement, intensity: string) {
  const image = host.querySelector('img')
  if (!image) return () => {}

  const context = gsap.context(() => {
    gsap.fromTo(image, { scale: 1, yPercent: 1 }, {
      scale: intensity === 'low' ? 1.12 : 1.23,
      yPercent: -3,
      ease: 'none',
      scrollTrigger: { trigger: chapter, start: 'top 80%', end: 'bottom 30%', scrub: true },
    })
  }, host)
  return () => context.revert()
}
