import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function stageJourney(root: HTMLDivElement) {
  root.dataset.motion = 'on'
  const context = gsap.context(() => {
    const arrival = root.querySelector<HTMLElement>('.journey-arrival')
    if (!arrival) return

    const media = gsap.matchMedia()
    media.add({ compact: '(max-width: 740px)', wide: '(min-width: 741px)' }, ({ conditions }) => {
      const compact = conditions?.compact
      const windowStart = compact
        ? 'inset(35% 0% 0% 0% round 35% 0% 0% 0%)'
        : 'inset(11% 5% 7% 39% round 23% 1% 1% 1%)'
      const opening = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: arrival, start: 'top top', end: 'bottom bottom', scrub: true },
      })
      opening
        .fromTo('.journey-lens', { clipPath: windowStart }, { clipPath: 'inset(0% 0% 0% 0% round 0% 0% 0% 0%)', duration: .72 }, 0)
        .fromTo('.journey-lens img', { scale: compact ? 1.04 : 1, y: 0, yPercent: compact ? 16 : 0 }, { scale: compact ? 1.16 : 1.27, y: 0, yPercent: 0, xPercent: compact ? -2 : -4, duration: 1 }, 0)
        .to('.journey-lens-veil', { opacity: .96, duration: .47 }, .34)
        .to('.journey-opening-title', { yPercent: -43, opacity: 0, duration: .37 }, .10)
        .to('.journey-opening-location', { y: -22, opacity: 0, duration: .30 }, .1)
        .fromTo('.journey-opening-next', { y: 42, opacity: 0, clipPath: 'inset(79% -5% -10% -5%)' }, { y: 0, opacity: 1, clipPath: 'inset(-12% -5% -10% -5%)', duration: .34 }, .42)
        .to('.journey-opening-next', { y: -7, duration: .24 }, .76)

      const paths = root.querySelectorAll<SVGPathElement>('.journey-invitation-contours path')
      const lengths = Array.from(paths, path => path.getTotalLength())
      const lengthAt = (index: number) => lengths[index]
      gsap.fromTo(paths, { strokeDasharray: lengthAt, strokeDashoffset: lengthAt }, {
        strokeDashoffset: 0,
        duration: .88,
        stagger: .025,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.journey-invitation', start: 'top 73%', once: true },
      })
    })
    return () => media.revert()
  }, root)

  const prepare = requestAnimationFrame(() => ScrollTrigger.refresh())
  return () => {
    cancelAnimationFrame(prepare)
    context.revert()
    delete root.dataset.motion
    ScrollTrigger.refresh()
  }
}
