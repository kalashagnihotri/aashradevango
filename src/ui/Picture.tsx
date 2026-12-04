import type { ImageCrop } from '@/cms/types'
import { illustrationByUrl, illustrationsById } from '@/content/assets'
const legacy: Record<string,string> = {
  belonging: 'Two women of different generations sharing tea in the foothills.',
  companionship: 'Hands arranging marigolds together in a woven basket.',
  hills: 'Sunlight across layered Himalayan foothills.',
}
const variants = (asset: NonNullable<ReturnType<typeof illustrationByUrl.get>>) =>
  asset.variants.flatMap(v => v.url.endsWith('.webp') && 'width' in v ? [v.url + ' ' + v.width + 'w'] : []).join(', ') || undefined

export function Picture({src,alt,caption,hero=false,opening=false,x,y,crop}:{
  src:string, alt?:string, caption?:string, hero?:boolean, opening?:boolean, x?:number, y?:number, crop?:ImageCrop
}) {
  const name = src.split('/').pop()?.split('.')[0] ?? ''
  const concept = illustrationByUrl.get(src)
  const intrinsicWidth = concept?.default.width
  const wide = opening && concept?.id === 'H01' ? illustrationsById.get('H01-W') : undefined
  const previous = Object.hasOwn(legacy,name) && src.startsWith('/images/')
  const srcSet = concept ? variants(concept) : previous ? [480,800,1200].map(w=>'/images/'+name+'-'+w+'.webp '+w+'w').join(', ') : undefined
  const mobile = opening && concept?.id === 'H01' ? '/assets/aashrayalaya/homepage/hero-portrait-704.webp 704w' : undefined
  const sizes = '(max-width: 760px) calc(100vw - 40px), min(47vw, 740px)'
  const focal = (value: number | undefined, fallback: number | undefined) => (value ?? fallback ?? .5) * 100
  return <figure className={hero?'hero-figure':'editorial-figure'} style={intrinsicWidth && intrinsicWidth < 430 ? {maxInlineSize: intrinsicWidth} : undefined}>
    <div className="photo-frame" data-crop={crop}><picture>
      {wide && <source media="(min-width: 761px)" srcSet={variants(wide)} sizes={sizes} width={wide.default.width} height={wide.default.height}/>}
      {mobile && <source media="(max-width: 760px)" srcSet={concept?.variants[0].url + ' 480w, ' + mobile + ', ' + concept?.default.url + ' 1122w'} sizes={sizes}/>}
      <img src={src} srcSet={srcSet} sizes={sizes} alt={alt||concept?.alt||legacy[name]||''} style={{objectPosition:focal(x,concept?.focal_point?.x)+'% '+focal(y,concept?.focal_point?.y)+'%'}} width={concept?.default.width??1200} height={concept?.default.height??960} loading={hero?'eager':'lazy'} fetchPriority={opening?'high':undefined}/>
    </picture></div>
    {(caption||concept||previous)&&<figcaption>{concept||previous?'Concept illustration':''}{(concept||previous)&&caption?' · ':''}{caption}</figcaption>}
  </figure>
}
