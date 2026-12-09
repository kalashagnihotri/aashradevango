'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Monitor } from 'lucide-react'
import { editorDevices } from './editor-devices'
import styles from './editor-preview.module.css'

const previewPath = '/cinematic/homepage?preview=1'
const chapters = [
  { value: 'home', label: 'Start of homepage' },
  { value: 'memories', label: 'Photo collage' },
  { value: 'reel', label: 'Photo reel' },
  { value: 'home-life', label: 'After the reel' },
]

export default function HomepagePreview() {
  const titleID = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [ready, setReady] = useState(false)
  const [device, setDevice] = useState<(typeof editorDevices)[number]['name']>('desktop')
  const [chapter, setChapter] = useState('memories')
  const [area, setArea] = useState({ width: 0, height: 0 })
  const screen = editorDevices.find(item => item.name === device) ?? editorDevices[2]
  const scale = Math.min(1, area.width / screen.width, area.height / screen.height)
  const url = previewPath + '#' + chapter

  useEffect(() => setReady(true), [])

  useEffect(() => {
    if (!open || !viewport.current) return
    close.current?.focus()
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setArea({ width, height })
    })
    observer.observe(viewport.current)
    return () => observer.disconnect()
  }, [open])

  return <>
    <button className={`${styles.action} ${styles.previewAction}`} type="button" disabled={!ready} onClick={() => {
      dialog.current?.showModal()
      setOpen(true)
    }}><Monitor size={17} aria-hidden="true"/> Preview saved homepage</button>
    <dialog className={styles.dialog} ref={dialog} aria-labelledby={titleID} onClose={() => setOpen(false)}
      onKeyDown={event => {
        if (event.key !== 'Escape') return
        event.preventDefault()
        dialog.current?.close()
      }}>
      {open && <div className={styles.previewWindow}>
        <header className={styles.previewHeader}>
          <div>
            <h2 id={titleID}>Homepage preview</h2>
            <p>This shows the saved draft. Save your edits, then reopen to review them here.</p>
          </div>
          <button className={styles.action} ref={close} type="button" onClick={() => dialog.current?.close()}>Close</button>
        </header>
        <div className={styles.toolbar}>
          <div className={styles.deviceButtons} aria-label="Preview device" role="group">
            {editorDevices.map(item => <button key={item.name} type="button" aria-pressed={device === item.name}
              onClick={() => setDevice(item.name)}>{item.label}</button>)}
          </div>
          <label>Jump to
            <select value={chapter} onChange={event => setChapter(event.target.value)}>
              {chapters.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </label>
          <a href={url} target="_blank" rel="noreferrer">Open in new tab</a>
        </div>
        <div className={styles.screenArea} ref={viewport}>
          {scale > 0 && <div className={styles.screen} style={{ width: screen.width * scale, height: screen.height * scale }}>
            <iframe title="Saved homepage draft" key={chapter} src={url} width={screen.width} height={screen.height}
              style={{ transform: `scale(${scale})` }} />
          </div>}
        </div>
      </div>}
    </dialog>
  </>
}
