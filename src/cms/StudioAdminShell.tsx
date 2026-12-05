import { DefaultTemplate } from '@payloadcms/next/templates'
import type { AdminViewServerProps } from 'payload'
import type { ReactNode } from 'react'

export function StudioAdminShell({view,children}:{view:AdminViewServerProps;children:ReactNode}) {
  const {initPageResult,params,searchParams,user,viewActions,viewType} = view
  const {req,permissions,locale,visibleEntities} = initPageResult
  return <DefaultTemplate i18n={req.i18n} locale={locale} params={params} payload={req.payload} permissions={permissions} req={req}
    searchParams={searchParams} user={user} viewActions={viewActions} viewType={viewType} visibleEntities={{...visibleEntities}}>
    {children}
  </DefaultTemplate>
}
