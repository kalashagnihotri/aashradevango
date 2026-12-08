'use client'

import { ArrowLeft, Maximize2, Redo2, Undo2 } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { editorDevices } from './editor-devices'
import { StudioCinematicInspector, studioCards, type EditableScene } from './StudioCinematicInspector'
import { StudioMotionTimeline } from './StudioMotionTimeline'
import { chapterKeys, cinematicDefaults, studioDraftSchema, studioValidationMessage, type StudioAsset, type StudioDraft } from './studio-cinematic-model'
import { useStudioDraft } from './useStudioDraft'
import styles from './studio-cinematic.module.css'

const previewUrl = '/cinematic/homepage?preview=1&studio=1'
const states = {saving:'Saving draft…',saved:'Draft saved',unsaved:'Unsaved changes',invalid:'Check draft fields',error:'Save failed',conflict:'Newer draft available'}

export function StudioCinematic({initial,allowPublish}:{
  initial:{draft:StudioDraft;revision:number;release:number|null;assets:StudioAsset[];pages:{path:string;title:string}[]};allowPublish:boolean
}) {
  const draft = useStudioDraft(initial)
  const [scene,setScene] = useState<EditableScene>('home')
  const [card,setCard] = useState<string|null>(null)
  const [device,setDevice] = useState('desktop')
  const [width,setWidth] = useState(1100)
  const [editing,setEditing] = useState(false)
  const [inspect,setInspect] = useState(true)
  const [pane,setPane] = useState<'chapters'|'preview'|'inspector'>('preview')
  const [timeline,setTimeline] = useState(false)
  const [frameStatus,setFrameStatus] = useState('Loading the homepage…')
  const [reload,setReload] = useState(0)
  const [area,setArea] = useState({width:0,height:0})
  const frameName = 'studio-cinematic-' + useId().replace(/[^a-z\d-]/gi,'')
  const preview = useRef<HTMLIFrameElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const data = useRef<HTMLInputElement>(null)
  const frameVersion = useRef(0)
  const ready = useRef(0)
  const scroll = useRef<number|undefined>(undefined)
  const selected = useRef<EditableScene>('home')
  const editingRef = useRef(false)
  const current = draft.current
  const available = studioCards(current).filter(item=>item.enabled!==false).length
  const cardCount = Math.min(available,current.gallery.count ?? available)
  const serialized = JSON.stringify(current)
  const screen = editorDevices.find(item=>item.name === device) ?? editorDevices[2]
  const screenWidth = device === 'custom' ? Math.max(320,Math.min(width,1920)) : screen.width
  const scale = Math.min(1,area.width / screenWidth,area.height / screen.height)

  function selectScene(value:EditableScene) {
    selected.current = value
    setScene(value)
    setPane('inspector')
    setInspect(true)
    if (value !== 'memories' && value !== 'reel') setCard(null)
    const target = value === 'footer' ? 'contact' : value
    const frame = preview.current?.contentWindow
    if (frame) {
      try {
        frame.postMessage({type:'studio-motion-command',action:'scroll'},location.origin)
        frame.location.hash = '#' + target
      } catch { setFrameStatus('Reload the preview to show this chapter.') }
    }
  }
  function editMode(value:boolean) {
    setEditing(value)
    editingRef.current = value
    preview.current?.contentWindow?.postMessage({type:'studio-preview-mode',editing:value},location.origin)
  }
  useEffect(() => {
    if (!viewport.current) return
    const observer = new ResizeObserver(([entry])=>setArea({width:entry.contentRect.width,height:entry.contentRect.height}))
    observer.observe(viewport.current)
    return () => observer.disconnect()
  },[])

  useEffect(() => {
    function focusInspectorField(id: string) {
      requestAnimationFrame(() => {
        const field = document.getElementById(id)
        const group = field?.closest('details')
        if (group) group.open = true
        field?.focus()
      })
    }

    function receive(event:MessageEvent) {
      if (event.origin !== location.origin || event.source !== preview.current?.contentWindow) return
      const packet = event.data
      if (packet?.type === 'studio-preview-ready') {
        if (packet.revision !== frameVersion.current) return
        ready.current = packet.revision
        setFrameStatus('')
        const frame = preview.current?.contentWindow
        frame?.postMessage({type:'studio-preview-mode',editing:editingRef.current},location.origin)
        if (scroll.current !== undefined) frame?.scrollTo(0,scroll.current)
        return
      }
      if (packet?.type !== 'studio-preview-selection') return
      if (packet.chapter === 'footer' || chapterKeys.some(key=>key===packet.chapter)) {
        setScene(packet.chapter)
        selected.current = packet.chapter
        setInspect(true)
        setPane('inspector')
      }
      if (typeof packet.card === 'string') setCard(packet.card)
      if (typeof packet.field === 'string') {
        if (packet.field.startsWith('footer.')) {
          setScene('footer')
          selected.current = 'footer'
          setInspect(true)
        }
        focusInspectorField('studio-' + packet.field)
      }
      if (typeof packet.action === 'string') focusInspectorField('studio-action-' + packet.action)
    }
    window.addEventListener('message',receive)
    return () => window.removeEventListener('message',receive)
  },[])

  useEffect(() => {
    const timer = setTimeout(()=>{
      const parsed = studioDraftSchema.safeParse(JSON.parse(serialized))
      if (!parsed.success) {
        setFrameStatus(studioValidationMessage(parsed.error.issues) + ' The preview shows the last valid draft.')
        return
      }
      if (!form.current || !data.current) return
      const target = selected.current === 'footer' ? 'contact' : selected.current
      const win = preview.current?.contentWindow
      try { scroll.current = win?.location.hash === '#' + target ? win.scrollY : undefined }
      catch { scroll.current = undefined }
      const frame = ++frameVersion.current
      form.current.action = previewUrl + '&frame=' + frame + '#' + target
      data.current.value = serialized
      setFrameStatus('Updating preview…')
      form.current.requestSubmit()
    },420)
    return () => clearTimeout(timer)
  },[serialized,reload])

  return <main className={styles.studio} aria-label="Cinematic homepage editor">
    <header className={styles.header}>
      <div>
        <a className={styles.back} href="/admin/studio/pages"><ArrowLeft size={15} aria-hidden="true"/> Pages</a>
        <h1>Cinematic homepage</h1>
        <p><span className={styles.release}>{initial.release ? 'Live release '+initial.release : 'Unpublished website'}</span>
          <span role="status" data-save={draft.status}>{draft.dirty && draft.status==='saved' ? states.unsaved : states[draft.status]} · Revision {draft.revision}</span>
        </p>
      </div>
      <div className={styles.topActions}>
        <button type="button" className={styles.iconButton} aria-label="Undo" onClick={draft.undo} disabled={!draft.canUndo}><Undo2 size={18}/></button>
        <button type="button" className={styles.iconButton} aria-label="Redo" onClick={draft.redo} disabled={!draft.canRedo}><Redo2 size={18}/></button>
        <a className={styles.button} href="/admin/globals/website/versions">History</a>
        <button type="button" className={styles.button} onClick={draft.save} disabled={!draft.dirty || draft.status==='saving' || !!draft.latest}>Save draft</button>
        {allowPublish && <a className={styles.primary} href="/admin#staff-publication">Review and publish</a>}
      </div>
    </header>
    {draft.issue && <div className={styles.notice} role="alert">
      <p>{draft.issue}</p>
      {draft.latest && <div className={styles.row}>
        <button type="button" className={styles.button} onClick={()=>draft.resolve(false)}>Load revision {draft.latest?.revision}</button>
        <button type="button" className={styles.button} onClick={()=>{
          if (window.confirm('Keep your homepage draft over the newer saved version? The newer version stays in history.')) draft.resolve(true)
        }}>Reapply my draft</button>
      </div>}
    </div>}
    <nav className={styles.narrowPanes} aria-label="Editor panels">
      {(['chapters','preview','inspector'] as const).map(item => <button key={item} type="button" className={styles.button} aria-pressed={pane===item} onClick={()=>{
        if (item==='inspector') setInspect(true)
        setPane(item)
      }}>{item}</button>)}
    </nav>
    <div className={styles.workspace} data-pane={pane}>
      <nav className={styles.outline} aria-label="Homepage structure">
        <h2>Chapters</h2>
        <ul>{cinematicDefaults.chapters.map((section,index) => {
          const id = section.id as EditableScene
          const title = id === 'footer' ? section.name : current.studio.chapters?.[id]?.name ?? section.name
          const gallery = id === 'reel' || id === 'memories'
          return <li key={id}><button type="button" aria-pressed={scene===id} onClick={()=>selectScene(id)}>
            <span>{String(index+1).padStart(2,'0')}</span>{title}
            {gallery && !cardCount && <small>Hidden</small>}
          </button></li>
        })}<li><button type="button" aria-pressed={scene==='footer'} onClick={()=>selectScene('footer')}>Footer</button></li></ul>
        <a href="/admin/globals/website">Website appearance and navigation</a>
      </nav>
      <section className={styles.canvas} aria-label="Actual homepage preview">
        <div className={styles.canvasToolbar}>
          <label>Screen<select aria-label="Screen" value={device} onChange={e=>setDevice(e.target.value)}>
            {editorDevices.map(item=><option key={item.name} value={item.name}>{item.label} · {item.width}px</option>)}
            <option value="custom">Custom width</option>
          </select></label>
          {device==='custom' && <label>Width (px)<input type="number" min="320" max="1920" value={width} onChange={e=>setWidth(Number(e.target.value))}/></label>}
          <div className={styles.row}>
            <button type="button" className={styles.button} aria-pressed={editing} onClick={()=>editMode(!editing)}>Click to edit</button>
            <button type="button" className={`${styles.button} ${styles.inspectorVisibility}`} aria-pressed={inspect} onClick={()=>setInspect(!inspect)}>Inspector</button>
            <button type="button" className={styles.iconButton} aria-label="Fullscreen preview" onClick={()=>void viewport.current?.requestFullscreen().catch(()=>setFrameStatus('Fullscreen is unavailable in this browser.'))}><Maximize2 size={17}/></button>
          </div>
        </div>
        <div className={styles.previewStatus} role="status">{frameStatus || (editing ? 'Click text or a photo card to edit it.' : 'Scroll and interact as a visitor.')}</div>
        <div className={styles.screenArea} ref={viewport}>
          <div className={styles.screen} style={{width:screenWidth*scale,height:screen.height*scale}}>
            <iframe ref={preview} name={frameName} src={previewUrl} title="Actual homepage draft" width={screenWidth} height={screen.height}
              style={{transform:`scale(${scale})`}} onLoad={()=>{
                try {
                  const warning = preview.current?.contentDocument?.querySelector('[data-studio-error] p')?.textContent
                  if (warning) setFrameStatus(warning)
                  else if (ready.current === frameVersion.current) setFrameStatus('')
                } catch { setFrameStatus('The preview could not be reached.') }
              }}/>
          </div>
        </div>
        <form hidden ref={form} method="post" target={frameName} action={previewUrl}>
          <input ref={data} name="draft" type="hidden"/>
        </form>
        <div className={styles.previewActions}>
          <button type="button" className={styles.button} aria-expanded={timeline} onClick={()=>setTimeline(!timeline)}>Animation timeline</button>
          <button type="button" className={styles.button} onClick={()=>setReload(n=>n+1)}>Refresh preview</button>
        </div>
        {timeline && <StudioMotionTimeline previewRef={preview} previewUrl={previewUrl}/>}
      </section>
      {inspect && <StudioCinematicInspector draft={current} change={draft.change} scene={scene} cardID={card} selectCard={setCard} pages={initial.pages} assets={initial.assets} previewScreen={setDevice}/>}
    </div>
  </main>
}
