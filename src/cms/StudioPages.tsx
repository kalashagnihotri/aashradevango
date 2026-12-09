'use client'

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Copy, Eye, EyeOff, FileText, GripVertical, Image as ImageIcon,
  Maximize, Minimize, Monitor, Plus, Redo2, Search, Smartphone, Tablet, Trash2, Undo2,
} from 'lucide-react'
import { editorDevices } from './editor-devices'
import { pageVisibilityHelp, pageVisibilityLabel } from './page-visibility'
import {
  changes, compareChanges, newRowID, pageVisibilityStatus, readStudioDocument, reapplyChanges, sectionLibrary, studioImageUrl,
  sectionChanges, validateStudioDraft, writeChanges, type StudioDocument, type StudioDraft, type StudioMedia, type StudioSection, type StudioSummary,
} from './StudioPagesData'
import { availableTabs, StudioInspector, type StudioTab } from './StudioPagesInspector'
import styles from './StudioPages.module.css'

const pagesPath = '/admin/studio/pages'
const header = 'header'
const devices = { desktop:Monitor, tablet:Tablet, phone:Smartphone }
const dateFormat = new Intl.DateTimeFormat('en-GB', {dateStyle:'medium',timeZone:'Asia/Kolkata'})

export function StudioPagesCatalog({pages}: {pages:StudioSummary[]}) {
  const [query,setQuery] = useState('')
  const shown = pages.filter(page => (page.title + ' ' + page.path).toLowerCase().includes(query.trim().toLowerCase()))
  return <main className={styles.catalog}>
    <header className={styles.catalogHeader}>
      <div><a className={styles.inlineLink} href="/admin">Studio</a><h1>Pages</h1><p>Choose a page to edit and review in the website preview.</p></div>
      <a className={styles.secondary} href="/admin/collections/pages">Manage page records <ArrowUpRight size={16}/></a>
    </header>
    <label className={styles.search}><Search size={17} aria-hidden="true"/><input type="search" aria-label="Search pages" placeholder="Search by title or page address" value={query} onChange={event => setQuery(event.target.value)}/></label>
    <p className={styles.results} role="status">{shown.length} {shown.length === 1 ? 'page' : 'pages'}</p>
    <ul className={styles.catalogGrid}>{shown.map(page => {
      const href = page.path === '/' ? '/admin/studio/cinematic' : pagesPath + '?page=' + encodeURIComponent(page.id)
      return <li className={styles.catalogItem} key={page.id}>
        <a href={href} className={styles.catalogPage}>
          <span className={styles.thumbnail}>{page.image ? <img src={page.image} alt="" loading="lazy"/> : <FileText aria-hidden="true" size={30}/>}</span>
          <span className={styles.pageLabel}><strong>{page.title}</strong><small>{page.path === '/' ? 'Cinematic homepage' : page.path}</small></span>
          <ArrowRight size={16} aria-hidden="true"/>
        </a>
        <div className={styles.catalogMeta}>
          <span className={styles.badge} data-state={page.status}>{page.status}</span>
          {page.updatedAt && <time dateTime={page.updatedAt}>{dateFormat.format(new Date(page.updatedAt))}</time>}
          <a href={(page.path === '/' ? '/cinematic/homepage' : page.path) + '?preview=1'} target="_blank" rel="noreferrer" aria-label={'Preview saved draft of ' + page.title}>Preview draft</a>
          {page.live && <a href={page.path} target="_blank" rel="noreferrer" aria-label={'View live ' + page.title}>View live <ArrowUpRight size={14}/></a>}
        </div>
      </li>
    })}</ul>
  </main>
}

type Mode = 'edit' | 'interact'
type Pane = 'structure' | 'preview' | 'inspector'
type Device = keyof typeof devices
type SaveState = 'idle' | 'saving' | 'failed'
type PreviewState = 'loading' | 'ready' | 'failed' | 'invalid'
type EntryHistory = {past:StudioDraft[];future:StudioDraft[];group?:string;at:number}
type Selection = {id:string; field?:string; focus:number; tab:StudioTab}
type Conflict = {base:StudioDraft;latest:StudioDocument}

function summarize(value:unknown) {
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (!value) return 'Empty'
  if (Array.isArray(value)) return value.map((section:StudioSection) => section.title).join(', ') || 'No sections'
  if (typeof value === 'object') {
    const item = value as {label?:string;href?:string;alt?:string;filename?:string}
    return [item.label,item.href,item.alt || item.filename].filter(Boolean).join(' · ') || 'Custom setting'
  }
  return String(value)
}

export function StudioPagesEditor({doc,pages,media,channel,publisher}:{
  doc:StudioDocument;pages:StudioSummary[];media:StudioMedia[];channel:string;publisher:boolean
}) {
  const [base,setBase] = useState(doc)
  const [draft,setDraft] = useState(doc.data)
  const draftRef = useRef(doc.data)
  const [history,setHistory] = useState<EntryHistory>({past:[],future:[],at:0})
  const [selection,setSelection] = useState<Selection>({id:header,focus:0,tab:'Content'})
  const [mode,setMode] = useState<Mode>('edit')
  const [pane,setPane] = useState<Pane>('preview')
  const [device,setDevice] = useState<Device>('desktop')
  const [fit,setFit] = useState(true)
  const [fullscreen,setFullscreen] = useState(false)
  const [filter,setFilter] = useState('')
  const [dragged,setDragged] = useState('')
  const [dropTarget,setDropTarget] = useState('')
  const [saveState,setSaveState] = useState<SaveState>('idle')
  const [error,setError] = useState('')
  const [conflict,setConflict] = useState<Conflict>()
  const [previewState,setPreviewState] = useState<PreviewState>('loading')
  const [frameReady,setFrameReady] = useState(0)
  const [interactive,setInteractive] = useState(false)
  const [frameKey,setFrameKey] = useState(0)
  const [space,setSpace] = useState(0)
  const frame = useRef<HTMLIFrameElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLElement>(null)
  const inspector = useRef<HTMLElement>(null)
  const library = useRef<HTMLDialogElement>(null)
  const libraryTitle = useId()
  const visibilityHelpId = useId()
  const seq = useRef(0)
  const latestAck = useRef(0)
  const activeSave = useRef(false)
  const section = draft.sections.find(row => row.id === selection.id)
  const selectedId = section?.id ?? header
  const tabs = availableTabs(section)
  const tab = tabs.includes(selection.tab) ? selection.tab : tabs[0]
  const selectedPage = pages.find(page => page.id === doc.id)
  const preview = doc.data.path + '?preview=1'
  const endpoint = '/api/pages/' + encodeURIComponent(doc.id) + '?depth=1'
  const nativeEditor = '/admin/collections/pages/' + encodeURIComponent(doc.id)
  const dirty = changes(base.data,draft).length > 0
  const validation = dirty ? validateStudioDraft(draft,pages) : ''
  const visibility = pageVisibilityStatus(draft.hidden, !!selectedPage?.live, !!selectedPage?.released)
  const publication = visibility ?? (selectedPage?.live
    ? (dirty || base.revision !== doc.revision || selectedPage.status === 'Draft changes' ? 'Draft changes' : 'Published')
    : 'Unpublished')
  const screen = editorDevices.find(preset => preset.name === device) ?? editorDevices[2]
  const scale = fit && space ? Math.min(1, space / screen.width) : 1

  function setWorkingCopy(next:StudioDraft) {
    draftRef.current = next
    setDraft(next)
  }

  function apply(next:StudioDraft, group?:string) {
    const current = draftRef.current
    const now = Date.now()
    setHistory(old => ({
      past:group && old.group === group && now - old.at < 850 ? old.past : [...old.past.slice(-49),current],
      future:[],group,at:now,
    }))
    setWorkingCopy(next)
    if (saveState === 'failed') setSaveState('idle')
  }

  function undo(redo = false) {
    const from = redo ? history.future : history.past
    const next = from.at(-1)
    if (!next || conflict) return
    const current = draftRef.current
    setHistory({
      past:redo ? [...history.past,current] : history.past.slice(0,-1),
      future:redo ? history.future.slice(0,-1) : [...history.future,current],
      at:0,
    })
    setWorkingCopy(next)
    if (saveState === 'failed') setSaveState('idle')
  }

  const save = useCallback(async () => {
    if (activeSave.current || conflict || validation || !dirty) return
    const attempt = draftRef.current
    if (validateStudioDraft(attempt,pages) || !changes(base.data,attempt).length) return
    activeSave.current = true
    setSaveState('saving')
    setError('')
    try {
      const response = await fetch(endpoint,{
        method:'PATCH',cache:'no-store',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(writeChanges(base.data,attempt,base.revision)),
      })
      if (!response.ok) {
        const failure = await response.json().catch(() => null)
        if (response.status === 409 || response.status >= 500) {
          const latest = await fetch(endpoint,{cache:'no-store'})
          if (latest.ok) {
            const remote = readStudioDocument(await latest.json())
            if (remote.revision !== base.revision) {
              setConflict({base:base.data,latest:remote})
              setSaveState('idle')
              return
            }
          }
        }
        throw new Error(failure?.errors?.[0]?.message || 'The server did not save this draft.')
      }
      const saved = readStudioDocument((await response.json()).doc)
      setBase(saved)
      setWorkingCopy(reapplyChanges(attempt,draftRef.current,saved.data))
      setSaveState('idle')
    } catch (failure) {
      setSaveState('failed')
      setError(failure instanceof Error ? failure.message : 'The network interrupted saving.')
    } finally {
      activeSave.current = false
    }
  },[base,conflict,dirty,endpoint,pages,validation])

  useEffect(() => {
    if (!dirty || validation || saveState !== 'idle' || conflict) return
    const timer = window.setTimeout(() => { void save() },850)
    return () => window.clearTimeout(timer)
  },[dirty,draft,validation,saveState,conflict,save])

  useEffect(() => {
    if (!dirty || !doc.id) return
    const warn = (event:BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload',warn)
    return () => window.removeEventListener('beforeunload',warn)
  },[dirty,doc.id])

  useEffect(() => {
    if (!viewport.current) return
    const observer = new ResizeObserver(([entry]) => setSpace(entry.contentRect.width))
    observer.observe(viewport.current)
    function fullscreenChanged() { setFullscreen(document.fullscreenElement === canvas.current) }
    document.addEventListener('fullscreenchange',fullscreenChanged)
    return () => { observer.disconnect();document.removeEventListener('fullscreenchange',fullscreenChanged) }
  },[])

  useEffect(() => {
    setDevice((previous) => {
      try {
        const stored = sessionStorage.getItem('aashrayalaya-studio-device')
        return stored && stored in devices ? stored as Device : previous
      } catch { return previous }
    })
  },[])

  useEffect(() => {
    function receive(event:MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return
      const message = event.data
      if (!message || message.studio !== channel || message.path !== doc.data.path) return
      if (message.type === 'payload-live-preview' && message.ready === true) setFrameReady(count => count + 1)
      if (message.type === 'studio-page-result' && message.sequence === seq.current) {
        latestAck.current = message.sequence
        setPreviewState(message.ok === true ? 'ready' : 'invalid')
      }
      if (message.type !== 'studio-page-selection' || mode !== 'edit') return
      if (message.id !== header && !draftRef.current.sections.some(row => row.id === message.id && row.visible !== false)) return
      const field = ['title','intro','eyebrow','body','heroPrimary','heroSecondary','image','video','label','items'].includes(message.field) ? message.field as string : undefined
      setSelection(current => ({id:message.id,field,focus:current.focus,tab:field === 'image' || field === 'video' ? 'Media' : 'Content'}))
      setPane('inspector')
    }
    window.addEventListener('message',receive)
    setInteractive(true)
    frame.current?.contentWindow?.postMessage({type:'studio-page-ready-check',channel},location.origin)
    return () => window.removeEventListener('message',receive)
  },[channel,doc.data.path,mode])

  useEffect(() => {
    if (!frameReady) return
    const sequence = ++seq.current
    const delay = window.setTimeout(() => {
      frame.current?.contentWindow?.postMessage({
        type:'payload-live-preview',collectionSlug:'pages',data:draft,
        studio:{channel,sequence,id:selectedId,field:selection.field,mode,focus:selection.focus},
      },location.origin)
    },75)
    const stale = window.setTimeout(() => {if (latestAck.current < sequence) setPreviewState('failed')},3200)
    return () => {
      window.clearTimeout(delay)
      window.clearTimeout(stale)
    }
  },[channel,draft,frameReady,mode,selectedId,selection.field,selection.focus])

  useEffect(() => {
    if (previewState === 'ready' || previewState === 'invalid') return
    const timer = window.setTimeout(() => setPreviewState('failed'),8000)
    return () => window.clearTimeout(timer)
  },[frameKey,previewState])

  useEffect(() => {
    if (!selection.field) return
    const field = selection.field
    const group = inspector.current?.querySelector<HTMLDetailsElement>('[data-editor-group="' + field + '"]')
    if (group) group.open = true
    const target = inspector.current?.querySelector<HTMLElement>('[data-editor-field="' + field + '"]')
    target?.focus({preventScroll:true})
    if (target) target.scrollIntoView({block:'nearest'})
  },[selection])

  function select(id:string, switchPane = false) {
    setSelection(current => ({id,focus:current.focus + 1,tab:'Content'}))
    if (switchPane) setPane('inspector')
  }

  function patchPage(patch:Partial<StudioDraft>,group?:string) {
    apply({...draftRef.current,...patch},group && header + '/' + group)
  }

  function patchSection(patch:Partial<StudioSection>,group?:string) {
    apply({...draftRef.current,sections:draftRef.current.sections.map(row => row.id === selectedId ? {...row,...patch} : row)},
      group && selectedId + '/' + group)
  }

  function reorder(source:string,target:string) {
    if (!source || source === target) return
    const ordered = [...draftRef.current.sections]
    const from = ordered.findIndex(row => row.id === source)
    const to = ordered.findIndex(row => row.id === target)
    if (from < 0 || to < 0) return
    ordered.splice(to,0,...ordered.splice(from,1))
    patchPage({sections:ordered})
  }

  function insert(kind:StudioSection['kind'],duplicate?:StudioSection) {
    if (draftRef.current.sections.length >= 24) return
    const id = newRowID()
    const row:StudioSection = duplicate ? {...duplicate,id,items:duplicate.items.map(item => ({...item,id:newRowID()}))}
      : {id,kind,title:sectionLibrary[kind][0],visible:true,schemaVersion:1,items:[]}
    const items = [...draftRef.current.sections]
    items.splice(items.findIndex(item => item.id === (duplicate?.id ?? selectedId)) + 1,0,row)
    patchPage({sections:items})
    select(id)
    library.current?.close()
  }

  function remove(row:StudioSection) {
    if (!window.confirm('Remove “' + row.title + '” from the draft? You can undo this change from the editor.')) return
    patchPage({sections:draftRef.current.sections.filter(item => item.id !== row.id)})
    if (row.id === selectedId) select(header)
  }

  function reloadPreview() {
    setFrameReady(0)
    setPreviewState('loading')
    setFrameKey(value => value + 1)
  }

  async function toggleFullscreen() {
    if (document.fullscreenElement === canvas.current) {
      await document.exitFullscreen().catch(() => {})
    } else {
      await canvas.current?.requestFullscreen?.().catch(() => {})
    }
  }

  function resolveConflict(reapply:boolean) {
    if (!conflict) return
    const overlap = compareChanges(conflict.base,draftRef.current,conflict.latest.data).filter(item => item.overlap)
    if (reapply && overlap.length && !window.confirm('Replace the newer draft values for ' + overlap.map(item => item.label.toLowerCase()).join(', ') + ' with yours?')) return
    if (!reapply && !window.confirm('Load the latest saved draft and discard your unsaved changes?')) return
    const current = draftRef.current
    setBase(conflict.latest)
    setWorkingCopy(reapply ? reapplyChanges(conflict.base,current,conflict.latest.data) : conflict.latest.data)
    setConflict(undefined)
    setHistory({past:[],future:[],at:0})
    setError('')
    setSaveState('idle')
  }

  const saveLabel = conflict ? 'Revision conflict' : saveState === 'saving' ? 'Saving…' : validation ? 'Unsaved · Check fields'
    : saveState === 'failed' ? 'Save failed' : dirty ? 'Unsaved changes' : 'Saved · Revision ' + base.revision
  const previewLabel = previewState === 'ready' ? 'Live draft preview' : previewState === 'failed' ? 'Preview unavailable'
    : previewState === 'invalid' ? 'Preview shows last valid draft' : 'Connecting to preview…'

  return <main className={styles.editor}>
    <datalist id="studio-interior-links">{pages.map(item => <option key={item.id} value={item.path}>{item.title}</option>)}</datalist>
    <header className={styles.editorHeader}>
      <div className={styles.pageHeading}>
        <a href={pagesPath} onClick={event => {if (dirty && !window.confirm('Leave before the draft has saved?')) event.preventDefault()}}><ArrowLeft size={16}/> Pages</a>
        <h1>{doc.data.title}</h1>
        <span className={styles.badge} data-state={publication}>{publication}</span>
      </div>
      <div className={styles.toolbar}>
        <span className={styles.saveStatus} role="status" data-error={!!conflict || saveState === 'failed'}>{saveLabel}</span>
        <div className={styles.toolGroup} aria-label="Draft history" role="group">
          <button type="button" aria-label="Undo" title="Undo" disabled={!history.past.length || !!conflict} onClick={() => undo()}><Undo2 size={17}/></button>
          <button type="button" aria-label="Redo" title="Redo" disabled={!history.future.length || !!conflict} onClick={() => undo(true)}><Redo2 size={17}/></button>
        </div>
        <button type="button" onClick={() => void save()} disabled={!dirty || !!validation || !!conflict || saveState === 'saving'}>{saveState === 'failed' ? 'Retry save' : 'Save now'}</button>
        <a className={styles.secondary} href={nativeEditor + '/versions'} target="_blank" rel="noreferrer">History</a>
        <a className={styles.secondary} href={nativeEditor} target="_blank" rel="noreferrer">CMS record</a>
        {publisher && <a className={styles.primary} href="/admin" target="_blank" rel="noreferrer">Review publication <ArrowUpRight size={16}/></a>}
      </div>
    </header>
    <div className={styles.pageVisibility}>
      <label><input type="checkbox" aria-describedby={visibilityHelpId} checked={draft.hidden === true} disabled={!interactive}
        onChange={event => patchPage({ hidden: event.target.checked })} /> {pageVisibilityLabel}</label>
      <p id={visibilityHelpId}>{pageVisibilityHelp}</p>
    </div>
    {(validation || error) && <p className={styles.alert} role="alert">{validation || error}</p>}
    {conflict && <div role="alert" className={styles.conflict}>
      <strong>Another editor saved revision {conflict.latest.revision}.</strong>
      <p>Compare the affected fields before reapplying your edits or loading the latest draft.</p>
      <details><summary>Compare changes</summary>
        <dl>{compareChanges(conflict.base,draft,conflict.latest.data).map(item => <div key={item.key}>
          <dt>{item.label}{item.overlap ? ' · Both drafts changed' : ''}</dt>
          <dd>Yours · {item.key === 'sections' ? sectionChanges(conflict.base.sections,draft.sections) : summarize(draft[item.key])}</dd>
          <dd>Latest · {item.key === 'sections' ? sectionChanges(conflict.base.sections,conflict.latest.data.sections) : summarize(conflict.latest.data[item.key])}</dd>
        </div>)}</dl>
      </details>
      <div className={styles.buttonRow}>
        <button type="button" onClick={() => resolveConflict(false)}>Load latest draft</button>
        <button type="button" onClick={() => resolveConflict(true)}>Reapply my edits</button>
      </div>
    </div>}
    <nav className={styles.narrowPanes} aria-label="Editor panels">
      {(['structure','preview','inspector'] as const).map(item => <button type="button" key={item} aria-pressed={pane === item} onClick={() => setPane(item)}>{item}</button>)}
    </nav>
    <div className={styles.workspace} data-pane={pane}>
      <section className={styles.structure} aria-labelledby="studio-structure-title">
        <div className={styles.paneHeader}><h2 id="studio-structure-title">Structure</h2><span>{draft.sections.length + 1}</span></div>
        <label className={styles.search}><Search size={15} aria-hidden="true"/><input type="search" value={filter} onChange={event => setFilter(event.target.value)} aria-label="Find sections" placeholder="Find sections"/></label>
        <ol className={styles.structureList}>
          {(!filter || 'page header'.includes(filter.toLowerCase())) && <li aria-current={selectedId === header ? 'true' : undefined}>
            <button type="button" className={styles.layerSelect} onClick={() => select(header,true)}><FileText size={16}/><span><strong>Page header</strong><small>Heading and introduction</small></span></button>
          </li>}
          {draft.sections.map((row,index) => (!filter || (row.title + ' ' + sectionLibrary[row.kind][0]).toLowerCase().includes(filter.toLowerCase())) && <li key={row.id}
            aria-current={selectedId === row.id ? 'true' : undefined} data-hidden={row.visible === false} data-drop={dropTarget === row.id && dragged !== row.id}
            onDragOver={event => {if (dragged) {event.preventDefault();setDropTarget(row.id)}}}
            onDrop={event => {event.preventDefault();reorder(dragged,row.id);setDropTarget('');setDragged('')}}>
            <div className={styles.layerLine}>
              <span className={styles.grip} draggable title="Drag to reorder" onDragStart={event => {
                event.dataTransfer.setData('text/plain',row.id)
                event.dataTransfer.effectAllowed = 'move'
                setDragged(row.id)
              }} onDragEnd={() => {setDragged('');setDropTarget('')}}><GripVertical size={15} aria-hidden="true"/></span>
              <button className={styles.layerSelect} type="button" onClick={() => select(row.id,true)}>
                <span><strong>{row.title || 'Untitled section'}</strong><small>{sectionLibrary[row.kind][0]}{row.visible === false && ' · Hidden'}</small></span>
              </button>
              <button type="button" className={styles.icon} aria-label={(row.visible === false ? 'Show ' : 'Hide ') + row.title} onClick={() =>
                patchPage({sections:draftRef.current.sections.map(item => item.id === row.id ? {...item,visible:item.visible === false} : item)})}>
                {row.visible === false ? <EyeOff size={17}/> : <Eye size={17}/>}
              </button>
            </div>
            {row.id === selectedId && <div className={styles.layerTools} aria-label={'Actions for ' + row.title} role="group">
              <button type="button" className={styles.icon} title="Move up" aria-label="Move selected section up" disabled={!index} onClick={() => reorder(row.id,draft.sections[index-1].id)}><ArrowUp size={16}/></button>
              <button type="button" className={styles.icon} title="Move down" aria-label="Move selected section down" disabled={index === draft.sections.length-1} onClick={() => reorder(row.id,draft.sections[index+1].id)}><ArrowDown size={16}/></button>
              <button type="button" className={styles.icon} title="Duplicate" aria-label="Duplicate selected section" disabled={draft.sections.length >= 24} onClick={() => insert(row.kind,row)}><Copy size={16}/></button>
              <button type="button" className={styles.icon} title="Remove" aria-label="Remove selected section" onClick={() => remove(row)}><Trash2 size={16}/></button>
            </div>}
          </li>)}
        </ol>
        <button className={styles.add} type="button" disabled={draft.sections.length >= 24} onClick={() => library.current?.showModal()}><Plus size={17}/> Add section</button>
      </section>

      <section className={styles.canvas} ref={canvas} aria-labelledby="studio-canvas-title">
        <div className={styles.paneHeader}><h2 id="studio-canvas-title">Website preview</h2><span role="status">{previewLabel}</span></div>
        <div className={styles.canvasControls}>
          <div className={styles.toolGroup} aria-label="Preview device" role="group">
            {[...editorDevices].reverse().map(item => {
              const Icon = devices[item.name]
              return <button type="button" aria-label={item.label + ' ' + item.width + ' pixels'} title={item.label} aria-pressed={device === item.name} key={item.name} onClick={() => {
                setDevice(item.name)
                try {sessionStorage.setItem('aashrayalaya-studio-device',item.name)} catch { /* The current selection still applies. */ }
              }}><Icon size={17}/></button>
            })}
          </div>
          <span>{screen.width}px</span>
          <button type="button" aria-pressed={fit} onClick={() => setFit(!fit)}>{fit ? 'Fit width' : 'Actual size'}</button>
          <button type="button" aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen preview'} title={fullscreen ? 'Exit fullscreen' : 'Fullscreen preview'} onClick={() => void toggleFullscreen()}>{fullscreen ? <Minimize size={16}/> : <Maximize size={16}/>}</button>
          <a className={styles.icon} href={preview} target="_blank" rel="noreferrer" aria-label="Open saved preview in a new tab" title="Open saved preview"><ArrowUpRight size={17}/></a>
        </div>
        {previewState === 'failed' && <p className={styles.previewProblem}>The preview did not respond. <button type="button" onClick={reloadPreview}>Reload preview</button></p>}
        <div className={styles.viewport} ref={viewport}>
          <div className={styles.device} style={{width:screen.width * scale,height:screen.height * scale} as CSSProperties}>
            <iframe ref={frame} key={frameKey} title="Private website preview" width={screen.width} height={screen.height}
              style={{transform:'scale(' + scale + ')'}} src={preview + '&studio=' + channel}/>
          </div>
        </div>
        <div className={styles.canvasFooter}>
          <div className={styles.toolGroup} role="group" aria-label="Preview mode">
            <button type="button" aria-pressed={mode === 'edit'} onClick={() => setMode('edit')}>Edit</button>
            <button type="button" aria-pressed={mode === 'interact'} onClick={() => setMode('interact')}>Interaction</button>
          </div>
          <span>{mode === 'edit' ? 'Click a section to edit.' : 'Try page controls and motion. Site navigation stays in this preview.'}</span>
        </div>
      </section>

      <aside className={styles.inspector} ref={inspector} aria-labelledby="studio-inspector-title" inert={!interactive}>
        <div className={styles.paneHeader}><h2 id="studio-inspector-title">Inspector</h2></div>
        <div className={styles.inspectorTitle}><span>{section ? sectionLibrary[section.kind][0] : 'Page header'}</span><strong>{section?.title || draft.title}</strong></div>
        <div className={styles.tabs} role="group" aria-label="Inspector settings">
          {tabs.map(item => <button type="button" aria-pressed={tab === item} key={item} onClick={() => setSelection(old => ({...old,tab:item,field:undefined}))}>{item}</button>)}
        </div>
        <StudioInspector key={selectedId + '/' + tab} draft={draft} section={section} tab={tab} pages={pages} media={media} patchPage={patchPage} patchSection={patchSection}/>
      </aside>
    </div>
    <dialog ref={library} className={styles.library} aria-labelledby={libraryTitle}>
      <header><div><h2 id={libraryTitle}>Add a section</h2><p>Choose a layout to place after {section?.title || 'the page header'}.</p></div>
        <button type="button" onClick={() => library.current?.close()}>Close</button></header>
      <ul>{(Object.keys(sectionLibrary) as StudioSection['kind'][]).map(kind => {
        const [name,description] = sectionLibrary[kind]
        const Icon = ['editorial','gallery','shelter','participation'].includes(kind) ? ImageIcon : FileText
        return <li key={kind}><button type="button" onClick={() => insert(kind)}><Icon size={20} aria-hidden="true"/><span><strong>{name}</strong><small>{description}</small></span><Plus size={16}/></button></li>
      })}</ul>
    </dialog>
  </main>
}
