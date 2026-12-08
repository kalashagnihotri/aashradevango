'use client'

import { ImagePlus, Search } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { bundledStudioPhotos, photoTextLimits, type StudioAsset, type StudioFraming, type StudioPhotoKey } from './studio-cinematic-model'
import styles from './studio-cinematic.module.css'

export type StudioAssetChoice = {asset?:number;photo?:StudioPhotoKey}
const thumbnail = (filename:string) => '/api/media/file/' + encodeURIComponent(filename)

export function StudioMediaPicker({value,onChange,defaultPhoto,initialAssets}:{
  value:StudioAssetChoice;onChange:(value:StudioAssetChoice,asset?:StudioAsset)=>void;defaultPhoto?:StudioPhotoKey;initialAssets:StudioAsset[]
}) {
  const [open,setOpen] = useState(false)
  const [query,setQuery] = useState('')
  const [page,setPage] = useState(1)
  const [library,setLibrary] = useState<{docs:StudioAsset[];hasNextPage:boolean}>()
  const [selected,setSelected] = useState<StudioAsset>()
  const [upload,setUpload] = useState(false)
  const [busy,setBusy] = useState(false)
  const [issue,setIssue] = useState('')
  const [file,setFile] = useState<File>()
  const [filePreview,setFilePreview] = useState<{file:File;url:string}>()
  const [unavailableAsset,setUnavailableAsset] = useState<number>()
  const currentAsset = selected?.id === value.asset ? selected : initialAssets.find(asset => asset.id === value.asset)
  const original = bundledStudioPhotos.find(photo => photo.key === (value.photo ?? defaultPhoto))
  const src = currentAsset ? thumbnail(currentAsset.filename) : value.asset ? undefined : original?.src

  function togglePicker() {
    if (open) {
      setUpload(false)
      setFile(undefined)
    }
    setOpen(!open)
  }

  useEffect(() => {
    if (!file || !open || !upload) return
    const url = URL.createObjectURL(file)
    setFilePreview({file,url})
    return () => URL.revokeObjectURL(url)
  },[file,open,upload])

  useEffect(() => {
    const id = value.asset
    if (!id || currentAsset) return
    const controller = new AbortController()
    const params = new URLSearchParams({depth:'0'})
    for (const field of ['filename','alt','status','width','height','focalX','focalY']) params.set(`select[${field}]`,'true')
    async function loadSelectedAsset() {
      try {
        const response = await fetch(`/api/media/${id}?${params}`,{signal:controller.signal})
        if (!response.ok) throw Error('Photo unavailable')
        const asset = await response.json() as StudioAsset
        if (!asset.filename) throw Error('Photo unavailable')
        setSelected(asset)
      } catch {
        if (!controller.signal.aborted) setUnavailableAsset(id)
      }
    }
    void loadSelectedAsset()
    return () => controller.abort()
  },[currentAsset,value.asset])

  useEffect(() => {
    if (!open) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      const params = new URLSearchParams({'where[mimeType][equals]':'image/webp','where[status][not_equals]':'withdrawn',sort:'-createdAt',limit:'9',page:String(page),depth:'0'})
      for (const field of ['filename','alt','status','width','height','focalX','focalY']) params.set(`select[${field}]`,'true')
      if (query.trim()) params.set('where[alt][like]',query.trim())
      try {
        const response = await fetch('/api/media?' + params,{signal:controller.signal})
        if (!response.ok) throw new Error('The Media Library could not load.')
        setLibrary(await response.json())
      } catch (error) {
        if (!controller.signal.aborted) setIssue(error instanceof Error ? error.message : 'The Media Library could not load.')
      }
    },250)
    return () => { clearTimeout(timer); controller.abort() }
  },[open,page,query])

  function choose(asset:StudioAsset) {
    setSelected(asset)
    onChange({asset:asset.id,photo:value.photo},asset)
    setIssue('')
    setOpen(false)
    setUpload(false)
    setFile(undefined)
  }

  async function uploadPhoto(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const body = new FormData()
    body.set('file',fields.get('photo')!)
    body.set('_payload',JSON.stringify({alt:fields.get('alt'),provenance:fields.get('provenance'),status:'pending'}))
    setBusy(true)
    setIssue('')
    try {
      const response = await fetch('/api/media',{method:'POST',body})
      const result = await response.json()
      if (!response.ok || !result.doc) throw new Error(result.errors?.[0]?.message || 'The photograph could not be uploaded.')
      choose(result.doc)
    } catch (error) { setIssue(error instanceof Error ? error.message : 'The upload failed.') }
    finally { setBusy(false) }
  }

  return <div className={styles.media}>
    {src && <div className={styles.currentMedia}>
      <img src={src} alt={currentAsset?.alt ?? original?.alt ?? ''}/>
      <span>{currentAsset?.alt ?? original?.title}{currentAsset && currentAsset.status !== 'approved' && <small>Approval needed before publication</small>}</span>
    </div>}
    {value.asset && !currentAsset && <p role="status">{unavailableAsset === value.asset ? 'The selected photograph is unavailable.' : 'Loading the selected photograph…'}</p>}
    <button type="button" className={styles.button} aria-expanded={open} onClick={togglePicker}><ImagePlus size={16} aria-hidden="true"/> {open ? 'Close photo picker' : 'Change photograph'}</button>
    {open && <div className={styles.picker}>
      <label><Search size={15} aria-hidden="true"/> Search photos
        <input type="search" value={query} onChange={event => {setQuery(event.target.value);setPage(1)}}/>
      </label>
      <label>Bundled photographs
        <select value={value.asset ? '' : value.photo ?? defaultPhoto ?? ''} onChange={event => {
          const choice = event.target.value as StudioPhotoKey
          if (choice) { onChange({photo:choice === defaultPhoto ? undefined : choice});setOpen(false) }
        }}>
          <option value="" disabled>Select a bundled photo</option>
          {bundledStudioPhotos.map(photo => <option key={photo.key} value={photo.key}>
            {photo.title}{photo.key === defaultPhoto ? ' (original for this slot)' : ''}
          </option>)}
        </select>
      </label>
      {!library && !issue && <p role="status">Loading Media Library…</p>}
      {library?.docs.length === 0 && <p>No photos match this search.</p>}
      <ul className={styles.mediaGrid}>{library?.docs.map(asset => <li key={asset.id}>
        <button type="button" onClick={() => choose(asset)} title={asset.alt}>
          <img src={thumbnail(asset.filename)} alt="" loading="lazy"/><span>{asset.alt}</span>
        </button>
      </li>)}</ul>
      {(page > 1 || library?.hasNextPage) && <div className={styles.row}>
        <button className={styles.button} type="button" disabled={page === 1} onClick={() => setPage(page-1)}>Previous</button>
        <button className={styles.button} type="button" disabled={!library?.hasNextPage} onClick={() => setPage(page+1)}>More photos</button>
      </div>}
      <button type="button" className={styles.button} aria-expanded={upload} onClick={() => {setUpload(!upload);setFile(undefined)}}>Upload a photograph</button>
      {upload && <form className={styles.upload} onSubmit={uploadPhoto}>
        <label>Photo file<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required onChange={event=>setFile(event.target.files?.[0])}/></label>
        {file && filePreview?.file === file && <figure className={styles.uploadPreview}>
          <img src={filePreview.url} alt="Selected file preview"/>
          <figcaption>{file.name}. Upload to see the crop in the homepage draft.</figcaption>
        </figure>}
        <label>Image description<input name="alt" required maxLength={240}/></label>
        <label>Image source<select name="provenance"><option value="photograph">Photograph</option><option value="illustration">Concept illustration</option><option value="identity">Foundation identity</option></select></label>
        <button className={styles.primary} type="submit" disabled={busy}>{busy ? 'Uploading…' : 'Upload and use in draft'}</button>
      </form>}
    </div>}
    {issue && <p role="alert" className={styles.error}>{issue}</p>}
  </div>
}

export function StudioPhotoTextFields({value,onChange}:{
  value:{alt?:string;caption?:string}
  onChange:(update:{alt?:string;caption?:string},field:'alt'|'caption')=>void
}) {
  return <details className={styles.disclosure}>
    <summary>Photo description and caption</summary>
    <div className={styles.fields}>
      <label>Image description<input value={value.alt ?? ''} maxLength={photoTextLimits.alt}
        onChange={event => onChange({alt:event.target.value || undefined},'alt')} /></label>
      <label>Photo caption<input value={value.caption ?? ''} maxLength={photoTextLimits.caption}
        onChange={event => onChange({caption:event.target.value || undefined},'caption')} /></label>
      <p>Leave a field blank to use the photograph’s description or caption.</p>
    </div>
  </details>
}

export function StudioFramingFields({value,onChange,title,defaults={x:.5,y:.5},onScreenChange}:{
  value:StudioFraming;onChange:(value:StudioFraming)=>void;title:string;defaults?:{x:number;y:number};onScreenChange?:(device:string)=>void
}) {
  const [device,setDevice] = useState<'base'|'phone'|'tablet'>('base')
  const inherited = value.focus ?? defaults
  const override = device === 'base' ? value.focus : value.devices?.[device]
  const current = override ?? inherited
  const write = (point:{x:number;y:number}|undefined) => {
    if (device === 'base') onChange({...value,focus:point})
    else onChange({...value,devices:{...value.devices,[device]:point}})
  }
  return <details className={styles.disclosure}>
    <summary>{title}</summary>
    <div>
      <label>Framing applies to<select value={device} onChange={event => {
        const screen = event.target.value as typeof device
        setDevice(screen)
        onScreenChange?.(screen === 'base' ? 'desktop' : screen)
      }}>
        <option value="base">All screens</option><option value="phone">Phone only</option><option value="tablet">Tablet only</option>
      </select></label>
      <p>{override ? 'Custom framing' : 'Inheriting the original framing'}</p>
      {(['x','y'] as const).map(axis => <label key={axis}>{axis === 'x' ? 'Horizontal focal point' : 'Vertical focal point'} (%)
        <input type="number" min="0" max="100" value={Math.round(current[axis]*100)}
          onChange={event => write({...current,[axis]:Math.min(100,Math.max(0,Number(event.target.value))) / 100})}/>
      </label>)}
      <button className={styles.button} disabled={!override} type="button" onClick={() => write(undefined)}>Use inherited framing</button>
    </div>
  </details>
}
