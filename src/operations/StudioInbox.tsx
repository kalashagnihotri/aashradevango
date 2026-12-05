import { DefaultTemplate } from '@payloadcms/next/templates'
import { Link } from '@payloadcms/ui'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { notFound } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'
import { label, queues } from './model'
import { inboxQueueLabels, inboxReferencePattern, inboxStatuses, inboxUrl, parseInboxSearch, readInbox, studioInboxPath } from './studio-inbox-data'
import style from './studio-inbox.module.css'

const indiaTime = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })

export default async function StudioInbox({ initPageResult, params, searchParams, user, viewActions, viewType }: AdminViewServerProps) {
  const { req, permissions, locale, visibleEntities } = initPageResult
  const search = parseInboxSearch(searchParams)
  const result = await readInbox(req, permissions, search)
  if (!result) notFound()

  const { filters, referenceError, datesError } = search
  const { counts, rows, total, start, page, pages, viewer } = result
  const admin = req.payload.config.routes.admin
  const path = admin + studioInboxPath
  const invalid = !!(referenceError || datesError)
  const hasFilters = !!(filters.reference || filters.status || filters.assignee || filters.from || filters.to)
  const statusOptions = inboxStatuses(filters.queue ? [filters.queue] : counts.map(queue => queue.kind))
  if (filters.status && !statusOptions.includes(filters.status)) statusOptions.push(filters.status)

  return <DefaultTemplate i18n={req.i18n} locale={locale} params={params} payload={req.payload} permissions={permissions} req={req}
    searchParams={searchParams} user={user} viewActions={viewActions} viewType={viewType} visibleEntities={{ ...visibleEntities }}>
    <main className="staff-main" id="staff-workspace">
      <header className="staff-heading">
        <div><p>Foundation Management</p><h1>Intake inbox</h1></div>
      </header>
      <p className={style.intro}>Fictional intake requests. Open a reference to assign the case, update its status or review its history.</p>

      <nav className={style.queues} aria-label="Intake queues">
        <Link href={inboxUrl(path, filters, { queue: '', page: 1 })} aria-current={!filters.queue ? 'page' : undefined} prefetch={false}>
          All queues {!invalid && <span>{counts.reduce((sum, queue) => sum + queue.total, 0)}</span>}
        </Link>
        {counts.map(({ kind, total }) => <Link key={kind} href={inboxUrl(path, filters, { queue: kind, page: 1 })} aria-current={filters.queue === kind ? 'page' : undefined} prefetch={false}>
          {inboxQueueLabels[kind]} {!invalid && <span>{total}</span>}
        </Link>)}
      </nav>

      <div className={style.panel}>
        <form key={inboxUrl(path, filters, { page: 1 })} action={path} method="get" role="search" aria-label="Filter intake inbox" className={style.filters}>
          {filters.queue && <input type="hidden" name="queue" value={filters.queue} />}
          <label className={style.referenceSearch}>Reference
            <input type="search" name="reference" defaultValue={filters.reference} placeholder="ASF-…" pattern={inboxReferencePattern} maxLength={20}
              autoComplete="off" spellCheck={false} title="Use an ASF reference or a few characters from it."
              aria-invalid={referenceError ? true : undefined} aria-describedby={referenceError ? 'inbox-reference-error' : undefined} />
          </label>
          <label>Status
            <select name="status" defaultValue={filters.status}>
              <option value="">All statuses</option>
              {statusOptions.map(status => <option key={status} value={status}>{label(status)}</option>)}
            </select>
          </label>
          <label>Assignee
            <select name="assignee" defaultValue={filters.assignee}>
              <option value="">Any assignee</option>
              <option value="mine">Assigned to me</option>
              <option value="unassigned">Unassigned</option>
            </select>
          </label>
          <label>Received from (IST)
            <input type="date" name="from" defaultValue={filters.from} max="9999-12-31" aria-invalid={datesError ? true : undefined} aria-describedby={datesError ? 'inbox-dates-error' : undefined} />
          </label>
          <label>Received through (IST)
            <input type="date" name="to" defaultValue={filters.to} max="9999-12-31" aria-invalid={datesError ? true : undefined} aria-describedby={datesError ? 'inbox-dates-error' : undefined} />
          </label>
          <label>Sort by received
            <select name="sort" defaultValue={filters.sort}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </label>
          <div className={style.filterActions}>
            <button type="submit">Apply filters</button>
            {(hasFilters || filters.queue || filters.sort === 'oldest' || invalid) && <Link href={path} prefetch={false}>Clear filters</Link>}
          </div>
          {referenceError && <p className={style.error} id="inbox-reference-error" role="alert">{referenceError}</p>}
          {datesError && <p className={style.error} id="inbox-dates-error" role="alert">{datesError}</p>}
        </form>

        {!invalid && (rows.length ? <>
          <table className={style.table} role="table" aria-label="Intake requests">
            <thead role="rowgroup"><tr role="row">
              <th scope="col" role="columnheader">Reference</th>
              <th scope="col" role="columnheader">Queue</th>
              <th scope="col" role="columnheader">Status</th>
              <th scope="col" role="columnheader">Assignee</th>
              <th scope="col" role="columnheader" aria-sort={filters.sort === 'oldest' ? 'ascending' : 'descending'}>Received (IST)</th>
              <th scope="col" role="columnheader">Case updated (IST)</th>
            </tr></thead>
            <tbody role="rowgroup">{rows.map(row => <tr key={`${row.kind}-${row.id}`} role="row">
              <th scope="row" role="rowheader" className={style.reference}>
                <Link href={`${admin}/collections/${queues[row.kind]}/${encodeURIComponent(row.id)}`} prefetch={false}>
                  {row.reference}<ArrowRight size={14} aria-hidden="true" />
                </Link>
              </th>
              <td className={style.queue} role="cell">{inboxQueueLabels[row.kind]}</td>
              <td className={style.status} role="cell"><span className={style.badge} data-new={row.status === 'new'}>{label(row.status)}</span></td>
              <td className={style.assignee} role="cell">
                <span className={style.compactLabel} aria-hidden="true">Assignee</span>
                {row.assignee == null ? 'Unassigned' : String(row.assignee) === String(viewer) ? 'You' : `Staff ${row.assignee}`}
              </td>
              <td className={style.received} role="cell">
                <span className={style.compactLabel} aria-hidden="true">Received (IST)</span>
                <time dateTime={row.createdAt}>{indiaTime.format(new Date(row.createdAt))}</time>
              </td>
              <td className={style.updated} role="cell">
                <span className={style.compactLabel} aria-hidden="true">Case updated (IST)</span>
                <time dateTime={row.updatedAt}>{indiaTime.format(new Date(row.updatedAt))}</time>
              </td>
            </tr>)}</tbody>
          </table>
          <footer className={style.results}>
            <p>Showing {start + 1}–{start + rows.length} of {total} {total === 1 ? 'request' : 'requests'}</p>
            {pages > 1 && <nav aria-label="Inbox pages">
              {page > 1 && <Link href={inboxUrl(path, filters, { page: page - 1 })} rel="prev" prefetch={false}><ArrowLeft size={16} aria-hidden="true" /> Previous</Link>}
              <span>Page {page} of {pages}</span>
              {page < pages && <Link href={inboxUrl(path, filters, { page: page + 1 })} rel="next" prefetch={false}>Next <ArrowRight size={16} aria-hidden="true" /></Link>}
            </nav>}
          </footer>
        </> : <p className={style.empty}>{hasFilters ? 'No requests match these filters.' : filters.queue ? 'There are no requests in this queue yet.' : 'There are no intake requests yet.'}</p>)}
      </div>
    </main>
  </DefaultTemplate>
}
