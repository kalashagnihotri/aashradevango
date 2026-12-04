import cinematicPhotos from '../../cinematic-homepage/config/photos.json'
import { maxGalleryCards } from '../../cinematic-homepage/scripts/gallery.mjs'
import { illustrations, logoOptions } from '@/content/assets'
import { APIError, type CollectionConfig, type Field, type GlobalConfig, type PayloadRequest } from 'payload'
import { adminOnly, canEdit, canReview, deny, guardStaffCreate, hasRole, roles } from './access'
import { bundledImages, defaultFooter, defaultNavigation, defaultTheme, densities, imageCrops, motionPresets, sectionKinds, sectionVariants } from './types'
import { safeLink, safePath, validateTheme } from './validate'

const text = (name: string, maxLength: number, required = false): Field => ({ name, type: 'text', maxLength, required })
const select = (name: string, values: readonly string[], defaultValue?: string): Field => ({
  name, type: 'select', options: [...values], defaultValue,
})
const urlField: Field = { name: 'href', type: 'text', validate: (value:unknown) => !value || safeLink(value) || 'Use a public site path or an HTTPS URL.' }
const mediaFields = (): Field[] => [
  { name: 'asset', type: 'upload', relationTo: 'media', label: 'Media library image', admin: { description: 'A library image takes precedence over the bundled illustration.' } },
  {name:'focalX',type:'number',min:0,max:1,defaultValue:0.5},{name:'focalY',type:'number',min:0,max:1,defaultValue:0.5},
  {name:'image',type:'select',options:bundledImages.map(value => ({value,label:illustrations.find(a => a.default.url === value)?.slug.replaceAll('-', ' ') ?? value}))}, text('imageAlt', 240), text('imageCaption', 400), select('imageCrop',imageCrops),
]

export async function logChange(req: PayloadRequest, action: string, resource: string, revisionKey?: string) {
  await req.payload.create({
    collection: 'cms-audit', req, overrideAccess: true, depth: 0,
    data: { action, resource, actor: req.user ? String(req.user.id) : 'local-seed', revisionKey },
  })
}

export const Users: CollectionConfig = {
  slug: 'users', labels: { singular: 'Staff account', plural: 'Staff accounts' }, auth: {
    tokenExpiration: 3600, maxLoginAttempts: 6, lockTime: 15 * 60 * 1000,
    cookies: { sameSite: 'Lax', secure: process.env.APP_ORIGIN?.startsWith('https://') || false },
  },
  admin: { group: 'Settings', useAsTitle: 'email', defaultColumns: ['email','role'] },
  access: {
    admin: ({ req }) => hasRole(req.user, ...roles),
    read: ({ req }) => hasRole(req.user, 'admin') || (req.user ? { id: { equals: req.user.id } } : false),
    create: adminOnly, update: adminOnly, delete: deny, unlock: adminOnly,
  },
  hooks: {
    beforeChange: [({ req, operation, data }) => {
      if (operation === 'create') guardStaffCreate(req)
      if (process.env.LOCAL_DEMO === 'true' && data.email && !String(data.email).toLowerCase().endsWith('@example.test')) throw new APIError('Use a fictional @example.test staff address.',400)
      return data
    }],
    afterChange: [async ({ req, doc, operation }) => { await logChange(req, 'staff-' + operation, 'users/' + doc.id) }],
  },
  fields: [{ name: 'role', type: 'select', required: true, options: [...roles], defaultValue: 'observer' }],
}
export const Audit: CollectionConfig = {
  slug: 'cms-audit', admin: { group: 'Settings', defaultColumns: ['createdAt','action','resource','actor'] },
  access: { read: canReview, create: deny, update: deny, delete: deny },
  fields: [text('actor', 80, true), text('action', 100, true), text('resource', 300, true),
    { name: 'revisionKey', type: 'text', unique: true, admin: { hidden: true } }],
}
export const Releases: CollectionConfig = {
  slug: 'site-releases', admin: { group: 'Website', useAsTitle: 'revision', defaultColumns: ['revision','action','actor','createdAt'] },
  access: { read: canReview, create: deny, update: deny, delete: deny },
  fields: [
    {name:'revision',type:'number',required:true,unique:true}, {name:'schemaVersion',type:'number',required:true},
    {name:'action',type:'select',options:['publish','rollback'],required:true}, text('actor',80,true),text('checksum',64,true),
    {name:'sourceRevision',type:'number'}, {name:'snapshot',type:'json',required:true, admin:{ hidden:true }},
  ],
}

const revisionField: Field = { name: 'revision', type: 'number', defaultValue: 0, admin: { readOnly: true, position: 'sidebar', description: 'Reload before saving an older copy.' } }
function nextRevision(incoming: unknown, previous: unknown) {
  const current = Number(previous ?? 0)
  if (current && incoming !== current) throw new APIError('This working copy is stale. Reload and reapply your changes.',409)
  return current + 1
}
export const Pages: CollectionConfig = {
  slug: 'pages', versions: { maxPerDoc: 40 }, defaultSort: 'path',
  admin: {
    group: 'Website', useAsTitle: 'title', defaultColumns: ['title','path','updatedAt','revision'],
    description: 'Save changes to the private working copy. A publisher releases the complete site from the dashboard.',
    preview: doc => safePath(doc.path) ? doc.path + '?preview=1' : null,
    livePreview: { url: ({ data }) => safePath(data.path) ? data.path + '?preview=1' : '/?preview=1' },
  },
  access: { create: canEdit, read: canEdit, update: canEdit, delete: ({req}) => hasRole(req.user,'admin','publisher'), readVersions: canEdit },
  hooks: {
    beforeChange: [({ data, originalDoc, operation }) => ({
      ...data, revision: nextRevision(data.revision, operation === 'update' ? originalDoc?.revision : 0),
    })],
    afterChange: [async ({ req, doc }) => { await logChange(req,'save-page','pages/' + doc.id,'page/' + doc.id + '/' + doc.revision) }],
    afterDelete: [async ({ req, id }) => { await logChange(req,'delete-page','pages/' + id) }],
  },
  fields: [
    {name:'path',type:'text',required:true,unique:true, validate: (value:unknown) => safePath(value) || 'Use a lowercase public page path.'},
    text('title',220,true), {name:'intro',type:'textarea',required:true,maxLength:3000}, text('eyebrow',140), text('description',400),
    select('heroVariant',['threshold','landscape']), ...mediaFields(), revisionField,
    ...['heroPrimary','heroSecondary'].map((name):Field => ({name,type:'group',fields:[urlField,text('label',100)]})),
    {name:'sections',type:'array',maxRows:24, labels:{singular:'Section',plural:'Sections'},fields:[
      {name:'kind',type:'select',options:[...sectionKinds],required:true},text('title',220,true),
      {name:'body',type:'textarea',maxLength:8000},urlField,text('label',100), ...mediaFields(),
      {name:'videoAsset',type:'upload',relationTo:'media',filterOptions:{mimeType:{equals:'video/mp4'}},label:'Optional video with transcript'},
      {name:'items',type:'array',maxRows:40,fields:[text('title',220,true),{name:'body',type:'textarea',maxLength:8000},urlField, {type:'collapsible',label:'Optional editorial image',admin:{initCollapsed:true},fields:mediaFields()}]},
      { type: 'collapsible', label: 'Appearance', admin: { initCollapsed: true }, fields: [
        {name:'visible',type:'checkbox',defaultValue:true},select('variant',sectionVariants),
        select('motionPreset',motionPresets), {name:'motionDuration',type:'number',min:150,max:800,admin:{description:'In milliseconds. Visitor and system motion preferences take precedence.'}},
        select('density',densities), select('mobileDensity',densities), select('alignment',['start','center']),select('surface',['paper','mist','forest']),
      ] },
      {name:'schemaVersion',type:'number',defaultValue:1, min:1, max:1, admin:{hidden:true}},
    ]},
  ],
}
export const Website: GlobalConfig = {
  slug: 'website', label: 'Navigation, footer and theme', versions:{ max:40 }, admin: {group:'Website',description:'Private working settings. Publish from the dashboard.'},
  access: {read:canEdit,update:canEdit,readVersions:canEdit},
  hooks: {
    beforeChange:[({data,originalDoc}) => {
      try { validateTheme({ ...defaultTheme, ...originalDoc?.theme, ...data.theme }) } catch (e) { throw new APIError((e as Error).message,400) }
      return {...data, revision: nextRevision(data.revision, originalDoc?.revision)}
    }],
    afterChange:[async ({req,doc}) => { await logChange(req,'save-settings','website','website/' + doc.revision) }],
  },
  fields:[
    {name:'navigation',type:'array',maxRows:16,required:true,defaultValue:defaultNavigation,fields:[text('label',80,true),{...urlField,required:true} as Field]},
    {name:'footer',type:'textarea',required:true,maxLength:600,defaultValue:defaultFooter},
    {name:'footerGroups',type:'array',maxRows:4,admin:{description:'Optional ordered link groups. Standard groups appear when this list is empty.'},fields:[
      text('title',80,true),
      {name:'links',type:'array',minRows:1,maxRows:10,fields:[text('label',80,true),{...urlField,required:true} as Field]},
    ]},
    {name:'logo',type:'select',options:logoOptions},revisionField,
    {name:'cinematicGallery',label:'Homepage photo cards',type:'group',fields:[
      {name:'count',label:'Number of cards to show',type:'number',min:0,max:maxGalleryCards,
        validate:(value:unknown) => value == null || (Number.isInteger(value) && Number(value) >= 0 && Number(value) <= maxGalleryCards)
          || `Enter a whole number from 0 to ${maxGalleryCards}.`,
        admin:{description:'Leave blank to show every available card. Enter 0 to hide the collage and reel.'}},
      {name:'cards',type:'array',maxRows:maxGalleryCards,labels:{singular:'Photo card',plural:'Photo cards'},
        admin:{description:'Rows set the order in both the collage and reel. An empty list uses the four original cards.'},
        fields:[
          text('title',100,true),
          {name:'description',type:'textarea',required:true,maxLength:1200},
          {name:'photo',label:'Bundled photograph',type:'select',options:cinematicPhotos.map(photo => ({label:photo.title,value:photo.key}))},
          {name:'asset',label:'Media library photograph',type:'upload',relationTo:'media',
            filterOptions:{mimeType:{equals:'image/webp'}},admin:{description:'A library image takes precedence over a bundled photograph. Approve it before publishing.'}},
        ],
      },
    ]},
    {name:'theme',type:'group',fields:[
      select('palette',['forest','clay','ink'],defaultTheme.palette),select('font',['editorial','humanist'],defaultTheme.font),select('density',densities,defaultTheme.density),
      {name:'headingScale',type:'number',required:true,defaultValue:1,min:0.95,max:1.15},
      {name:'headingWeight',type:'number',required:true,defaultValue:500,min:400,max:700},
      {name:'motionDuration',type:'number',required:true,defaultValue:350,min:150,max:800},
      {name:'bodySize',type:'number',required:true,defaultValue:18,min:17,max:22},
      ...(['accent','surface','ink'] as const).map(name => ({ name,type:'text' as const,required:true,defaultValue:defaultTheme[name],maxLength:7 })),
      select('motion',['off','low','standard'],defaultTheme.motion),
    ]},
  ],
}
