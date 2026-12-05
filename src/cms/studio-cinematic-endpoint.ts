import { APIError, type Endpoint } from 'payload'
import { z } from 'zod'
import { hasRole } from './access'
import { readStudioDraft, StudioInputError } from './studio-cinematic-data'
import { getStudioState, studioBody, studioHeaders, studioRenderData } from './studio-cinematic-req'
import { ContentError } from './validate'

const saveSchema = z.object({revision:z.number().int().nonnegative(), draft:z.unknown()}).strict()

export const studioCinematicEndpoints:Endpoint[] = [
  { path:'/studio-homepage',method:'get',handler:async req => {
    if (!req.user || !hasRole(req.user,'admin','publisher','editor')) throw new APIError('Editor access is required.',403)
    return Response.json(await getStudioState(req),{headers:studioHeaders})
  }},
  { path:'/studio-homepage',method:'post',handler:async req => {
    if (!req.user || !hasRole(req.user,'admin','publisher','editor')) throw new APIError('Editor access is required.',403)
    const parsed = saveSchema.safeParse(await studioBody(req))
    if (!parsed.success) throw new APIError('Provide the saved draft revision and your changes.',400)
    const {revision} = parsed.data
    try {
      const draft = readStudioDraft(parsed.data.draft)
      await studioRenderData(req,draft)
      const result = await req.payload.updateGlobal({
        slug:'website',req,user:req.user,depth:0,overrideAccess:false,
        data:{revision,cinematicStudio:draft.studio,cinematicGallery:draft.gallery},
      })
      return Response.json({revision:result.revision,draft},{headers:studioHeaders})
    } catch (error) {
      if (error instanceof StudioInputError || error instanceof ContentError) throw new APIError(error.message,422)
      if (error instanceof APIError && error.status === 409) throw error
      const current = await req.payload.findGlobal({slug:'website',user:req.user,depth:0,overrideAccess:false,select:{revision:true}})
      if ((current.revision ?? 0) !== revision) throw new APIError('Another editor saved a newer draft. Review the latest revision before saving.',409)
      throw error
    }
  }},
]
