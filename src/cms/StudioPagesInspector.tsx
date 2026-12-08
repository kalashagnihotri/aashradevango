'use client'

import { useState, type ReactNode } from 'react'
import { Image as ImageIcon, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import { illustrations } from '@/content/assets'
import { bundledImages, densities, imageCrops, interiorLayouts } from './types'
import {
  linkProblem, newRowID, sectionLibrary, studioImageUrl,
  type StudioAction, type StudioDraft, type StudioImage, type StudioMedia, type StudioSection, type StudioSummary,
} from './StudioPagesData'
import { SearchResultPreview } from './SearchResultPreview'
import { StaffDisclosure } from './StaffDisclosure'
import styles from './StudioPages.module.css'

export const studioTabs = ['Content','Layout','Appearance','Media','Motion','Advanced'] as const
export type StudioTab = typeof studioTabs[number]
type Options = readonly (string | readonly [string, string])[]
type Update<T> = (patch: Partial<T>, group?: string) => void
const titleCase = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)
const hint = (text: string) => <small className={styles.hint}>{text}</small>

function Field({ label, children, note }: {label:string; children:ReactNode; note?:string}) {
  return <label className={styles.field}><span>{label}</span>{children}{note && hint(note)}</label>
}

function TextField({ label, value, onChange, name, maxLength, required, multiline }: {
  label: string; value?: string | null; onChange: (value: string) => void
  name?: string; maxLength: number; required?: boolean; multiline?: boolean
}) {
  const props = { value:value ?? '', maxLength, required, 'data-editor-field':name, onChange:(event:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>) => onChange(event.target.value) }
  return <Field label={label}>{multiline ? <textarea rows={4} {...props}/> : <input {...props}/>}</Field>
}

function Choice<T extends string>({ label, value, options, fallback, onChange, note, name }: {
  label:string; value?:T | null; options:Options; fallback?:string; onChange:(value:T | null) => void; note?:string; name?:string
}) {
  return <Field label={label} note={note}>
    <select data-editor-field={name} value={value ?? ''} onChange={event => onChange(event.target.value as T || null)}>
      {fallback != null && <option value="">{fallback}</option>}
      {value && !options.some(option => (typeof option === 'string' ? option : option[0]) === value) && <option value={value}>{value} (saved)</option>}
      {options.map(option => {
        const [value, text] = typeof option === 'string' ? [option, titleCase(option)] : option
        return <option key={value} value={value}>{text}</option>
      })}
    </select>
  </Field>
}

function Range({label,value,onChange,min,max,step,unit='',fallback,note}:{
  label:string;value?:number|null;onChange:(value:number|null)=>void;min:number;max:number;step:number;unit?:string;fallback:number;note?:string
}) {
  const current = value ?? fallback
  const [invalid,setInvalid] = useState(false)
  return <div className={styles.range}>
    <div><strong>{label}</strong><button type="button" disabled={value == null} onClick={() => onChange(null)}>Reset</button></div>
    <div className={styles.rangeInputs}>
      <input aria-label={label} type="range" value={current} min={min} max={max} step={step} onChange={event => {
        setInvalid(false)
        onChange(Number(event.target.value))
      }}/>
      <input key={current} defaultValue={current} type="number" aria-label={'Exact ' + label.toLowerCase()} min={min} max={max} step={step}
        aria-invalid={invalid} onChange={() => setInvalid(false)}
        onKeyDown={event => {if (event.key === 'Enter') event.currentTarget.blur()}}
        onBlur={event => {
          const next = event.currentTarget.valueAsNumber
          if (!event.currentTarget.validity.valid || !Number.isFinite(next)) setInvalid(true)
          else if (next !== current) onChange(next)
        }}/>
      {unit && <span>{unit}</span>}
    </div>
    {invalid && <small className={styles.fieldError} role="alert">Use a value from {min} to {max} in steps of {step}.</small>}
    {note && hint(note)}
  </div>
}

function Destination({ label, value, onChange, pages, name }: {
  label:string; value?:string|null; onChange:(value:string) => void; pages:StudioSummary[]; name?:string
}) {
  const problem = linkProblem(value ?? '', pages)
  return <Field label={label}>
    <input value={value ?? ''} maxLength={500} type="text" list="studio-interior-links" placeholder="/page or https://…" aria-invalid={!!problem}
      data-editor-field={name} onChange={event => onChange(event.target.value)}/>
    {problem && <small className={styles.fieldError}>{problem}</small>}
  </Field>
}

function ActionFields({ value, label, onChange, pages, name }: {
  value?:StudioAction|null; label:string; onChange:(value:StudioAction) => void; pages:StudioSummary[]; name:string
}) {
  return <StaffDisclosure className={styles.group} data-editor-group={name} label={label}>
    <TextField label="Button label" name={name} value={value?.label} maxLength={100} onChange={label => onChange({...value,label})}/>
    <Destination label="Button destination" value={value?.href} onChange={href => onChange({...value,href})} pages={pages}/>
  </StaffDisclosure>
}

const bundledOptions = bundledImages.map(url => [
  url, titleCase(illustrations.find(asset => asset.default.url === url)?.slug.replaceAll('-', ' ') ?? url.split('/').at(-1)?.split('.')[0] ?? url),
] as const)

function MediaFields({value,media,onChange}: {value:StudioImage;media:StudioMedia[];onChange:Update<StudioImage>}) {
  const image = studioImageUrl(value)
  const asset = typeof value.asset === 'object' ? value.asset : undefined
  const selectedAsset = typeof value.asset === 'object' ? value.asset?.id : value.asset
  const images = media.filter(item => item.mimeType === 'image/webp')
  const imageOptions = asset && !images.some(item => item.id === asset.id) ? [asset, ...images] : images
  const focalStyle = { objectPosition: ((asset?.focalX ?? value.focalX ?? .5) * 100) + '% ' + ((asset?.focalY ?? value.focalY ?? .5) * 100) + '%' }
  return <>
    <div className={styles.mediaSample}>{image ? <img src={image} alt="" style={focalStyle}/> : <ImageIcon aria-hidden="true" size={28}/>}</div>
    <Field label="Media library image" note="A library asset supplies its own description and focal point.">
      <select data-editor-field="image" value={selectedAsset ?? ''} onChange={event => onChange({asset:imageOptions.find(item => String(item.id) === event.target.value) ?? null})}>
        <option value="">No library image</option>
        {imageOptions.map(item => <option key={item.id} value={item.id}>{item.alt || item.filename}{item.status === 'pending' ? ' · awaiting review' : ''}</option>)}
      </select>
    </Field>
    <a className={styles.inlineLink} href="/admin/collections/media" target="_blank" rel="noreferrer">Open Media Library</a>
    {image && <Choice label="Crop for this placement" value={value.imageCrop} options={imageCrops} fallback="Section default" onChange={imageCrop => onChange({imageCrop})}/>}
    {asset ? <p className={styles.hint}>{asset.alt}{asset.status !== 'approved' && ' · Requires approval before publication.'}</p> : <>
      <Choice label="Bundled image" value={value.image} options={bundledOptions} fallback="No bundled image" onChange={image => onChange({image})}/>
      {value.image && <>
        <TextField label="Image description" value={value.imageAlt} maxLength={240} onChange={imageAlt => onChange({imageAlt},'imageAlt')}/>
        <TextField label="Image caption" value={value.imageCaption} maxLength={400} onChange={imageCaption => onChange({imageCaption},'imageCaption')}/>
        <Range label="Horizontal focal point" value={value.focalX} onChange={focalX => onChange({focalX},'focalX')} min={0} max={1} step={.01} fallback={.5} note="0 is the left edge, 1 is the right edge."/>
        <Range label="Vertical focal point" value={value.focalY} onChange={focalY => onChange({focalY},'focalY')} min={0} max={1} step={.01} fallback={.5} note="0 is the top edge, 1 is the bottom edge."/>
      </>}
    </>}
  </>
}

function VideoFields({value,media,onChange}: {
  value: StudioSection['videoAsset']
  media: StudioMedia[]
  onChange: (asset: StudioMedia | null) => void
}) {
  const asset = typeof value === 'object' ? value : undefined
  const selected = typeof value === 'object' ? value?.id : value
  const videos = media.filter(item => item.mimeType === 'video/mp4')
  const choices = asset && !videos.some(item => item.id === asset.id) ? [asset, ...videos] : videos
  const mediaUrl = asset ? '/admin/collections/media/' + encodeURIComponent(asset.id) : '/admin/collections/media'
  return <StaffDisclosure className={styles.group} data-editor-group="video" label={asset ? 'Section video · attached' : 'Section video'}>
    <Field label="Media library video" note="Use Interaction mode to play the video and open its transcript in the page preview.">
      <select data-editor-field="video" value={selected ?? ''} onChange={event => {
        onChange(choices.find(choice => String(choice.id) === event.target.value) ?? null)
      }}>
        <option value="">No video</option>
        {choices.map(choice => <option key={choice.id} value={choice.id}
          disabled={choice.status === 'withdrawn' || !choice.transcript?.trim()}>
          {choice.alt || choice.filename}{choice.status === 'withdrawn' ? ' · withdrawn' : !choice.transcript?.trim() ? ' · transcript required'
            : choice.status === 'pending' ? ' · awaiting review' : ''}
        </option>)}
      </select>
    </Field>
    <a className={styles.inlineLink} href={mediaUrl} target="_blank" rel="noreferrer">
      {asset ? 'Edit the video and transcript in Media Library' : 'Open Media Library'}
    </a>
  </StaffDisclosure>
}

function EntryFields({section,pages,media,patch}: {
  section:StudioSection;pages:StudioSummary[];media:StudioMedia[];patch:Update<StudioSection>;
}) {
  const entries = section.items
  const usesLink = !['faq','shelter'].includes(section.kind)
  return <details className={styles.group} data-editor-group="items">
    <summary data-editor-field="items">Entries ({entries.length})</summary>
    {entries.map((entry,index) => {
      const row = (update:Partial<typeof entry>, group?:string) => patch({
        items:entries.map(item => item.id === entry.id ? {...item,...update} : item),
      }, group && entry.id + '/' + group)
      function move(offset:number) {
        const items = [...entries]
        items.splice(index + offset, 0, ...items.splice(index, 1))
        patch({items})
      }
      return <details className={styles.group} key={entry.id}>
        <summary>{entry.title || 'Untitled entry'}</summary>
        <div className={styles.buttonRow}>
          <button type="button" disabled={!index} onClick={() => move(-1)} aria-label={'Move ' + entry.title + ' up'}><ChevronUp size={16}/></button>
          <button type="button" disabled={index === entries.length - 1} onClick={() => move(1)} aria-label={'Move ' + entry.title + ' down'}><ChevronDown size={16}/></button>
          <button type="button" onClick={() => {
            if (window.confirm('Remove this entry from the draft?')) patch({items:entries.filter(item => item.id !== entry.id)})
          }} aria-label={'Remove ' + entry.title}><Trash2 size={16}/></button>
        </div>
        <TextField label={section.kind === 'faq' ? 'Question' : 'Entry title'} value={entry.title} required maxLength={220} onChange={title => row({title},'title')}/>
        {section.kind !== 'closing' && <TextField label={section.kind === 'faq' ? 'Answer' : 'Entry text'} value={entry.body} multiline maxLength={8000} onChange={body => row({body},'body')}/>}
        {usesLink && <Destination label="Entry link" value={entry.href} pages={pages} onChange={href => row({href},'href')}/>}
        {section.kind === 'gallery' && <MediaFields value={entry} media={media} onChange={row}/>}
      </details>
    })}
    <button className={styles.add} type="button" disabled={entries.length >= 40} onClick={() => patch({
      items:[...entries,{id:newRowID(),title:section.kind === 'faq' ? 'New question' : 'New entry',body:''}],
    })}><Plus size={16}/> Add entry</button>
  </details>
}

type InspectorProps = {
  draft:StudioDraft; section?:StudioSection; tab:StudioTab; pages:StudioSummary[]
  media:StudioMedia[]; patchPage:Update<StudioDraft>; patchSection:Update<StudioSection>
}

export function StudioInspector({draft,section,tab,pages,media,patchPage,patchSection}:InspectorProps) {
  const pathway = section?.kind === 'pathways'
  const gallery = section?.kind === 'gallery'
  const shelter = section?.kind === 'shelter'
  const canUseMedia = !section || (!pathway && section.kind !== 'closing' && section.kind !== 'faq' && (!gallery || !section.items.length))
  const canUseEntries = section && (section.kind !== 'editorial' || !studioImageUrl(section))
  return <div className={styles.fields}>
    {tab === 'Content' && (!section ? <>
      <TextField label="Page heading" name="title" value={draft.title} required maxLength={220} onChange={title => patchPage({title},'title')}/>
      <TextField label="Introduction" name="intro" value={draft.intro} required multiline maxLength={3000} onChange={intro => patchPage({intro},'intro')}/>
      <TextField label="Text above heading" name="eyebrow" value={draft.eyebrow} maxLength={140} onChange={eyebrow => patchPage({eyebrow},'eyebrow')}/>
      <ActionFields label="Main header button" name="heroPrimary" value={draft.heroPrimary} pages={pages} onChange={heroPrimary => patchPage({heroPrimary},'heroPrimary')}/>
      <ActionFields label="Secondary header button" name="heroSecondary" value={draft.heroSecondary} pages={pages} onChange={heroSecondary => patchPage({heroSecondary},'heroSecondary')}/>
    </> : <>
      <TextField label={pathway ? 'Accessible section label' : 'Section heading'} name="title" value={section.title} required maxLength={220} onChange={title => patchSection({title},'title')}/>
      {!pathway && <>
        <TextField label="Section text" name="body" value={section.body} multiline maxLength={8000} onChange={body => patchSection({body},'body')}/>
        <StaffDisclosure data-editor-group="label" className={styles.group} label="Section link">
          <TextField label="Link label" name="label" value={section.label} maxLength={100} onChange={label => patchSection({label},'label')}/>
          <Destination label="Link destination" value={section.href} pages={pages} onChange={href => patchSection({href},'href')}/>
        </StaffDisclosure>
      </>}
      {canUseEntries && <EntryFields section={section} pages={pages} media={media} patch={patchSection}/>}
    </>)}
    {tab === 'Layout' && (!section ? <>
      <Choice label="Page layout" value={draft.interiorLayout} fallback="Recommended for this page"
        options={interiorLayouts.map(({value,label})=>[value,label])} onChange={interiorLayout => patchPage({interiorLayout})}
        note="Choose how the heading, text and sections are presented."/>
      <Choice label="On-this-page links" value={draft.contentsNavigation} fallback="Automatic on longer pages"
        options={[[ 'show','Show section links' ],[ 'hide','Hide section links' ]]} onChange={contentsNavigation => patchPage({contentsNavigation})}/>
      <Choice label="Header image layout" value={draft.heroVariant} fallback="Section default"
        options={[[ 'threshold','Image beside text' ],[ 'landscape','Image below text' ]]} onChange={heroVariant => patchPage({heroVariant})}/>
      </>
      : <>{!pathway && <>
        <Choice label="Section layout" value={section.variant} fallback="Section default"
          options={studioImageUrl(section) ? ['standard','inset','split','reverse'] : ['standard','inset','split']}
          onChange={variant => patchSection({variant})}/>
        <Choice label="Text alignment" value={section.alignment} fallback="Section default" options={[[ 'start','Left' ],[ 'center','Centered' ]]} onChange={alignment => patchSection({alignment})}/>
        <Choice label="Desktop spacing" value={section.density} fallback="Inherit website spacing" options={densities} onChange={density => patchSection({density})}/>
        <Choice label="Phone spacing" value={section.mobileDensity} fallback="Inherit phone spacing" options={densities} onChange={mobileDensity => patchSection({mobileDensity})}/>
      </>}</>)}
    {tab === 'Appearance' && (section && !pathway
      ? <Choice label="Section background" value={section.surface} fallback="Section default" options={[[ 'mist','Soft background' ],[ 'forest','Forest green' ]]}
        onChange={surface => patchSection({surface})} note="Colors use the website palette."/>
      : <p className={styles.hint}>This section uses the website theme. <a href="/admin/globals/website" target="_blank" rel="noreferrer">Open website settings</a></p>)}
    {tab === 'Media' && <>{canUseMedia && <MediaFields value={section ?? draft} media={media} onChange={section ? patchSection : patchPage}/>}
      {gallery && !!section.items.length && <p className={styles.hint}>Choose each photograph under Content and Entries.</p>}
      {section && <VideoFields value={section.videoAsset} media={media} onChange={videoAsset => patchSection({videoAsset})}/>}
    </>}
    {tab === 'Motion' && section && !pathway && <>
      <Choice label="Motion preset" value={section.motionPreset} fallback="Section default" options={shelter
        ? [['none','Still'],['shelterScene','Shelter scene']]
        : studioImageUrl(section) || (gallery && section.items.length)
          ? [['none','Still'],['headlineAccent','Heading emphasis'],['imageReveal','Image reveal'],['depth','Image movement']]
          : [['none','Still'],['headlineAccent','Heading emphasis']]} onChange={motionPreset => patchSection({motionPreset})}/>
      {['headlineAccent','imageReveal'].includes(section.motionPreset ?? '') && <Range label="Effect duration" value={section.motionDuration}
        onChange={motionDuration => patchSection({motionDuration},'duration')} min={150} max={800} step={10} fallback={650} unit=" ms"/>}
      <p className={styles.hint}>Use Interaction mode and scroll through the section to review supported movement. The visitor’s reduced-motion and website settings apply.</p>
    </>}
    {tab === 'Advanced' && (!section ? <>
      <Field label="Page address"><input readOnly value={draft.path}/></Field>
      <TextField label="Short navigation label" value={draft.breadcrumbLabel} maxLength={70}
        onChange={breadcrumbLabel => patchPage({breadcrumbLabel},'breadcrumbLabel')}/>
      <TextField label="Search description" value={draft.description} multiline maxLength={400} onChange={description => patchPage({description},'description')}/>
      <SearchResultPreview path={draft.path} title={draft.title} description={draft.description?.trim() || draft.intro}/>
      <p className={styles.hint}>Use the CMS record to change the page address and review incoming links.</p>
    </> : <>
      <Field label="Section type"><input readOnly value={sectionLibrary[section.kind][0]}/></Field>
      <Field label="Section identifier"><input readOnly value={section.id}/></Field>
      <p className={styles.hint}>{section.visible === false ? 'Hidden in the draft preview and the next release.' : 'Visible in the draft preview.'}</p>
    </>)}
  </div>
}

export function availableTabs(section?:StudioSection): readonly StudioTab[] {
  if (!section) return studioTabs.filter(tab => tab !== 'Motion')
  if (section.kind === 'pathways') return ['Content','Media','Advanced']
  return studioTabs
}
