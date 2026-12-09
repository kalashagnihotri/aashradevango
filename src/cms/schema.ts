import cinematicPhotos from '../../cinematic-homepage/config/photos.json'
import { maxGalleryCards } from '../../cinematic-homepage/scripts/gallery.mjs'
import { illustrations, logoOptions } from '@/content/assets'
import { APIError, type CollectionConfig, type Field, type GlobalConfig, type PayloadRequest } from 'payload'
import { adminOnly, canEdit, canPublishWebsite, canReview, deny, guardStaffCreate, hasRole, roles } from './access'
import { hostedTestEditorEmail, isHostedTestEditor } from './hosted-test-studio'
import { homepageVisibilityError, pageVisibilityHelp, pageVisibilityLabel } from './page-visibility'
import { bundledImages, defaultFooter, defaultNavigation, defaultTheme, densities, imageCrops, interiorLayouts, motionPresets, sectionKinds, sectionVariants } from './types'
import { readHeaderAction, safeLink, safePath, validateTheme } from './validate'
import { readStudioConfig } from './studio-cinematic-data'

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
  admin: { group: 'Settings', useAsTitle: 'email', defaultColumns: ['email','role'], hidden: ({user}) => isHostedTestEditor(user) },
  access: {
    admin: ({ req }) => hasRole(req.user, ...roles),
    read: ({ req }) => hasRole(req.user, 'admin') || (req.user ? { id: { equals: req.user.id } } : false),
    create: adminOnly, update: adminOnly, delete: deny, unlock: adminOnly,
  },
  hooks: {
    beforeChange: [({ req, operation, data, originalDoc }) => {
      if (operation === 'create') guardStaffCreate(req)
      const email = data.email ?? originalDoc?.email
      if ((isHostedTestEditor(originalDoc) || email === hostedTestEditorEmail) &&
          (email !== hostedTestEditorEmail || (data.role ?? originalDoc?.role) !== 'editor')) {
        throw new APIError('The hosted test Studio account must keep its test address and editor role.', 400)
      }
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
  access: { read: ({req}) => canPublishWebsite(req.user) || canReview({req}), create: deny, update: deny, delete: deny },
  fields: [
    {name:'revision',type:'number',required:true,unique:true}, {name:'schemaVersion',type:'number',required:true},
    {name:'action',type:'select',options:['publish','rollback'],required:true}, text('actor',80,true),text('checksum',64,true),
    {name:'sourceRevision',type:'number'}, {name:'snapshot',type:'json',required:true, admin:{ hidden:true }},
  ],
}

const revisionField: Field = { name: 'revision', label: 'Saved revision', type: 'number', defaultValue: 0,
  admin: { readOnly: true, position: 'sidebar', description: 'Increases when you save. Reload to see changes saved by another editor.' } }
function nextRevision(incoming: unknown, previous: unknown) {
  const current = Number(previous ?? 0)
  if (current && incoming !== current) throw new APIError('This working copy is stale. Reload and reapply your changes.',409)
  return current + 1
}
export const Pages: CollectionConfig = {
  slug: 'pages', versions: { maxPerDoc: 40 }, defaultSort: 'path',
  admin: {
    group: 'Website', useAsTitle: 'title', defaultColumns: ['title','path','updatedAt','revision'],
    description: 'Edit page content and use Live Preview to check screen sizes. Save keeps your edits private until a publisher releases the site.',
    preview: doc => safePath(doc.path) ? doc.path + '?preview=1' : null,
    livePreview: { url: ({ data }) => safePath(data.path) ? data.path + '?preview=1' : '/?preview=1' },
  },
  access: { create: canEdit, read: canEdit, update: canEdit, delete: ({req}) => hasRole(req.user,'admin','publisher'), readVersions: canEdit },
  hooks: {
    beforeChange: [({ data, originalDoc, operation }) => {
      if ((data.path ?? originalDoc?.path) === '/' && (data.hidden ?? originalDoc?.hidden) === true) {
        throw new APIError(homepageVisibilityError, 400)
      }
      return { ...data, revision: nextRevision(data.revision, operation === 'update' ? originalDoc?.revision : 0) }
    }],
    afterChange: [async ({ req, doc }) => { await logChange(req,'save-page','pages/' + doc.id,'page/' + doc.id + '/' + doc.revision) }],
    afterDelete: [async ({ req, id }) => { await logChange(req,'delete-page','pages/' + id) }],
  },
  fields: [
    revisionField,
    {name:'hidden',type:'checkbox',label:pageVisibilityLabel,defaultValue:false,
      admin:{position:'sidebar',condition:data=>data.path !== '/',description:pageVisibilityHelp}},
    {type:'tabs',tabs:[
      {label:'Page header',admin:{description:'The top of this page. The Cinematic homepage has separate controls in Website settings.'},fields:[
        {...text('title',220,true),label:'Page heading'} as Field,
        {name:'intro',label:'Introduction below the heading',type:'textarea',required:true,maxLength:3000},
        {...text('eyebrow',140),label:'Short text above the heading'} as Field,
        {...select('heroVariant',['threshold','landscape']),label:'Header image layout'} as Field,
        {type:'collapsible',label:'Header image and crop',fields:mediaFields()},
        ...['heroPrimary','heroSecondary'].map((name,index):Field => ({name,label:index === 0 ? 'Main header button' : 'Secondary header button',type:'group',fields:[urlField,text('label',100)]})),
      ]},
      {label:'Page sections',admin:{description:'Arrange the sections below the header. Open Appearance in a section to control its visibility and layout.'},fields:[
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
        ],admin:{components:{RowLabel:'/cms/HomepageCardEditor#PageSectionRowLabel'}}},
      ]},
      {label:'Page address & search',fields:[
          {name:'searchPreview',type:'ui',admin:{components:{Field:'/cms/NavigationPreview#SearchPreview'}}},
          {name:'path',label:'Page address',type:'text',required:true,unique:true, validate: (value:unknown) => safePath(value) || 'Use a lowercase public page path.',
            admin:{description:'For example, /admissions. Check links to this page if you change its address.'}},
          {...text('description',400),label:'Search description'} as Field,
      ]},
      {label:'Page layout',fields:[
        {name:'interiorLayout',type:'select',label:'Page layout',options:interiorLayouts.map(layout=>({...layout})),
          admin:{description:'Clear this choice for the recommended layout. Applies to interior pages.'}},
        {name:'contentsNavigation',type:'select',label:'On-this-page links',options:[{label:'Show section links',value:'show'},{label:'Hide section links',value:'hide'}],
          admin:{description:'Clear this choice to offer links automatically on longer pages.'}},
        {...text('breadcrumbLabel',70),label:'Short navigation label',admin:{description:'Shown in the breadcrumb. Leave blank to use the short text above the heading, or the page title.'}} as Field,
      ]},
    ]},
  ],
}
export const Website: GlobalConfig = {
  slug: 'website', label: 'Website settings', versions:{ max:40 },
  admin: {group:'Website',description:'Save a private draft here. Review the saved homepage and publish from the staff workspace.'},
  access: {read:canEdit,update:canEdit,readVersions:canEdit},
  hooks: {
    beforeChange:[({data,originalDoc}) => {
      try { validateTheme({ ...defaultTheme, ...originalDoc?.theme, ...data.theme }) } catch (e) { throw new APIError((e as Error).message,400) }
      if (data.headerAction) {
        try { readHeaderAction({...originalDoc?.headerAction,...data.headerAction}) } catch (e) { throw new APIError((e as Error).message,400) }
      }
      return {...data, revision: nextRevision(data.revision, originalDoc?.revision)}
    }],
    afterChange:[async ({req,doc}) => { await logChange(req,'save-settings','website','website/' + doc.revision) }],
  },
  fields:[
    revisionField,
    {name:'cinematicStudio',type:'json',admin:{hidden:true},validate:value => {
      if (value == null) return true
      try { readStudioConfig(value); return true } catch (error) { return (error as Error).message }
    }},
    {type:'tabs',tabs:[
      {label:'Homepage',fields:[
        {name:'homepageCardEditor',type:'ui',admin:{components:{Field:'/cms/HomepageCardEditor#HomepageCardEditor'}}},
        {name:'cinematicGallery',label:'Homepage photo cards',type:'group',fields:[
          {name:'count',label:'Number of cards to show',type:'number',min:0,max:maxGalleryCards,
            validate:(value:unknown) => value == null || (Number.isInteger(value) && Number(value) >= 0 && Number(value) <= maxGalleryCards)
              || `Enter a whole number from 0 to ${maxGalleryCards}.`,
            admin:{components:{Field:'/cms/HomepageCardEditor#CardCountField'}}},
          {name:'cards',type:'array',maxRows:maxGalleryCards,labels:{singular:'Photo card',plural:'Photo cards'},
            admin:{description:'Drag to reorder. Clear all custom cards to use the four original cards.',components:{RowLabel:'/cms/HomepageCardEditor#PhotoCardRowLabel'}},
            fields:[
              {name:'title',label:'Card title',type:'text',maxLength:100,required:true,admin:{description:'Shown under the photograph and at the top of the pop-up.'}},
              {name:'description',label:'Pop-up description',type:'textarea',required:true,maxLength:1200,admin:{description:'Visitors read this when they open the card.'}},
              {name:'enabled',label:'Show card',type:'checkbox',defaultValue:true},
              {name:'photo',label:'Bundled photograph',type:'select',options:cinematicPhotos.map(photo => ({label:photo.title,value:photo.key}))},
              {name:'asset',label:'Media Library photograph',type:'upload',relationTo:'media',
                filterOptions:{mimeType:{equals:'image/webp'}},admin:{description:'This replaces the bundled choice for this card. Set its crop in Media Library and approve it before publishing.'}},
            ],
          },
      ]},
      ]},
      {label:'Navigation & footer',admin:{description:'Edit the homepage Explore menu, interior navigation, footer details and logo.'},fields:[
        {name:'navigationPreview',type:'ui',admin:{components:{Field:'/cms/NavigationPreview#NavigationPreview'}}},
        {name:'logo',label:'Header logo',type:'select',options:logoOptions},
        {name:'navigation',label:'Header links',type:'array',maxRows:16,required:true,defaultValue:defaultNavigation,
          admin:{initCollapsed:true,description:'These links appear in Explore on the homepage and in the interior page menus.',components:{RowLabel:'/cms/NavigationPreview#NavigationRowLabel'}},
          fields:[text('label',80,true),{...urlField,required:true} as Field]},
        {name:'headerAction',label:'Header button',type:'group',admin:{description:'The default button links to Support. Set both the label and destination to choose another action, or turn it off.'},fields:[
          {name:'enabled',label:'Show the header button',type:'checkbox',defaultValue:true},
          { ...text('label',52),label:'Button label' } as Field,
          { ...urlField,label:'Button destination' } as Field,
        ]},
        {name:'footer',label:'Footer introduction',type:'textarea',required:true,maxLength:600,defaultValue:defaultFooter},
        {name:'footerGroups',label:'Footer link groups',type:'array',maxRows:4,
          admin:{initCollapsed:true,description:'The standard groups are used when the list is empty.',components:{RowLabel:'/cms/NavigationPreview#NavigationRowLabel'}},
          fields:[
            text('title',80,true),
            {name:'links',type:'array',minRows:1,maxRows:10,admin:{components:{RowLabel:'/cms/NavigationPreview#NavigationRowLabel'}},
              fields:[text('label',80,true),{...urlField,required:true} as Field]},
          ]},
      ]},
      {label:'Appearance',admin:{description:'Motion level applies to the homepage and interior pages. Colours, typography and spacing here apply to the interior pages.'},fields:[
        {name:'appearancePreview',type:'ui',admin:{components:{Field:'/cms/AppearanceEditor#AppearancePreview'}}},
        {name:'theme',type:'group',fields:[
          {type:'collapsible',label:'Palette and custom colors',fields:[
            {name:'palette',label:'Palette preset',type:'select',defaultValue:defaultTheme.palette,
              options:[{label:'Forest green',value:'forest'},{label:'Warm clay',value:'clay'},{label:'Slate ink',value:'ink'}],
              admin:{description:'Sets the secondary surfaces and heading color.'}},
            ...([{name:'accent',label:'Links and button fill'},{name:'surface',label:'Page background'},{name:'ink',label:'Body text'}] as const)
              .map(({name,label}):Field => ({name,label,type:'text',required:true,defaultValue:defaultTheme[name],maxLength:7,
                admin:{components:{Field:'/cms/AppearanceEditor#ColorField'}}})),
          ]},
          {type:'collapsible',label:'Typography and spacing',admin:{initCollapsed:true},fields:[
            {name:'font',label:'Heading font',type:'select',defaultValue:defaultTheme.font,
              options:[{label:'Editorial serif',value:'editorial'},{label:'Humanist sans serif',value:'humanist'}]},
            {name:'density',label:'Section spacing',type:'select',options:['compact','normal','airy'],defaultValue:defaultTheme.density},
            {name:'headingScale',label:'Heading size multiplier',type:'number',required:true,defaultValue:1,min:0.95,max:1.15,
              admin:{step:0.01,description:'1 is the standard size. 1.1 is 10% larger.'}},
            {name:'headingWeight',label:'Heading weight',type:'number',required:true,defaultValue:500,min:400,max:700,
              admin:{step:50,description:'Larger numbers make headings bolder.'}},
            {name:'bodySize',label:'Body text size (px)',type:'number',required:true,defaultValue:18,min:17,max:22},
          ]},
          {type:'collapsible',label:'Motion',admin:{initCollapsed:true},fields:[
            {name:'motion',label:'Motion level',type:'select',defaultValue:defaultTheme.motion,
              options:[{label:'Off · static reading layout',value:'off'},{label:'Low · gentler movement',value:'low'},{label:'Standard · full motion',value:'standard'}],
              admin:{description:'Visitor reduced-motion preferences take priority.'}},
            {name:'motionDuration',label:'Base animation duration (ms)',type:'number',required:true,defaultValue:350,min:150,max:800,
              admin:{description:'Used by interior page effects. The homepage follows the visitor’s scroll.'}},
          ]},
        ]},
      ]},
    ]},
  ],
}
