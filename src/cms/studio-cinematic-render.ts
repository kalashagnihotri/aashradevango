import { readFile } from 'node:fs/promises'
import { visibleGalleryCards } from './cinematic-gallery'
import { join } from 'node:path'
import { applyGallery, escapeHTML, galleryJSON } from '../../cinematic-homepage/scripts/gallery.mjs'
import { siteMapSections, type SiteMapPage } from '@/content/site-map'
import { bundledStudioPhotos, chapterKeys, chapterScrollScreens, cinematicDefaults, type StudioFraming, type StudioPhotoKey } from './studio-cinematic-model'
import type { SiteData } from './types'
import { isPublicPage, sitePagePath } from './page-visibility'
import { ContentError } from './validate'

const bundled = bundledStudioPhotos.map(photo => ({
  ...photo,id:photo.key,caption:photo.illustrative ? 'Illustrative photograph' : undefined,
}))
type CinematicPage = Pick<SiteData,'theme'|'cinematicGallery'|'cinematicStudio'> & {pages:SiteMapPage[]}

function position(point:{x:number;y:number}) { return `${point.x * 100}% ${point.y * 100}%` }
function framing(settings:StudioFraming | undefined) {
  const focus = settings?.focus ? position(settings.focus) : undefined
  const devices = settings?.devices
  const phone = devices?.phone ? position(devices.phone) : undefined
  const tablet = devices?.tablet ? position(devices.tablet) : undefined
  return {
    ...(focus ? {pos:focus,origin:focus} : {}),
    ...(phone || tablet ? {devicePositions:{
      ...(phone ? {phone:{pos:phone,origin:phone}} : {}),
      ...(tablet ? {tablet:{pos:tablet,origin:tablet}} : {}),
    }} : {}),
  }
}

export function renderCinematicPage(template:string,site:CinematicPage,studioPreview=false) {
  const studio = site.cinematicStudio
  let document = template
  if (site.theme.motion === 'off' || site.theme.motion === 'low') {
    document = document.replace('data-motion="standard"',`data-motion="${site.theme.motion}"`)
  }
  const publishedPaths = new Set(site.pages.filter(isPublicPage).map(page => page.path))
  document = document.replace(/<a([^>]*\bdata-action="([^"]+)"[^>]*)>([\s\S]*?)<\/a>/g, (original,attrs:string,key:string,oldLabel:string) => {
    const action = studio?.actions?.[key as keyof NonNullable<typeof studio.actions>]
    if (action?.hidden) return ''
    const defaultHref = attrs.match(/href="([^"]+)"/)?.[1]
    const href = action?.href ?? defaultHref
    const target = sitePagePath(href)
    if (target && !publishedPaths.has(target)) return ''
    if (!href && !action?.label) return original
    const attributes = action?.href ? attrs.replace(/href="[^"]*"/,`href="${escapeHTML(action.href)}"`) : attrs
    const label = action?.label ? escapeHTML(action.label) + ' ' + (oldLabel.match(/<span[^>]*>[\s\S]*?<\/span>/)?.[0] ?? '') : oldLabel
    return '<a' + attributes + '>' + label + '</a>'
  })

  document = document.replace(/<a data-site-link href="([^"]+)">[^<]*<\/a>/g,(link,href:string) =>
    publishedPaths.has(href) ? link : '')
  const directory = siteMapSections(site.pages).filter(section => section.kind === 'links').flatMap(section => {
    const items = section.items?.filter(item => item.href && item.href !== '/')
    if (!items?.length) return []
    const links = items.map(item => `<li><a href="${escapeHTML(item.href)}">${escapeHTML(item.title)}</a></li>`).join('')
    return [`<div class="explore-group"><p>${escapeHTML(section.title)}</p><ul role="list">${links}</ul></div>`]
  })
  document = document.replace(/<!--site-directory:start-->[\s\S]*?<!--site-directory:end-->/, () =>
    directory.length ? `<div class="explore-groups">${directory.join('')}</div>` : '')

  const injections:string[] = []
  const addJSON = (id:string,data:unknown) => injections.push(`<script id="${id}" type="application/json">${galleryJSON(data)}</script>`)
  const camera = bundled.map(slot => {
    const override = studio?.photos?.[slot.key as StudioPhotoKey]
    if (!override) return slot
    const selected = bundled.find(photo => photo.key === override.bundled) ?? slot
    return {
      ...selected,id:slot.id,key:slot.key,...framing(override),
      src:override.image ?? selected.src,
      alt:override.alt ?? selected.alt,
      caption:override.image ? override.caption : [selected.caption, override.caption].filter(Boolean).join(' ') || undefined,
    }
  })
  if (studio?.photos) {
    const replacements = new Map(bundled.map((photo,index) => [photo.src, camera[index].src]))
    const originalSource = new RegExp(bundled.map(photo => photo.src.replace('.', '\\.')).join('|'), 'g')
    document = document.replace(originalSource, src => escapeHTML(replacements.get(src) ?? src))
    document = document.replace('alt="Illustrative photograph of a caring gesture"', () =>
      'alt="' + escapeHTML(camera[2].alt) + '"')
    addJSON('cinematic-camera',camera)
  }
  const gallery = site.cinematicGallery
  if (gallery || studio?.cardSettings || studio?.photos) {
    const cards = gallery?.cards.length ? visibleGalleryCards(gallery.cards, gallery.count).map(card => {
      const extra = studio?.cardSettings?.[card.id ?? '']
      const placement = { ...framing(extra),placement:extra?.placement }
      if (card.image) {
        const pos = position({x:card.focalX ?? .5,y:card.focalY ?? .5})
        return {id:card.id,title:card.title,description:card.description,src:card.image,alt:card.imageAlt,
          caption:card.imageCaption,pos,origin:pos,...placement}
      }
      const photo = bundled.find(item => item.key === card.photo)
      if (!photo) throw new ContentError('Choose a listed card photograph.')
      return {...photo,id:card.id ?? photo.id,title:card.title,description:card.description,...placement}
    }) : camera.slice(1, gallery?.count == null ? undefined : 1 + gallery.count).map(photo => ({...photo,...framing(studio?.cardSettings?.[photo.id]),placement:studio?.cardSettings?.[photo.id]?.placement}))
    document = applyGallery(document,cards)
  }

  if (studio?.chapters || studio?.footer) {
    document = document.replace(/(<(h[12]|p)[^>]*\bdata-studio-field="([^"]+)"[^>]*>)[\s\S]*?(<\/\2>)/g,
      (original,opening:string,_tag:string,key:string,closing:string) => {
        const [scope,field] = key.split('.')
        const chapter = studio.chapters?.[scope as typeof chapterKeys[number]]
        const value = scope === 'footer' ? studio.footer?.[field as keyof NonNullable<typeof studio.footer>]
          : chapter?.[field as keyof NonNullable<typeof chapter>]
        if (value === undefined) return original
        const html = Array.isArray(value) ? (scope === 'values'
          ? value.map(line => '<span class="value-line">' + escapeHTML(line) + '</span>').join('')
          : value.map(escapeHTML).join('<br>')) : escapeHTML(value)
        return opening + html + closing
      })
    const typeRules:[string[],string[],string[]] = [[],[],[]]
    for (const key of chapterKeys) {
      const length = studio.chapters?.[key]?.scrollScreens
      if (length) document = document.replace(new RegExp(`(id="anchor-${key}" style="--span:)[\\d.]+`),(_,prefix:string) => prefix + chapterScrollScreens(key,length))
      const scales = studio.chapters?.[key]?.headingScale
      if (scales) {
        for (const [index,value] of [scales.base,scales.tablet,scales.phone].entries()) {
          if (typeof value === 'number' && value >= .85 && value <= 1.1) typeRules[index].push(`#${key}{--studio-heading-scale:${value}}`)
        }
      }
    }
    const headingStyles = typeRules[0].join('') +
      (typeRules[1].length ? `@media (min-width:601px) and (max-width:1024px){${typeRules[1].join('')}}` : '') +
      (typeRules[2].length ? `@media (max-width:600px){${typeRules[2].join('')}}` : '')
    if (headingStyles) document = document.replace('</head>', () => '<style>' + headingStyles + '</style></head>')
    addJSON('cinematic-names',cinematicDefaults.chapters.map(({id,name}) => studio.chapters?.[id as typeof chapterKeys[number]]?.name ?? name))
  }
  if (studio?.motion) addJSON('cinematic-motion',studio.motion)
  if (studioPreview) document = document.replace('<html lang="en"','<html lang="en" data-studio-preview="true"')
  if (injections.length) document = document.replace('<script src="/cinematic/motion.js"',() => injections.join('\n') + '\n<script src="/cinematic/motion.js"')
  return document
}

// Keep the bundled template path visible to Next.js output file tracing.
export const readCinematicTemplate = () => readFile(join(process.cwd(),'public/cinematic/index.html'),'utf8')
