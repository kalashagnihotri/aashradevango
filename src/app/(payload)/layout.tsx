import { RootLayout, handleServerFunctions } from '@payloadcms/next/layouts'
import type { ServerFunctionClient } from 'payload'
import type { ReactNode } from 'react'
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
  return <RootLayout config={config} importMap={importMap} serverFunction={serverFunction}>{children}</RootLayout>
}
