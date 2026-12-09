import { randomUUID } from 'node:crypto'
import path from 'node:path'
import sharp from 'sharp'
import { APIError, type CollectionConfig } from 'payload'
import { canEdit, canRelease, deny, hasRole } from './access'
import { isHostedTestEditor } from './hosted-test-studio'
import { hasFileCrop, imageFormats, mediaUploadLimit, storedImageEdgeLimit } from './media-framing'
import { mediaUsageEndpoint } from './media-usage'
import { logChange } from './schema'
import { latestRelease } from './store'
import { referencedFiles } from './validate'
import type { SiteData } from './types'

export const Media: CollectionConfig = {
  slug: 'media', labels: { singular: 'Media asset', plural: 'Media library' },
  admin: { group: 'Website', useAsTitle: 'alt', defaultColumns: ['filename','alt','width','height','filesize','status','provenance'],
    listSearchableFields: ['alt', 'filename', 'caption'],
    description: 'Upload and frame photographs for the website. A publisher approves media before it can go live.' },
  endpoints: [mediaUsageEndpoint],
  access: {
    create: canEdit, update: args => !isHostedTestEditor(args.req.user) && canEdit(args), delete: deny,
    read: async ({req, data, isReadingStaticFile}) => {
      if (hasRole(req.user,'editor','publisher','admin')) return true
      if (!isReadingStaticFile || typeof data?.filename !== 'string') return false
      const release = await latestRelease(req.payload,req)
      if (!release || !referencedFiles(release.snapshot as unknown as SiteData).has(data.filename)) return false
      return { status: { equals: 'approved' } }
    },
  },
  upload: {
    staticDir: path.resolve(process.env.CMS_MEDIA_DIR || '.local/media'),
    mimeTypes: [...imageFormats, 'video/mp4'], pasteURL:false, hideRemoveFile:true, focalPoint:false, displayPreview:true,
    modifyResponseHeaders: ({headers}) => {
      headers.set('Cache-Control','private, no-store, max-age=0')
      headers.set('X-Content-Type-Options','nosniff')
      return headers
    },
  },
  hooks: {
    beforeOperation:[async ({req,operation}) => {
      if (operation !== 'create' && operation !== 'update') return
      if (operation === 'update' && (req.file || hasFileCrop(req.query?.uploadEdits))) {
        throw new APIError('Upload a new asset to replace these saved image pixels.',400)
      }
      if (operation !== 'create') return
      if (!req.file?.data || req.file.size > mediaUploadLimit) throw new APIError('Upload a JPEG, PNG, WebP or MP4 under 8 MB.',400)
      if (req.file.mimetype === 'video/mp4') {
        const bytes = req.file.data
        if (bytes.length < 32 || bytes.toString('ascii',4,8) !== 'ftyp' || !['isom','iso2','mp41','mp42','avc1','M4V '].includes(bytes.toString('ascii',8,12))) {
          throw new APIError('Upload a supported MP4 file.',400)
        }
        req.file = {...req.file,name:randomUUID() + '.mp4'}
        return
      }
      let data: Buffer
      try {
        const input = sharp(req.file.data,{limitInputPixels:25000000,animated:false,failOn:'error'})
        const {format} = await input.metadata()
        if (!format || !['jpeg','png','webp'].includes(format)) throw new Error('format')
        data = await input.rotate().resize({width:storedImageEdgeLimit,height:storedImageEdgeLimit,fit:'inside',withoutEnlargement:true}).webp({quality:86}).toBuffer()
      } catch {
        throw new APIError('The image could not be decoded within the image limits.',400)
      }
      req.file = { ...req.file, data, size:data.length, name:randomUUID() + '.webp', mimetype:'image/webp' }
      return
    }],
    beforeChange:[({data,originalDoc,req,operation}) => {
      if (originalDoc?.status === 'withdrawn') throw new APIError('A withdrawn asset is permanently retired.',409)
      const status = data.status ?? originalDoc?.status ?? 'pending'
      if (!canRelease(req.user)) {
        if (status !== 'pending' && status !== originalDoc?.status) throw new APIError('A publisher must review image rights.',403)
        return { ...data, status:'pending' }
      }
      if (status === 'approved' && (data.mimeType ?? originalDoc?.mimeType) === 'video/mp4' && !(data.transcript ?? originalDoc?.transcript)?.trim()) throw new APIError('Add a descriptive transcript before approving a video.',400)
      if (status === 'approved' && !(data.rights ?? originalDoc?.rights)?.trim()) throw new APIError('Record the rights review before approval.',400)
      if (operation === 'create' && status === 'withdrawn') throw new APIError('A new image must first enter the library.',400)
      return data
    }],
    afterChange:[async ({req,doc}) => { await logChange(req,'media-' + doc.status,'media/' + doc.id) }],
  },
  fields:[
    {name:'cinematicPreview',type:'ui',admin:{components:{Field:'/cms/CinematicMediaPreview#CinematicMediaPreview'}}},
    {type:'collapsible',label:'Precise focal point coordinates',admin:{initCollapsed:true},fields:[
      {name:'focalX',label:'Horizontal focal point',type:'number',min:0,max:1,defaultValue:0.5,
        admin:{description:'0 is left, 0.5 is center, and 1 is right.'}},
      {name:'focalY',label:'Vertical focal point',type:'number',min:0,max:1,defaultValue:0.5,
        admin:{description:'0 is top, 0.5 is center, and 1 is bottom.'}},
    ]},
    {name:'alt',type:'text',required:true,maxLength:240,label:'Image description',
      admin:{description:'Describe the visible subject for people who use screen readers.'}},
    {name:'transcript',type:'textarea',maxLength:8000,label:'Descriptive transcript for video'},
    {name:'caption',type:'text',maxLength:400,admin:{description:'Optional text shown with this media when a page or card uses it.'}},
    {name:'provenance',type:'select',required:true,options:['illustration','photograph','identity'],defaultValue:'illustration'},
    {name:'rights',type:'textarea',maxLength:1500,label:'Private permission or licence review',access:{read:({req})=>!isHostedTestEditor(req.user)}},
    {name:'status',type:'select',required:true,defaultValue:'pending',options:['pending','approved','withdrawn']},
  ],
}
