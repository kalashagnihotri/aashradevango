'use client'

import {useEffect,useRef,useState} from 'react'
import {useRouter} from 'next/navigation'
import {cleanPage} from '@/cms/validate'
import type {PageData, Theme} from '@/cms/types'
import {Hero,Section} from './Content'
import {InteriorContent} from './InteriorContent'
import type {BreadcrumbPage} from './Breadcrumbs'
import {useAppearanceTheme} from './FoundationAppearance'
import styles from './studio-canvas.module.css'

type PreviewSelection = {id: string; field?: string; mode: 'edit'|'interact'; focus: number}

function savedMedia(incoming:Record<string,unknown>, saved?:{image?:string;imageAlt?:string;imageCaption?:string;video?:string;videoCaption?:string;videoTranscript?:string}) {
  const {asset, videoAsset, ...rest} = incoming
  return {
    ...rest,
    ...(asset && saved?.image?.startsWith('/api/media/file/') ? {image:saved.image,imageAlt:saved.imageAlt,imageCaption:saved.imageCaption} : {}),
    ...(videoAsset && saved?.video ? {video:saved.video,videoTranscript:saved.videoTranscript,videoCaption:saved.videoCaption} : {}),
  }
}

export default function LiveContent({page,pages,theme,children}:{page:PageData,pages:BreadcrumbPage[],theme:Theme,children:React.ReactNode}) {
  const router = useRouter()
  const appearance = useAppearanceTheme()
  const [draft,setDraft] = useState<PageData>()
  const [message,setMessage] = useState('')
  const [selection,setSelection] = useState<PreviewSelection>()
  const wrapper = useRef<HTMLDivElement>(null)
  const lastFocus = useRef(0)
  const mode = useRef<PreviewSelection['mode']>('edit')
  const shown = draft ?? page
  const isStudio = !!selection
  const motionRevision = isStudio && JSON.stringify(shown.sections.map(section => [
    section.id,section.motionPreset,section.motionDuration,section.image,section.items?.length,
  ]))

  useEffect(() => {
    const editor = window.parent !== window ? window.parent : window.opener
    if (!editor) return
    const studioParam = new URLSearchParams(location.search).get('studio')
    const channel = window.parent !== window && studioParam && /^[a-f0-9-]{36}$/.test(studioParam) ? studioParam : undefined
    const post = (payload:object) => editor.postMessage({...payload, studio:channel, path:page.path}, location.origin)
    function receive(event:MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== editor) return
      if (channel && event.data?.type === 'studio-page-ready-check' && event.data.channel === channel) {
        post({type:'payload-live-preview',ready:true})
        return
      }
      if (event.data?.type === 'payload-document-event') {
        if (!channel) router.refresh()
        return
      }
      if (event.data?.type !== 'payload-live-preview' || event.data.collectionSlug !== 'pages' || !event.data.data) return
      const data = event.data.data
      if (data.path !== page.path) return
      const studio = event.data.studio
      if (channel) {
        if (studio?.channel !== channel || !Number.isSafeInteger(studio.sequence) || !Number.isSafeInteger(studio.focus)
          || typeof studio.id !== 'string' || studio.id.length > 100 || (studio.field != null && (typeof studio.field !== 'string' || studio.field.length > 50))
          || !['edit','interact'].includes(studio.mode)) return
        mode.current = studio.mode
        setSelection({ id:studio.id, field:studio.field, mode:studio.mode, focus:studio.focus })
      }
      try {
        const sections = Array.isArray(data.sections) ? data.sections.map((section:Record<string,unknown>) => ({
          ...(channel ? section : savedMedia(section, page.sections.find(p => p.id === section.id))),
          items:section.items === 0 ? [] : section.items,
        })) : []
        const sanitized = cleanPage({...page,...(channel ? data : savedMedia(data,page)),sections},true,!channel)
        setDraft(sanitized)
        setMessage('')
        if (channel) post({type:'studio-page-result', sequence:studio.sequence, ok:true})
      } catch {
        const error = 'Finish editing the required fields to update this preview.'
        setMessage(error)
        if (channel) post({type:'studio-page-result', sequence:studio.sequence, ok:false})
      }
    }
    function handleClick(event:MouseEvent) {
      if (!channel || !(event.target instanceof Element)) return
      const target = event.target.closest<HTMLElement>('[data-studio-section]')
      const anchor = event.target.closest<HTMLAnchorElement>('a[href]')
      if (anchor && (mode.current === 'edit' || !anchor.getAttribute('href')?.startsWith('#'))) event.preventDefault()
      if (mode.current !== 'edit' || !target?.dataset.studioSection) return
      event.preventDefault()
      event.stopPropagation()
      const field = event.target.closest<HTMLElement>('[data-studio-field]')?.dataset.studioField
      post({type:'studio-page-selection', id:target.dataset.studioSection, field})
    }
    function handleSubmit(event:SubmitEvent) {
      if (channel) event.preventDefault()
    }
    window.addEventListener('message',receive)
    window.addEventListener('click',handleClick,true)
    window.addEventListener('auxclick',handleClick,true)
    window.addEventListener('submit',handleSubmit,true)
    post({type:'payload-live-preview',ready:true})
    return () => {
      window.removeEventListener('message',receive)
      window.removeEventListener('click',handleClick,true)
      window.removeEventListener('auxclick',handleClick,true)
      window.removeEventListener('submit',handleSubmit,true)
    }
  },[page,router])

  useEffect(() => {
    if (!selection) return
    const targets = wrapper.current?.querySelectorAll<HTMLElement>('[data-studio-section]')
    let current:HTMLElement|undefined
    targets?.forEach(target => {
      target.removeAttribute('data-studio-selected')
      if (target.dataset.studioSection === selection.id) current = target
    })
    wrapper.current?.querySelector('[data-studio-selected-field]')?.removeAttribute('data-studio-selected-field')
    if (selection.mode === 'edit') {
      current?.setAttribute('data-studio-selected','')
      if (selection.field) [...(current?.querySelectorAll<HTMLElement>('[data-studio-field]') ?? [])]
        .find(element => element.dataset.studioField === selection.field)?.setAttribute('data-studio-selected-field','')
    }
    if (selection.focus !== lastFocus.current) {
      lastFocus.current = selection.focus
      current?.scrollIntoView({block:'start',behavior:'instant'})
    }
  },[selection,draft])

  useEffect(() => {
    if (motionRevision) wrapper.current?.closest('.foundation')?.dispatchEvent(new Event('studio-page-motion'))
  },[motionRevision])

  const effectiveTheme = appearance ?? theme
  const content = <>
    {shown.hidden && <p role="status" className="draft">Hidden in this draft. Visitors will see Page unavailable after publishing.</p>}
    {message && <p role="status" className="draft">{message}</p>}
    {shown.path === '/' ? <>
      <Hero page={shown} home studio={!!selection}/>
      {children}
      {shown.sections.map((section,i) => <Section key={section.id || i} s={section} theme={effectiveTheme} studioId={selection ? section.id : undefined}/>)}
    </> : <InteriorContent page={shown} pages={pages} theme={effectiveTheme} studio={!!selection}>{children}</InteriorContent>}
  </>
  return selection ? <div ref={wrapper} className={styles.canvas} data-studio-mode={selection.mode}>{content}</div> : content
}
