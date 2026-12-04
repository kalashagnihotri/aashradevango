'use client'

import {useEffect,useState} from 'react'
import {useRouter} from 'next/navigation'
import {cleanPage} from '@/cms/validate'
import type {PageData, Theme} from '@/cms/types'
import {Hero,Section} from './Content'

export default function LiveContent({page,theme,children}:{page:PageData,theme:Theme,children:React.ReactNode}) {
  const router = useRouter()
  const [draft,setDraft] = useState<PageData>()
  const [message,setMessage] = useState('')
  useEffect(() => {
    const editor = window.parent !== window ? window.parent : window.opener
    if (!editor) return
    function receive(event:MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== editor) return
      if (event.data?.type === 'payload-document-event') {
        router.refresh()
        return
      }
      if (event.data?.type !== 'payload-live-preview' || event.data.collectionSlug !== 'pages' || !event.data.data) return
      try {
        const data = event.data.data
        if (data.path !== page.path) return
        function resolveMedia(incoming:Record<string,unknown>, saved?:{image?:string;imageAlt?:string;imageCaption?:string;video?:string;videoCaption?:string;videoTranscript?:string}) {
          const {asset, videoAsset, ...rest} = incoming
          return {
            ...rest,
            ...(asset && saved?.image?.startsWith('/api/media/file/') ? {image:saved.image,imageAlt:saved.imageAlt,imageCaption:saved.imageCaption} : {}),
            ...(videoAsset && saved?.video ? {video:saved.video,videoTranscript:saved.videoTranscript,videoCaption:saved.videoCaption} : {}),
          }
        }
        const sections = Array.isArray(data.sections) ? data.sections.map((section:Record<string,unknown>) => ({
          ...resolveMedia(section, page.sections.find(p => p.id === section.id)),
          items:section.items === 0 ? [] : section.items,
        })) : []
        setDraft(cleanPage({...page,...resolveMedia(data,page),sections},true,true))
        setMessage('')
      } catch {
        setMessage('Finish editing the required fields to update this preview.')
      }
    }
    window.addEventListener('message',receive)
    editor.postMessage({type:'payload-live-preview',ready:true},location.origin)
    return () => window.removeEventListener('message',receive)
  },[page,router])

  const shown = draft ?? page
  return <>
    {message && <p role="status" className="draft">{message}</p>}
    <Hero page={shown} home={shown.path==='/'}/>
    {children}
    {shown.sections.map((section,i) => <Section key={section.id || i} s={section} theme={theme}/>)}
  </>
}
