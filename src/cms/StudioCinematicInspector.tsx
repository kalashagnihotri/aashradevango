'use client'

import { ArrowDown, ArrowUp, Copy, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { actionKeys, bundledStudioPhotos, chapterKeys, chapterScrollLimits, chapterScrollScreens, cinematicDefaults, originalStudioCards, type CinematicStudio, type StudioAsset, type StudioCard, type StudioChapterKey, type StudioDraft, type StudioPhotoKey } from './studio-cinematic-model'
import { maxGalleryCards } from '../../cinematic-homepage/scripts/gallery.mjs'
import { StudioFramingFields, StudioMediaPicker, StudioPhotoTextFields } from './StudioCinematicMedia'
import { StaffDisclosure } from './StaffDisclosure'
import styles from './studio-cinematic.module.css'

const photoByChapter:Partial<Record<StudioChapterKey,StudioPhotoKey>> = {home:'hills',mission:'portrait','home-life':'room',values:'hands',roots:'village',participate:'village'}
const trackDefaults = {collageSpread:1,collageRotation:1,reelScrollLength:1}
const actionNames = {purpose:'Opening link',volunteering:'Volunteering link',admissions:'Admissions link',visits:'Visit link',support:'Support link'}
const actionDefaults = {purpose:{label:'Discover our purpose',href:'#mission'},...cinematicDefaults.informationActions}

export type EditableScene = StudioChapterKey|'footer'
type Change = (update:(value:StudioDraft)=>StudioDraft,group?:string)=>void

export const studioCards = (draft:StudioDraft) => draft.gallery.cards.length ? draft.gallery.cards
  : originalStudioCards()

function headingLines(chapter:typeof cinematicDefaults.chapters[number]) {
  if (chapter.id === 'values') return chapter.heading.map(part => part.text ?? '').join('\n')
  return chapter.heading.map(part => 'break' in part && part.break ? '\n' : part.text ?? '').join('')
}

function originalFraming(photoKey:StudioPhotoKey|undefined) {
  const pos = bundledStudioPhotos.find(photo => photo.key === photoKey)?.pos
  const fractions = pos?.match(/\d+(?:\.\d+)?%/g)?.map(value => parseFloat(value) / 100)
  return fractions?.length === 2 ? {x:fractions[0],y:fractions[1]} : {x:.5,y:.5}
}

export function StudioCinematicInspector({draft,change,scene,cardID,selectCard,assets,pages,previewScreen}:{
  draft:StudioDraft;change:Change;scene:EditableScene;cardID:string|null;selectCard:(id:string|null)=>void
  assets:StudioAsset[];pages:{path:string;title:string}[];previewScreen:(value:string)=>void
}) {
  const galleryDisclosure = useRef<HTMLDetailsElement>(null)
  const [typeScreen,setTypeScreen] = useState<'base'|'tablet'|'phone'>('base')
  const [selectedAssets,setSelectedAssets] = useState<Record<number,StudioAsset>>({})
  function remember(asset?:StudioAsset) {
    if (asset) setSelectedAssets(items=>({...items,[asset.id]:asset}))
  }
  function inheritedPhotoCrop(asset:number|undefined, photo:StudioPhotoKey|undefined) {
    if (!asset) return originalFraming(photo)
    const match = selectedAssets[asset] ?? assets.find(item=>item.id===asset)
    return {x:match?.focalX ?? .5,y:match?.focalY ?? .5}
  }
  const original = cinematicDefaults.chapters.find(chapter => chapter.id === scene)
  const chapter = scene === 'footer' ? undefined : draft.studio.chapters?.[scene]
  const photoKey = scene === 'footer' ? undefined : photoByChapter[scene]
  const photo = photoKey ? draft.studio.photos?.[photoKey] : undefined
  const timing = scene === 'footer' || !original ? undefined : {
    ...chapterScrollLimits(scene), screens:chapterScrollScreens(scene,chapter?.scrollScreens ?? original.scrollScreens),
  }
  function updatePhoto(update:Partial<NonNullable<typeof photo>>,field?:string) {
    if (!photoKey) return
    change(old => ({...old,studio:{...old.studio,photos:{...old.studio.photos,
      [photoKey]:{...old.studio.photos?.[photoKey],...update},
    }}}),field && photoKey+'-'+field)
  }
  const isGallery = scene === 'memories' || scene === 'reel'
  const cards = studioCards(draft)
  const motion = draft.studio.motion ?? {}
  const chosen = cards.find(card => card.id === cardID)
  const selectedIndex = chosen ? cards.indexOf(chosen) : -1
  const shown = cards.filter(card => card.enabled !== false).length
  const updateChapter = (update:Partial<NonNullable<typeof chapter>>,group:string) => {
    if (scene === 'footer') return
    change(old => ({...old,studio:{...old.studio,chapters:{...old.studio.chapters,[scene]:{...old.studio.chapters?.[scene],...update}}}}),scene+group)
  }
  const updateMotion = (update:Partial<NonNullable<CinematicStudio['motion']>>,group?:string) => change(
    old => ({...old,studio:{...old.studio,motion:{...old.studio.motion,...update}}}),group,
  )
  const replaceCards = (arr:StudioCard[]) => change(old => {
    const available = arr.filter(card => card.enabled !== false).length
    const count = arr.length === 0 ? 0 : old.gallery.count == null ? undefined : Math.min(old.gallery.count,available)
    const kept = Object.fromEntries(Object.entries(old.studio.cardSettings ?? {}).filter(([id]) => arr.some(card => card.id === id)))
    const target = old.studio.motion?.defaultReelCardId
    const defaultReelCardId = target && arr.some(card => card.id === target && card.enabled !== false) ? target : undefined
    return {...old,gallery:{cards:arr,count},studio:{...old.studio,cardSettings:kept,
      motion:old.studio.motion ? {...old.studio.motion,defaultReelCardId} : undefined}}
  })
  const updateCard = (update:Partial<StudioCard>,group?:string) => {
    if (!chosen) return
    change(old => ({...old,gallery:{...old.gallery,cards:studioCards(old).map(item => item.id === chosen.id ? {...item,...update} : item)}}),group)
  }
  const append = (source?:StudioCard) => {
    if (cards.length >= maxGalleryCards) return
    const baseline = source ?? originalStudioCards()[cards.length % originalStudioCards().length]
    const item = {...baseline,id:crypto.randomUUID(),title:source ? source.title : baseline.title}
    replaceCards([...cards,item])
    selectCard(item.id)
  }
  function move(offset:number) {
    const to = selectedIndex+offset
    if (!chosen || to < 0 || to >= cards.length) return
    const reordered = [...cards]
    reordered.splice(selectedIndex,1)
    reordered.splice(to,0,chosen)
    replaceCards(reordered)
  }
  const cardSettings = chosen ? draft.studio.cardSettings?.[chosen.id] ?? {} : {}
  const updateCardSettings = (value:NonNullable<CinematicStudio['cardSettings']>[string]) => {
    if (chosen) change(old => ({...old,studio:{...old.studio,cardSettings:{...old.studio.cardSettings,[chosen.id]:value}}}),chosen.id+'-framing')
  }
  useEffect(() => {
    if (cardID && galleryDisclosure.current) galleryDisclosure.current.open = true
  }, [cardID, scene])

  const actions = scene === 'home' ? ['purpose'] as const : scene === 'participate' ? actionKeys.slice(1) : []
  return <aside className={styles.inspector} aria-label="Homepage inspector">
    <div className={styles.inspectorTitle}><span>Editing</span><h2>{chapter?.name ?? original?.name ?? 'Footer'}</h2></div>
    {original && <StaffDisclosure key={scene + "-text"} label="Chapter text" className={styles.disclosure} open><div>
      <label>Label above the headline<input id={`studio-${scene}.eyebrow`} maxLength={140}
        value={chapter?.eyebrow ?? original.eyebrow} onChange={e => updateChapter({eyebrow:e.target.value},'eyebrow')}/></label>
      <label>Headline<textarea id={`studio-${scene}.heading`} rows={3}
        value={chapter?.heading?.join('\n') ?? headingLines(original)} onChange={e => updateChapter({heading:e.target.value.split('\n')},'heading')}/></label>
      <label>Chapter name<input maxLength={80} value={chapter?.name ?? original.name}
        onChange={e=>updateChapter({name:e.target.value},'name')}/></label>
      <label>Description<textarea id={`studio-${scene}.body`} rows={4} maxLength={2000}
        value={chapter?.body ?? original.body} onChange={e => updateChapter({body:e.target.value},'body')}/></label>
      {chapter && <button className={styles.button} type="button" onClick={() => {
        if (scene === 'footer') return
        change(old => {
          const remaining = {...old.studio.chapters}
          delete remaining[scene]
          return {...old,studio:{...old.studio,chapters:remaining}}
        })
      }}><RotateCcw size={15} aria-hidden="true"/> Restore original chapter text</button>}
    </div></StaffDisclosure>}
    {scene === 'footer' && <div className={styles.fields}>
      {([{key:'heading',label:'Footer heading',fallback:'Let kindness find a home.'},{key:'note',label:'Footer description',fallback:cinematicDefaults.footerNote},{key:'featureNote',label:'Availability note',fallback:cinematicDefaults.featureNote}] as const)
        .map(({key,label,fallback}) => <label key={key}>{label}
          <textarea id={`studio-footer.${key}`} value={draft.studio.footer?.[key] ?? fallback}
            onChange={e => change(old => ({...old,studio:{...old.studio,footer:{...old.studio.footer,[key]:e.target.value}}}),'footer'+key)}/>
        </label>)}
    </div>}
    {photoKey && <StaffDisclosure key={scene + "-photo"} className={styles.disclosure} label="Chapter photograph">
      <div>
      {scene === 'home-life' && <p>Used when a reel card does not carry into this chapter.</p>}
      <StudioMediaPicker value={{asset:photo?.asset,photo:photo?.bundled}} defaultPhoto={photoKey} initialAssets={assets}
        onChange={({asset,photo:bundled},details) => {
          remember(details)
          updatePhoto({asset,bundled})
        }}/>
      <StudioPhotoTextFields value={photo ?? {}} onChange={updatePhoto}/>
      <StudioFramingFields value={photo ?? {}} defaults={inheritedPhotoCrop(photo?.asset,photo?.bundled ?? photoKey)} title="Crop and screen overrides"
        onScreenChange={previewScreen} onChange={value => updatePhoto(value,'framing')}/>
      </div>
    </StaffDisclosure>}
    {actions.map(key => {
      const action = draft.studio.actions?.[key]
      const href = action?.href ?? actionDefaults[key].href
      const set = (update:Partial<NonNullable<typeof action>>,group='') => change(old => ({
        ...old,studio:{...old.studio,actions:{...old.studio.actions,[key]:{...old.studio.actions?.[key],...update}}},
      }),group && key+group)
      const targets = [...chapterKeys.map(id=>({path:'#'+id,title:cinematicDefaults.chapters.find(ch=>ch.id===id)?.name ?? id})),...pages]
      return <StaffDisclosure className={styles.disclosure} key={key} label={actionNames[key]}>
        <div>
          <label className={styles.check}><input type="checkbox" checked={action?.hidden !== true} onChange={e => set({hidden:!e.target.checked})}/> Show link</label>
          <label>Link label<input id={`studio-action-${key}`} maxLength={80} value={action?.label ?? actionDefaults[key].label} onChange={e => set({label:e.target.value},'label')}/></label>
          <label>Destination<select value={targets.some(t=>t.path===href) ? href : 'external'} onChange={e => set({href:e.target.value==='external' ? '' : e.target.value})}>
            <optgroup label="Pages and chapters">{targets.map(target=><option key={target.path} value={target.path}>{target.title}</option>)}</optgroup>
            <option value="external">External secure link</option>
          </select></label>
          {!targets.some(t=>t.path===href) && <label>Link address<input type="text" value={href} onChange={e => set({href:e.target.value},'href')}/></label>}
        </div>
      </StaffDisclosure>
    })}
    {isGallery && <StaffDisclosure className={styles.disclosure} label={`Photo cards (${Math.min(shown,draft.gallery.count ?? shown)} shown)`} ref={galleryDisclosure} open>
      <div>
      <label>Number of cards to show<select aria-label="Number of cards to show" value={draft.gallery.count ?? ''} onChange={event => {
        const count = event.target.value === '' ? undefined : Number(event.target.value)
        change(old=>({...old,gallery:{...old.gallery,count}}))
      }}>
        <option value="">Show all enabled cards</option><option value="0">Hide the collage and reel</option>
        {Array.from({length:shown},(_,i)=><option value={i+1} key={i}>{i+1}</option>)}
      </select></label>
      <div className={styles.row}>
        <select aria-label="Select photo card" value={chosen?.id ?? ''} onChange={e=>selectCard(e.target.value || null)}>
          <option value="">Choose a card</option>
          {cards.map((card,index)=><option key={card.id} value={card.id}>{index+1}. {card.title || 'Untitled card'}{card.enabled === false ? ' (hidden)' : ''}</option>)}
        </select>
        <button className={styles.button} type="button" disabled={cards.length >= maxGalleryCards} onClick={()=>append()}><Plus size={16} aria-hidden="true"/> Add card</button>
      </div>
      {chosen && <div className={styles.cardFields}>
        <div className={styles.row}>
          <button className={styles.iconButton} type="button" aria-label="Move card up" disabled={selectedIndex===0} onClick={()=>move(-1)}><ArrowUp size={16}/></button>
          <button className={styles.iconButton} type="button" aria-label="Move card down" disabled={selectedIndex===cards.length-1} onClick={()=>move(1)}><ArrowDown size={16}/></button>
          <button className={styles.iconButton} type="button" aria-label="Duplicate card" disabled={cards.length>=maxGalleryCards} onClick={()=>append(chosen)}><Copy size={16}/></button>
          <button className={styles.iconButton} type="button" aria-label="Remove card" onClick={()=>{replaceCards(cards.filter(card=>card.id!==chosen.id));selectCard(null)}}><Trash2 size={16}/></button>
        </div>
        <label className={styles.check}><input type="checkbox" checked={chosen.enabled!==false} onChange={e => replaceCards(cards.map(card=>card.id===chosen.id ? {...card,enabled:e.target.checked} : card))}/> Show this card</label>
        <label>Card title<input value={chosen.title} maxLength={100} onChange={e=>updateCard({title:e.target.value},chosen.id+'title')}/></label>
        <label>Pop-up description<textarea value={chosen.description} maxLength={1200} onChange={e=>updateCard({description:e.target.value},chosen.id+'description')}/></label>
        <StudioMediaPicker key={chosen.id} value={{asset:chosen.asset ?? undefined,photo:chosen.photo ?? undefined}} initialAssets={assets}
          onChange={({asset,photo},details)=>{remember(details);updateCard({asset,photo})}}/>
        <StudioFramingFields key={chosen.id} value={cardSettings} defaults={inheritedPhotoCrop(chosen.asset ?? undefined,chosen.photo ?? undefined)}
          title="Crop and screen overrides" onScreenChange={previewScreen} onChange={value=>updateCardSettings({...cardSettings,...value})}/>
        {scene==='memories' && <StaffDisclosure className={styles.disclosure} label="Card placement"><div>
          {(['x','y'] as const).map(axis => <label key={axis}>{axis === 'x' ? 'Horizontal' : 'Vertical'} offset (%)
            <input type="number" min="-10" max="10" value={Math.round((cardSettings.placement?.[axis] ?? 0)*100)}
              onChange={e=>updateCardSettings({...cardSettings,placement:{...cardSettings.placement,[axis]:Number(e.target.value)/100}})}/>
          </label>)}
          <label>Rotation offset (degrees)<input type="number" min="-10" max="10" value={cardSettings.placement?.rotation ?? 0}
            onChange={e=>updateCardSettings({...cardSettings,placement:{...cardSettings.placement,rotation:Number(e.target.value)}})}/></label>
        </div></StaffDisclosure>}
      </div>}
      </div>
    </StaffDisclosure>}
    {original && <StaffDisclosure className={styles.disclosure} label="Headline size by screen">
      <div>
        <label>Apply headline size to<select aria-label="Apply headline size to" value={typeScreen} onChange={event => {
          const device = event.target.value as typeof typeScreen
          setTypeScreen(device)
          previewScreen(device === 'base' ? 'desktop' : device)
        }}><option value="base">All screens</option><option value="tablet">Tablet only</option><option value="phone">Phone only</option></select></label>
        <label>Headline size (%)<input type="number" min="85" max="110" step="1"
          value={Math.round((chapter?.headingScale?.[typeScreen] ?? chapter?.headingScale?.base ?? 1) * 100)}
          onChange={event => updateChapter({headingScale:{...chapter?.headingScale,[typeScreen]:Number(event.target.value)/100}},'heading-scale')}/></label>
        <button className={styles.button} type="button" disabled={chapter?.headingScale?.[typeScreen] === undefined}
          onClick={()=>updateChapter({headingScale:{...chapter?.headingScale,[typeScreen]:undefined}},'heading-scale-reset')}>Use inherited headline size</button>
        <p>{chapter?.headingScale?.[typeScreen] !== undefined ? 'Custom size for this selection.' : 'Uses the current inherited size.'}</p>
      </div>
    </StaffDisclosure>}
    {original && <StaffDisclosure key={scene + "-timing"} className={styles.disclosure} label={isGallery ? 'Layout and motion' : 'Chapter timing'}>
      <div>
        {scene !== 'footer' && timing && <>
          <label>Scroll length (screens)<input key={scene+':'+timing.screens} type="number" min={timing.min} max={timing.max} step=".05"
            defaultValue={timing.screens}
            onBlur={event => {
              const input = event.currentTarget
              const distance = input.valueAsNumber
              if (!Number.isFinite(distance)) { input.value = String(timing.screens); return }
              const scrollScreens = Math.min(timing.max,chapterScrollScreens(scene,distance))
              input.value = String(scrollScreens)
              if (scrollScreens !== timing.screens) updateChapter({scrollScreens},'span')
            }}
            onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur() }}/></label>
          <button type="button" className={styles.button} disabled={chapter?.scrollScreens === undefined}
            onClick={() => updateChapter({scrollScreens:undefined},'span-reset')}>Use original scroll length</button>
        </>}
        {scene==='memories' && (['collageSpread','collageRotation'] as const).map(key=><label key={key}>
          {key==='collageSpread' ? 'Card spread' : 'Card rotation'} (×)
          <input type="range" min={key==='collageSpread' ? .75 : 0} max={key==='collageSpread' ? 1.3 : 1.5} step=".05"
            value={motion[key] ?? trackDefaults[key]} onChange={e=>updateMotion({[key]:Number(e.target.value)},key)}/>
          <output>{motion[key] ?? trackDefaults[key]}×</output>
        </label>)}
        {scene==='reel' && <>
          <label>Reel direction<select value={motion.reelDirection ?? 'forward'} onChange={e=>updateMotion({reelDirection:e.target.value as 'forward'|'reverse'})}><option value="forward">Forward</option><option value="reverse">Reverse</option></select></label>
          <label>Reel scroll length (×)<input type="number" min=".6" max="2" step=".1" value={motion.reelScrollLength ?? 1} onChange={e=>updateMotion({reelScrollLength:Number(e.target.value)},'reel-scroll')}/></label>
          <label>Transition into {cinematicDefaults.chapters.find(ch=>ch.id==='home-life')?.name}<select value={motion.reelHandoff ?? 'zoom'} onChange={e=>updateMotion({reelHandoff:e.target.value as 'zoom'|'cut'})}>
            <option value="zoom">Expand the selected photo</option><option value="cut">Cut to the selected photo</option></select></label>
          <label>Default transition card<select value={motion.defaultReelCardId ?? ''} onChange={e=>updateMotion({defaultReelCardId:e.target.value || undefined})}>
            <option value="">Use the centered card</option>{cards.filter(card=>card.enabled!==false).map(card=><option key={card.id} value={card.id}>{card.title}</option>)}
          </select></label>
          {(['phoneCards','tabletCards'] as const).map(key=><label key={key}>{key==='phoneCards' ? 'Cards on phone' : 'Cards on tablet'}
            <select value={motion[key] ?? ''} onChange={e=>updateMotion({[key]:e.target.value ? Number(e.target.value) : undefined})}>
              <option value="">Use the full list</option>{Array.from({length:shown},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}
            </select>
          </label>)}
          <label>Phone motion<select value={motion.mobileMotion ?? 'inherit'} onChange={e=>updateMotion({mobileMotion:e.target.value as 'inherit'|'static'})}>
            <option value="inherit">Use website motion setting</option><option value="static">Show static photos</option></select></label>
        </>}
      </div>
    </StaffDisclosure>}
  </aside>
}
