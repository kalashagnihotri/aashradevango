'use client'

import { useFormFields, useRowLabel } from '@payloadcms/ui'
import type { FormState } from 'payload'
import { brandAssets, logoOptions } from '@/content/assets'
import { isHexColor } from './color'
import { defaultFooter, defaultFooterGroups, defaultHeaderAction, defaultTheme } from './types'
import styles from './settings-preview.module.css'

type SiteLink = { label: string; href: string }
type FooterGroup = { title: string; links: SiteLink[] }

function rows<T>(fields: FormState, path: string, read: (row: string) => T) {
  const field = fields[path]
  const count = field?.rows?.length ?? Number(field?.value ?? 0)
  return Array.from({ length: count }, (_, index) => read(path + '.' + index))
}

function readText(fields: FormState, path: string, fallback = '') {
  const value = fields[path]?.value
  return typeof value === 'string' ? value : fallback
}

function readLinks(fields: FormState, path: string): SiteLink[] {
  return rows(fields, path, row => ({ label:readText(fields,row + '.label'), href:readText(fields,row + '.href') }))
}

function LinkList({ links }: { links: SiteLink[] }) {
  return <ul className={styles.linkList}>{links.map(({label,href},index) => <li key={index}>
    <strong>{label || 'Unnamed link'}</strong><small>{href || 'Choose a destination'}</small>
  </li>)}</ul>
}

export function NavigationPreview() {
  const raw = useFormFields(([fields]) => JSON.stringify({
    navigation:readLinks(fields,'navigation'),
    footer:readText(fields,'footer',defaultFooter),
    logo:readText(fields,'logo'),
    headerAction:fields['headerAction.enabled']?.value === false ? null : {
      label:readText(fields,'headerAction.label') || defaultHeaderAction.label,
      href:readText(fields,'headerAction.href') || defaultHeaderAction.href,
    },
    surface:readText(fields,'theme.surface',defaultTheme.surface),
    ink:readText(fields,'theme.ink',defaultTheme.ink),
    accent:readText(fields,'theme.accent',defaultTheme.accent),
    groups:rows(fields,'footerGroups',row => ({ title:readText(fields,row + '.title'), links:readLinks(fields,row + '.links') })),
  }))
  const {navigation,headerAction,footer,logo,groups,surface,ink,accent} = JSON.parse(raw) as {
    navigation:SiteLink[];headerAction:SiteLink|null;footer:string;logo:string;groups:FooterGroup[];surface:string;ink:string;accent:string
  }
  const selectedLogo = logoOptions.find(option => option.value === logo)
  const logoSrc = selectedLogo && selectedLogo.value !== brandAssets.horizontal
    ? selectedLogo.value
    : brandAssets.websiteIdentity

  return <section className={styles.panel} aria-label="Navigation and footer preview">
    <header>
      <h3>Navigation and footer preview</h3>
      <p>See the logo, link order and destinations as you edit. The preview links are for reference.</p>
    </header>
    <div className={styles.navSample} style={{
      backgroundColor:isHexColor(surface) ? surface : defaultTheme.surface,
      color:isHexColor(ink) ? ink : defaultTheme.ink,
    }}>
      <div><img src={logoSrc} alt="Aashrayalaya Seva Foundation" /><small>{selectedLogo?.label ?? 'Default foundation mark'}</small></div>
      <div>
        <LinkList links={navigation.filter(link=>link.href!==headerAction?.href)}/>
        {headerAction && <div className={styles.actionSample}>
          <strong style={{backgroundColor:isHexColor(accent) ? accent : defaultTheme.accent}}>{headerAction.label}</strong>
          <small>{headerAction.href}</small>
        </div>}
      </div>
    </div>
    <details className={styles.footerSample}>
      <summary>Preview footer</summary>
      <div>
        <p>{footer || 'Add footer text.'}</p>
        <div className={styles.footerGroups}>{(groups.length ? groups : defaultFooterGroups).map((group,index) => <div key={index}>
          <h4>{group.title || 'Untitled link group'}</h4><LinkList links={group.links}/>
        </div>)}</div>
      </div>
    </details>
  </section>
}

export function NavigationRowLabel() {
  const {data,rowNumber} = useRowLabel<{title?:string;label?:string;href?:string}>()
  return <span>{data?.title || data?.label || data?.href || `Entry ${(rowNumber ?? 0) + 1}`}</span>
}

export function SearchPreview() {
  const raw = useFormFields(([fields]) => JSON.stringify({
    path:readText(fields,'path'),
    title:readText(fields,'title'),
    description:readText(fields,'description') || readText(fields,'intro'),
  }))
  const {path,title,description} = JSON.parse(raw)
  return <section className={styles.panel} aria-label="Search preview">
    <header><h3>Search preview</h3><p>Example of how a search result could display this page.</p></header>
    <div className={styles.searchSample}>
      <small>{path || 'Set the page address'}</small>
      <strong>{title || 'Add a page heading'}</strong>
      <p>{description || 'Add a search description.'}</p>
    </div>
  </section>
}
