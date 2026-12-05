'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { studioDraftSchema, studioValidationMessage, type StudioDraft } from './studio-cinematic-model'

const endpoint = '/api/studio-homepage'
export type DraftState = { past:StudioDraft[]; current:StudioDraft; future:StudioDraft[] }
type SaveStatus = 'saved' | 'unsaved' | 'saving' | 'invalid' | 'error' | 'conflict'
type SavedDraft = { draft:StudioDraft; revision:number }

export function useStudioDraft(initial:SavedDraft) {
  const [history,setHistory] = useState<DraftState>({past:[],current:initial.draft,future:[]})
  const [revision,setRevision] = useState(initial.revision)
  const [persisted,setPersisted] = useState(JSON.stringify(initial.draft))
  const [status,setStatus] = useState<SaveStatus>('saved')
  const [issue,setIssue] = useState('')
  const [latest,setLatest] = useState<SavedDraft>()
  const inFlight = useRef(false)
  const lastGroup = useRef({name:'',time:0})
  const current = history.current
  const serialized = JSON.stringify(current)
  const dirty = serialized !== persisted

  const change = (update:(value:StudioDraft) => StudioDraft,group='') => {
    const now = Date.now()
    const together = !!group && lastGroup.current.name === group && now - lastGroup.current.time < 1100
    lastGroup.current = {name:group,time:now}
    setHistory(old => {
      const next = update(old.current)
      if (JSON.stringify(next) === JSON.stringify(old.current)) return old
      return {past:together ? old.past : [...old.past.slice(-39),old.current],current:next,future:[]}
    })
    if (!latest && !inFlight.current) setStatus('unsaved')
  }

  const undo = () => {
    lastGroup.current = {name:'',time:0}
    setHistory(old => old.past.length
      ? {past:old.past.slice(0,-1),current:old.past.at(-1)!,future:[old.current,...old.future]} : old)
    if (!latest && !inFlight.current) setStatus('unsaved')
  }
  const redo = () => {
    lastGroup.current = {name:'',time:0}
    setHistory(old => old.future.length
      ? {past:[...old.past,old.current],current:old.future[0],future:old.future.slice(1)} : old)
    if (!latest && !inFlight.current) setStatus('unsaved')
  }

  const save = useCallback(async () => {
    if (!dirty || inFlight.current || latest) return
    const parsed = studioDraftSchema.safeParse(current)
    if (!parsed.success) {
      setStatus('invalid')
      setIssue(studioValidationMessage(parsed.error.issues))
      return
    }
    inFlight.current = true
    setStatus('saving')
    setIssue('')
    try {
      const response = await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision,draft:current})})
      const data = await response.json()
      if (response.status === 409) {
        const fresh = await fetch(endpoint)
        if (!fresh.ok) throw new Error('The newer draft could not be loaded. Try again.')
        const document = await fresh.json() as SavedDraft
        setLatest(document)
        setStatus('conflict')
        setIssue('Another editor saved this homepage. Choose which draft to continue from.')
        return
      }
      if (!response.ok) throw new Error(data.errors?.[0]?.message || 'The homepage draft could not be saved. Try again.')
      setRevision(data.revision)
      setPersisted(serialized)
      setStatus('saved')
    } catch (error) {
      setStatus('error')
      setIssue(error instanceof Error ? error.message : 'The homepage draft could not be saved.')
    } finally { inFlight.current = false }
  },[current,dirty,latest,revision,serialized])

  useEffect(() => {
    if (!dirty || latest || status === 'saving' || status === 'error' || status === 'invalid') return
    const timer = setTimeout(() => void save(),1300)
    return () => clearTimeout(timer)
  },[dirty,latest,save,status])

  useEffect(() => {
    if (!dirty) return
    const warn = (event:BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload',warn)
    return () => window.removeEventListener('beforeunload',warn)
  },[dirty])

  const resolve = (keepChanges:boolean) => {
    if (!latest) return
    if (!keepChanges) setHistory(old => ({past:[...old.past.slice(-39),old.current],current:latest.draft,future:[]}))
    setPersisted(JSON.stringify(latest.draft))
    setRevision(latest.revision)
    setLatest(undefined)
    setIssue('')
    setStatus(keepChanges ? 'unsaved' : 'saved')
  }

  return { current,change,undo,redo,save,resolve,issue,latest,revision,status,dirty,canUndo:history.past.length>0,canRedo:history.future.length>0 }
}
