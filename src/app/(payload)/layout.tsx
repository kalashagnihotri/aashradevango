import { RootLayout, handleServerFunctions } from '@payloadcms/next/layouts'
import type { ServerFunctionClient } from 'payload'
import type { ReactNode } from 'react'
import { isVisualPreview } from '@/cms/visual-preview'
import config from '@/payload.config'
import '@payloadcms/next/css'
import './staff.css'
import { importMap } from './admin/importMap'

const serverFunction: ServerFunctionClient = async args => {
  'use server'
  return handleServerFunctions({...args,config,importMap})
}
export const dynamic = 'force-dynamic'
export const metadata = { robots: { index:false,follow:false } }
export default function Layout({children}:{children: ReactNode}) {
  if (isVisualPreview()) return <html lang="en"><body>{children}</body></html>
  return <RootLayout config={config} importMap={importMap} serverFunction={serverFunction}>{children}</RootLayout>
}
