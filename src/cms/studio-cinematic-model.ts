import { z } from 'zod'
import site from '../../cinematic-homepage/config/site.json'
import photos from '../../cinematic-homepage/config/photos.json'
import { maxGalleryCards } from '../../cinematic-homepage/scripts/gallery.mjs'

export const chapterKeys = ['home','mission','memories','reel','home-life','values','roots','participate'] as const
export const photoKeys = ['hills','portrait','hands','room','village'] as const
export const actionKeys = ['purpose','volunteering','admissions','visits','support'] as const
export const cinematicDefaults = site.homepage
export const bundledStudioPhotos = photos.map(photo => ({ ...photo, src:'/cinematic/' + photo.local }))

const text = (limit: number) => z.string().trim().min(1, 'Enter some text or use the original value.').max(limit)
const mediaID = z.number().int().positive().max(2147483647)
const cardID = z.string().regex(/^[a-zA-Z0-9_-]{1,100}$/)
const fraction = z.number().min(0).max(1)
const crop = z.object({ x:fraction, y:fraction }).strict()
export const framingSchema = z.object({
  focus:crop.optional(),
  devices:z.object({phone:crop.optional(),tablet:crop.optional()}).strict().optional(),
}).strict()
export const placementSchema = z.object({
  x:z.number().min(-.1).max(.1).optional(),
  y:z.number().min(-.1).max(.1).optional(),
  rotation:z.number().min(-10).max(10).optional(),
}).strict()
const cardSettings = framingSchema.extend({ placement:placementSchema.optional() })
export const photoTextLimits = { alt: 240, caption: 240 } as const
const photo = framingSchema.extend({
  asset:mediaID.optional(),
  bundled:z.enum(photoKeys).optional(),
  alt:z.string().trim().max(photoTextLimits.alt).transform(value => value || undefined).optional(),
  caption:z.string().trim().max(photoTextLimits.caption).transform(value => value || undefined).optional(),
})

export function chapterScrollLimits(key:StudioChapterKey) {
  // The fixed stage ends one screen before the end of the track.
  return { min:key === 'participate' ? 1.25 : .5, max:5 }
}
export function chapterScrollScreens(key:StudioChapterKey, value:number) {
  return Math.max(chapterScrollLimits(key).min, value)
}
const headlineScale = z.number().min(.85).max(1.1)
const chapter = z.object({
  name:text(80).optional(),eyebrow:z.string().trim().max(140).optional(),
  heading:z.array(text(220)).min(1).max(3).optional(),body:text(2000).optional(),
  scrollScreens:z.number().min(.5).max(5).optional(),
  headingScale:z.object({base:headlineScale.optional(),phone:headlineScale.optional(),tablet:headlineScale.optional()}).strict().optional(),
}).strict()
const action = z.object({label:text(80).optional(),href:text(280).optional(),hidden:z.boolean().optional()}).strict()
export const motionSchema = z.object({
  collageSpread:z.number().min(.75).max(1.3).optional(),
  collageRotation:z.number().min(0).max(1.5).optional(),
  reelScrollLength:z.number().min(.6).max(2).optional(),
  reelDirection:z.enum(['forward','reverse']).optional(),
  reelHandoff:z.enum(['zoom','cut']).optional(),
  defaultReelCardId:cardID.optional(),
  mobileMotion:z.enum(['inherit','static']).optional(),
  phoneCards:z.number().int().min(1).max(maxGalleryCards).optional(),
  tabletCards:z.number().int().min(1).max(maxGalleryCards).optional(),
}).strict()
export const studioSchema = z.object({
  version:z.literal(1),
  chapters:z.partialRecord(z.enum(chapterKeys),chapter).optional(),
  photos:z.partialRecord(z.enum(photoKeys),photo).optional(),
  actions:z.partialRecord(z.enum(actionKeys),action).optional(),
  footer:z.object({heading:text(160).optional(),note:text(2000).optional(),featureNote:text(300).optional()}).strict().optional(),
  motion:motionSchema.optional(),
  cardSettings:z.record(cardID,cardSettings).refine(value => Object.keys(value).length <= maxGalleryCards).optional(),
}).strict().superRefine((state, ctx) => {
  if (state.chapters?.values?.heading && state.chapters.values.heading.length !== 3) {
    ctx.addIssue({code:'custom',path:['chapters','values','heading'],message:'Use three separate lines for the values chapter.'})
  }
})

export const studioGallerySchema = z.object({
  count:z.number().int().min(0).max(maxGalleryCards).nullish(),
  cards:z.array(z.object({
    id:cardID,title:text(100),description:text(1200),
    photo:z.enum(photoKeys).nullish(),asset:mediaID.nullish(),enabled:z.boolean().optional(),
  }).strict().refine(row => row.asset || row.photo, {message:'Choose a photo.'})).max(maxGalleryCards),
}).strict().superRefine(({cards,count},ctx) => {
  if (new Set(cards.map(card => card.id)).size !== cards.length) ctx.addIssue({code:'custom',path:['cards'],message:'Each card needs a unique ID.'})
  const available = cards.length ? cards.filter(card => card.enabled !== false).length : bundledStudioPhotos.length - 1
  if (count != null && count > available) ctx.addIssue({code:'custom',path:['count'],message:'Choose a count within the available cards.'})
})
export const studioDraftSchema = z.object({studio:studioSchema,gallery:studioGallerySchema}).strict()
export type CinematicStudio = z.infer<typeof studioSchema>
export type StudioDraft = z.infer<typeof studioDraftSchema>
export type StudioCard = StudioDraft['gallery']['cards'][number]
export type StudioChapterKey = typeof chapterKeys[number]
export type StudioPhotoKey = typeof photoKeys[number]
export type StudioAsset = { id:number; alt:string; filename:string; status:string; width?:number; height?:number; focalX?:number; focalY?:number }
export type StudioFraming = z.infer<typeof framingSchema>
export type StudioCamera = Omit<z.infer<typeof photo>,'asset'> & { image?:string }
export type RenderedCinematicStudio = Omit<CinematicStudio,'photos'> & { photos?:Partial<Record<StudioPhotoKey,StudioCamera>> }

export function studioValidationMessage(issues: readonly z.ZodIssue[]) {
  const issue = issues[0]
  if (!issue) return 'Check the homepage draft.'
  const location = issue.path.filter(key => typeof key === 'string' && key !== 'studio').join(' › ')
  return location ? `${location} — ${issue.message}` : issue.message
}

export function originalStudioCards(): StudioCard[] {
  return bundledStudioPhotos.slice(1).map(({ key,title,description }) => ({id:key,title,description,photo:key as StudioPhotoKey}))
}
