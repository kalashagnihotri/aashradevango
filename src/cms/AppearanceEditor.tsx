'use client'

import { TextField, useField, useFormFields } from '@payloadcms/ui'
import { useEffect, useRef, useState, type ComponentProps, type CSSProperties } from 'react'
import { contrastRatio, isHexColor } from './color'
import { editorDevices } from './editor-devices'
import { defaultTheme, type Theme } from './types'
import styles from './settings-preview.module.css'

const paletteStyles = {
  forest: { heading: '#194c38', band: '#e6eadc' },
  clay: { heading: '#553d31', band: '#efe8dc' },
  ink: { heading: '#293847', band: '#e5eaf0' },
}
const themeKeys = Object.keys(defaultTheme) as (keyof Theme)[]

export function ColorField(props: ComponentProps<typeof TextField>) {
  const color = useField({ path: props.path })
  const defaultColor = defaultTheme[props.field.name as keyof Theme]
  const swatch = isHexColor(color.value) ? color.value : isHexColor(defaultColor) ? defaultColor : '#ffffff'
  return <div className={styles.colorField}>
    <TextField {...props}/>
    <input type="color" aria-label={`Choose ${props.field.name} color`} value={swatch}
      disabled={props.readOnly || color.disabled} onChange={event => color.setValue(event.target.value)} />
  </div>
}

function numberIn(value: unknown, fallback: number, min: number, max: number) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback
}

export function AppearancePreview() {
  const raw = useFormFields(([fields]) => JSON.stringify(Object.fromEntries(
    themeKeys.map(key => [key, fields['theme.' + key]?.value ?? defaultTheme[key]]),
  )))
  const theme = JSON.parse(raw) as Theme
  const [play, setPlay] = useState(0)
  const [showPage,setShowPage] = useState(false)
  const palette = paletteStyles[theme.palette] ?? paletteStyles.forest
  const accent = isHexColor(theme.accent) ? theme.accent : defaultTheme.accent
  const surface = isHexColor(theme.surface) ? theme.surface : defaultTheme.surface
  const ink = isHexColor(theme.ink) ? theme.ink : defaultTheme.ink
  const valid = [theme.accent,theme.surface,theme.ink].every(isHexColor)
  const ratios = [
    { label:'Text on background', value:contrastRatio(ink, surface) },
    { label:'Link on background', value:contrastRatio(accent, surface) },
    { label:'Button text', value:contrastRatio('#ffffff', accent) },
  ]
  const spacing = theme.density === 'compact' ? 12 : theme.density === 'airy' ? 34 : 22
  const duration = numberIn(theme.motionDuration,defaultTheme.motionDuration,150,800)
  const scale = numberIn(theme.headingScale,defaultTheme.headingScale,.95,1.15)
  const style = {
    '--sample-heading':palette.heading,
    '--sample-band':palette.band,
    '--sample-accent':accent,
    '--sample-space':spacing + 'px',
    '--sample-weight':numberIn(theme.headingWeight,defaultTheme.headingWeight,400,700),
    '--sample-title-size':28 * scale + 'px',
    '--sample-display':theme.font === 'humanist' ? 'var(--font-body)' : 'Georgia, serif',
    color:ink, backgroundColor:surface, fontSize:numberIn(theme.bodySize,defaultTheme.bodySize,17,22) + 'px',
  } as CSSProperties
  return <section className={styles.panel} aria-label="Appearance preview">
    <header><h3>Appearance preview</h3><p>See how these settings affect an interior page as you edit.</p></header>
    <div className={styles.appearanceLayout}>
      <div className={styles.example} style={style}>
        <div className={styles.exampleBand}>Aashrayalaya</div>
        <div className={styles.exampleCopy}>
          <h4>A place to belong</h4>
          <p>Free elder care rooted in the community.</p>
          <div className={styles.exampleActions}><span>Learn more</span><u>Our story</u></div>
        </div>
      </div>
      <div>
        <h4>Color contrast</h4>
        <p>{valid ? 'Text and button labels need at least 4.5 to 1.' : 'Use six-digit hex codes. The sample uses a default for any unfinished color.'}</p>
        {valid && <ul className={styles.contrast}>
          {ratios.map(ratio => <li key={ratio.label}>{ratio.label}<strong data-pass={ratio.value >= 4.5}>
            {ratio.value.toFixed(2)} to 1 · {ratio.value >= 4.5 ? 'Pass' : 'Too low'}
          </strong></li>)}
        </ul>}
      </div>
    </div>
    <div className={styles.motionSample}>
      <button type="button" className={styles.quietButton} disabled={theme.motion === 'off'} onClick={() => setPlay(play + 1)}>Play motion sample</button>
      <span>{theme.motion === 'off' ? 'Motion is off.' : `${theme.motion === 'low' ? 'Gentle' : 'Standard'} movement · ${theme.motionDuration} ms base duration`}</span>
      {theme.motion !== 'off' && <span className={styles.motionTrack} aria-hidden="true">
        <span key={play} data-play={play > 0} data-intensity={theme.motion} style={{ animationDuration:duration + 'ms' }}/>
      </span>}
    </div>
    <details className={styles.actualAppearance} onToggle={event => setShowPage(event.currentTarget.open)}>
      <summary>Preview these settings on a website page</summary>
      {showPage && <AppearancePage theme={raw}/>}
    </details>
  </section>
}

function AppearancePage({theme}:{theme:string}) {
  const [pages,setPages] = useState<{title:string;path:string}[]>()
  const [unable,setUnable] = useState(false)
  const [selected,setSelected] = useState('')
  const [device,setDevice] = useState<string>('desktop')
  const [ready,setReady] = useState('')
  const [valid,setValid] = useState(true)
  const [width,setWidth] = useState(0)
  const frame = useRef<HTMLIFrameElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const path = selected || pages?.[0]?.path
  const screen = editorDevices.find(item => item.name === device) ?? editorDevices[2]
  const scale = width ? Math.min(width/screen.width,1) : 1

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams({depth:'0',sort:'path',limit:'500','where[path][not_equals]':'/','select[path]':'true','select[title]':'true'})
    async function loadPages() {
      try {
        const response = await fetch('/api/pages?' + params,{signal:controller.signal})
        if (!response.ok) throw Error('Pages unavailable')
        const {docs} = await response.json() as {docs:{title:string;path:string}[]}
        setPages(docs.filter(page => /^\/[a-z0-9][a-z0-9/-]*$/.test(page.path)))
      } catch {
        if (!controller.signal.aborted) setUnable(true)
      }
    }
    void loadPages()
    return () => controller.abort()
  },[])

  useEffect(() => {
    if (!path) return
    function receive(event:MessageEvent) {
      if (event.origin !== location.origin || event.source !== frame.current?.contentWindow) return
      if (event.data?.type === 'studio-appearance-ready') setReady(path!)
      if (event.data?.type === 'studio-appearance-applied') setValid(event.data.ok === true)
    }
    window.addEventListener('message',receive)
    return () => window.removeEventListener('message',receive)
  },[path])

  useEffect(() => {
    if (path && ready === path) frame.current?.contentWindow?.postMessage({type:'studio-appearance-theme',theme:JSON.parse(theme)},location.origin)
  },[path,ready,theme])

  useEffect(() => {
    const element = viewport.current
    if (!element || !path) return
    const measure = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    measure.observe(element)
    return () => measure.disconnect()
  },[path])

  if (!path) return <p role="status" className={styles.appearanceStatus}>{unable ? 'The page preview could not load.' : pages ? 'Add an interior page to preview its appearance.' : 'Loading pages…'}</p>
  return <>
    <div className={styles.appearanceControls}>
      <label>Website page<select className={styles.quietButton} aria-label="Website page" value={path} onChange={event=>{setReady('');setSelected(event.target.value)}}>
        {pages?.map(page => <option key={page.path} value={page.path}>{page.title}</option>)}
      </select></label>
      <label>Screen<select className={styles.quietButton} aria-label="Appearance preview screen" value={device} onChange={event=>setDevice(event.target.value)}>
        {editorDevices.map(item => <option key={item.name} value={item.name}>{item.label}</option>)}
      </select></label>
    </div>
    <p className={styles.appearanceStatus} role="status">{ready !== path ? 'Loading the page preview…' : valid ? 'Showing the current settings, including unsaved edits.' : 'Complete the color codes and any unfinished settings to update this preview.'}</p>
    <div className={styles.appearanceViewport} ref={viewport}>
      <div style={{width:screen.width*scale,height:screen.height*scale}}>
        <iframe ref={frame} key={path} title="Live website appearance" src={path+'?preview=1&appearance=1'} style={{width:screen.width,height:screen.height,transform:`scale(${scale})`}}/>
      </div>
    </div>
  </>
}
