import type { Payload, PayloadRequest, TypedUser } from 'payload'
import {
  chapterKeys, originalStudioCards, photoKeys, studioDraftSchema, studioSchema, studioValidationMessage,
  type CinematicStudio, type RenderedCinematicStudio, type StudioAsset, type StudioDraft,
} from './studio-cinematic-model'

const imageFile = /^[a-f\d-]{36}\.webp$/

export class StudioInputError extends Error {}

export function readStudioConfig(input: unknown): CinematicStudio {
  const parsed = studioSchema.safeParse(input ?? {version:1})
  if (!parsed.success) throw new StudioInputError(studioValidationMessage(parsed.error.issues))
  for (const action of Object.values(parsed.data.actions ?? {})) {
    if (!action?.href) continue
    if (action.href === '/' || action.href === '#contact' || chapterKeys.some(key => '#' + key === action.href)) continue
    if (/^\/(?!\/)[a-z0-9][a-z0-9/-]*$/.test(action.href) && !/^\/(?:api|admin|_next)(?:\/|$)/.test(action.href)) continue
    if (/^https:\/\//i.test(action.href)) {
      try {
        const url = new URL(action.href)
        if (url.hostname && !url.username && !url.password) continue
      } catch {}
    }
    throw new StudioInputError('Use a homepage chapter, a public page path or a secure HTTPS link.')
  }
  return parsed.data
}

export function readStudioDraft(input:unknown) {
  const parsed = studioDraftSchema.safeParse(input)
  if (!parsed.success) throw new StudioInputError(studioValidationMessage(parsed.error.issues))
  const studio = readStudioConfig(parsed.data.studio)
  const ids = new Set((parsed.data.gallery.cards.length ? parsed.data.gallery.cards : originalStudioCards()).map(card => card.id))
  if (Object.keys(studio.cardSettings ?? {}).some(id => !ids.has(id))) {
    throw new StudioInputError('Remove placement overrides for deleted cards.')
  }
  return { studio, gallery:parsed.data.gallery }
}

export async function lookupStudioAssets(payload:Payload,user:TypedUser,ids:readonly number[],req?:Partial<PayloadRequest>) {
  if (!ids.length) return new Map<number,StudioAsset & {caption?:string|null;provenance?:string}>()
  const result = await payload.find({
    collection:'media',depth:0,overrideAccess:false,user,req,limit:ids.length,
    where:{id:{in:[...new Set(ids)]}},
    select:{filename:true,alt:true,status:true,provenance:true,caption:true,width:true,height:true,focalX:true,focalY:true},
  })
  const assets = new Map<number,StudioAsset & {caption?:string|null;provenance?:string}>()
  for (const {id,alt,filename,status,provenance,caption,width,height,focalX,focalY} of result.docs) {
    if (typeof id !== 'number' || typeof filename !== 'string' || !imageFile.test(filename) || typeof alt !== 'string' || typeof status !== 'string') continue
    assets.set(id,{id,alt,filename,status,caption:typeof caption === 'string' ? caption : undefined,
      provenance:typeof provenance === 'string' ? provenance : undefined,
      width:typeof width === 'number' ? width : undefined,height:typeof height === 'number' ? height : undefined,
      focalX:typeof focalX === 'number' ? focalX : undefined,focalY:typeof focalY === 'number' ? focalY : undefined})
  }
  return assets
}

export async function resolveStudioConfig(payload:Payload,user:TypedUser,input:unknown,preview:boolean,req?:Partial<PayloadRequest>, knownAssets?:Awaited<ReturnType<typeof lookupStudioAssets>>):Promise<RenderedCinematicStudio | undefined> {
  if (input == null) return undefined
  const {photos,...studio} = readStudioConfig(input)
  if (!photos) return studio
  const ids = Object.values(photos).flatMap(photo => photo?.asset ? [photo.asset] : [])
  const assets = knownAssets ?? await lookupStudioAssets(payload,user,ids,req)
  const camera: NonNullable<RenderedCinematicStudio['photos']> = {}
  for (const slot of photoKeys) {
    const entry = photos[slot]
    if (!entry) continue
    const {asset,...selection} = entry
    if (!asset) {
      camera[slot] = selection
      continue
    }
    const media = assets.get(asset)
    if (!media || media.status === 'withdrawn' || (!preview && media.status !== 'approved')) {
      throw new StudioInputError(`Choose an available${preview ? '' : ', approved'} photo for the ${slot} scene.`)
    }
    const { bundled: _bundled, ...details } = selection
    const caption = details.caption ?? media.caption
    camera[slot] = { ...details,image:'/api/media/file/' + media.filename,alt:details.alt ?? media.alt,
      focus:details.focus ?? {x:media.focalX ?? .5,y:media.focalY ?? .5},
      caption:media.provenance === 'illustration' ? ['Concept illustration.',caption].filter(Boolean).join(' ') : caption ?? undefined }
  }
  return { ...studio,photos:camera }
}

export function studioAssetIDs(draft:StudioDraft) {
  return [
    ...Object.values(draft.studio.photos ?? {}).flatMap(photo => photo?.asset ? [photo.asset] : []),
    ...draft.gallery.cards.flatMap(card => card.asset && card.enabled !== false ? [card.asset] : []),
  ]
}

export function studioDraftFromSettings(input:unknown): StudioDraft {
  const settings = input as {cinematicStudio?:unknown;cinematicGallery?:{count?:number|null;cards?:unknown[]|null}|null}
  const raw = settings.cinematicGallery
  const cards = (raw?.cards ?? []).map(row => {
    const card = row as Omit<StudioDraft['gallery']['cards'][number],'asset'> & {asset?:number|{id:number}|null}
    const asset = typeof card.asset === 'object' && card.asset ? card.asset.id : card.asset
    return {id:card.id,title:card.title,description:card.description,photo:card.photo,asset,enabled:card.enabled ?? true}
  })
  return { studio:readStudioConfig(settings.cinematicStudio),gallery:{count:raw?.count,cards} }
}
