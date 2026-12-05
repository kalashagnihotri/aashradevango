'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { RefObject } from 'react'
import styles from './studio-motion.module.css'

type Choice = { id: string; label: string }

type MotionState = {
  type: 'studio-motion-state'
  session: number
  scenes: Choice[]
  scene: string
  enabled: boolean
  mode: 'timeline' | 'scroll'
  playing: boolean
  progress: number
  distance: number
  cards: Choice[]
  activeCard: string
  testCard: string
  phases: string[] | null
}

type MotionCommand =
  | { action: 'connect' | 'pause' | 'reset' | 'scroll' }
  | { action: 'select'; scene: string; progress?: number }
  | { action: 'scrub'; progress: number }
  | { action: 'play'; direction: -1 | 1; speed: number }
  | { action: 'speed'; speed: number }
  | { action: 'card'; id: string }

const phaseLabels: Record<string, string[]> = {
  home: ['Opening', 'Push in', 'Dissolve', 'Next chapter', 'Purpose'],
  mission: ['Purpose', 'Hold', 'Gather', 'Gather', 'Next chapter'],
  memories: ['First card', 'Assemble', 'Collage', 'Align', 'Reel'],
  reel: ['Reel opens', 'Browse', 'Browse', 'Handoff', 'Next chapter'],
  'reel-handoff': ['Selected card', 'Expand', 'Incoming chapter', 'Hold', 'Next crop'],
  'home-life': ['Full image', 'Push in', 'Hold', 'Frame', 'Next chapter'],
  values: ['First value', 'Reveal', 'Hold', 'Expand', 'Next chapter'],
  roots: ['Full image', 'Push in', 'Hold', 'Frame', 'Postcard'],
  participate: ['Postcard', 'Hold', 'Hold', 'Hold', 'End'],
}

const samples = [0, 25, 50, 75, 100]

export function StudioMotionTimeline({ previewRef, previewUrl }: {
  previewRef: RefObject<HTMLIFrameElement | null>
  previewUrl: string
}) {
  const heading = useId()
  const rangeId = useId()
  const [state, setState] = useState<MotionState>()
  const [speed, setSpeed] = useState(1)
  const lastState = useRef<MotionState>(undefined)
  const destinationHash = useRef<string>(undefined)

  function send(command: MotionCommand) {
    if (new URL(previewUrl, location.href).origin !== location.origin) return
    previewRef.current?.contentWindow?.postMessage({ type: 'studio-motion-command', ...command }, location.origin)
  }

  useEffect(() => {
    const element = previewRef.current
    const origin = location.origin
    const destination = new URL(previewUrl, location.href)
    if (destination.origin !== origin) return
    let canRestoreProgress = !lastState.current || destinationHash.current === destination.hash
    destinationHash.current = destination.hash
    const post = (command: MotionCommand) => previewRef.current?.contentWindow?.postMessage({
      type: 'studio-motion-command', ...command,
    }, origin)
    function receive(event: MessageEvent<MotionState>) {
      if (event.source !== previewRef.current?.contentWindow || event.origin !== origin || event.data?.type !== 'studio-motion-state') return
      const next = event.data
      const previous = lastState.current
      lastState.current = next
      setState(next)
      if (!previous || previous.session === next.session) return
      if (previous.testCard && next.cards.some(card => card.id === previous.testCard)) post({ action: 'card', id: previous.testCard })
      if (canRestoreProgress && previous.mode === 'timeline' && next.enabled && next.scenes.some(scene => scene.id === previous.scene)) {
        post({ action: 'select', scene: previous.scene, progress: previous.progress })
      }
      canRestoreProgress = true
    }
    const connect = () => post({ action: 'connect' })
    window.addEventListener('message', receive)
    element?.addEventListener('load', connect)
    connect()
    return () => {
      window.removeEventListener('message', receive)
      element?.removeEventListener('load', connect)
    }
  }, [previewRef, previewUrl])

  const percentage = Math.round((state?.progress ?? 0) * 100)
  const enabled = state?.enabled === true
  const canTestHandoff = state?.scene === 'reel' || state?.scene === 'reel-handoff'
  const activeCard = state?.cards.find(card => card.id === state.activeCard)
  const phases = state?.phases ?? phaseLabels[state?.scene ?? 'home']
  const scrub = (value: number) => send({ action: 'scrub', progress: Math.min(1, Math.max(0, value)) })

  return <section className={styles.panel} aria-labelledby={heading}>
    <header className={styles.header}>
      <h3 id={heading}>Animation timeline</h3>
      {state && <label>Scene
        <select aria-label="Scene" value={state.scene} onChange={event => send({ action: 'select', scene: event.target.value })}>
          {state.scenes.map(scene => <option key={scene.id} value={scene.id}>{scene.label}</option>)}
        </select>
      </label>}
    </header>
    {!state && <p role="status">Connecting to the homepage preview…</p>}
    {state && !enabled && <p role="status">This preview uses the static layout. You can read and scroll each chapter.</p>}
    {enabled && <>
      {canTestHandoff && <div className={styles.handoff}>
        <label>Transition card
          <select value={state.testCard} onChange={event => send({ action: 'card', id: event.target.value })}>
            <option value="">Use the reel selection</option>
            {state.cards.map(card => <option key={card.id} value={card.id}>{card.label}</option>)}
          </select>
        </label>
        {state.scene === 'reel' && <button type="button" onClick={() => send({ action: 'select', scene: 'reel-handoff' })}>Preview next chapter</button>}
        {activeCard && <span>Active card · {activeCard.label}</span>}
      </div>}
      <div className={styles.mode} role="group" aria-label="Preview interaction">
        <button type="button" aria-pressed={state.mode === 'timeline'} onClick={() => scrub(state.progress)}>Timeline</button>
        <button type="button" aria-pressed={state.mode === 'scroll'} onClick={() => send({ action: 'scroll' })}>Native scroll</button>
        <span>{state.distance.toLocaleString('en')} px of scrolling</span>
      </div>
      <div className={styles.range}>
        <label htmlFor={rangeId}>Progress</label>
        <input id={rangeId} type="range" min={0} max={100} step={1} value={percentage}
          aria-valuetext={`${percentage}%`} onChange={event => scrub(Number(event.target.value) / 100)} />
        <strong>{percentage}%</strong>
      </div>
      <div className={styles.samples} role="group" aria-label="Timeline key frames">
        {samples.map((point, index) => <button key={point} type="button" onClick={() => scrub(point / 100)} aria-current={percentage === point ? 'step' : undefined}>
          <b>{point}%</b><span>{phases[index]}</span>
        </button>)}
      </div>
      <div className={styles.transport} role="group" aria-label="Playback controls">
        <button type="button" onClick={() => send({ action: 'reset' })}>Reset to start</button>
        <button type="button" onClick={() => state.playing
          ? send({ action: 'pause' }) : send({ action: 'play', direction: 1, speed })}>{state.playing ? 'Pause' : 'Play'}</button>
        <button type="button" onClick={() => send({ action: 'play', direction: -1, speed })}>Play backwards</button>
        <button type="button" onClick={() => scrub(state.progress - .05)}>Back 5%</button>
        <button type="button" onClick={() => scrub(state.progress + .05)}>Forward 5%</button>
        <label>Playback speed
          <select value={speed} onChange={event => {
            const rate = Number(event.target.value)
            setSpeed(rate)
            send({ action: 'speed', speed: rate })
          }}>
            {[.5, 1, 2].map(rate => <option key={rate} value={rate}>{rate}×</option>)}
          </select>
        </label>
      </div>
    </>}
  </section>
}
