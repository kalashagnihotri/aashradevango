import { gsap, ScrollTrigger } from './gsap'

export function animateChapter(chapter: HTMLElement, intensity: string) {
  const preset = chapter.dataset.editorialMotion
  const target = preset === 'headlineAccent'
    ? chapter.querySelector('[data-motion-heading]')
    : chapter.querySelector('[data-motion-art]')
  if (!target) return () => {}

  const distance = intensity === 'low' ? 8 : 14
  const duration = (Number(chapter.dataset.motionDuration) || 650) / 1000
  const context = gsap.context(() => {},chapter)
  context.add(() => {
    if (preset === 'depth') {
      gsap.fromTo(target,{y:distance},{y:-distance,ease:'none',scrollTrigger:{
        trigger:chapter,start:'top bottom',end:'bottom top',scrub:true,
      }})
      return
    }

    ScrollTrigger.create({
      trigger:target,start:'top 88%',once:true,
      onEnter:()=> {
        context.add(() => {
          const from = preset === 'headlineAccent'
            ? {y:distance/2}
            : {y:distance,clipPath:'inset(3% 0% 0% 0%)'}
          gsap.from(target,{...from,duration,ease:'power2.out',clearProps:'transform,clipPath'})
        })
      },
    })
  })
  return () => context.revert()
}
