import { Link } from '@payloadcms/ui'
import { sources, type TrafficPeriod, type TrafficReport } from '@/traffic/server'

const date = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const number = new Intl.NumberFormat('en-IN')

function dateLabel(day: string) {
  return date.format(new Date(day))
}

function TrafficRanking({ title, unit, entries }: {
  title: string
  unit: string
  entries: { name: string; count: number; path?: string }[]
}) {
  return <section className="staff-traffic-ranking">
    <h3>{title}</h3>
    {entries.length ? <ol>{entries.map(({ name, count, path }) => <li key={path ?? name}>
      <span>{path ? <Link href={path} prefetch={false}>{name}</Link> : name}</span>
      <strong>{number.format(count)} <small>{unit}</small></strong>
    </li>)}</ol> : <p>No visits recorded for this period.</p>}
  </section>
}

export function WebsiteTraffic({ admin, period, report, titles }: {
  admin: string
  period: TrafficPeriod
  report: TrafficReport | 'disabled' | 'unavailable'
  titles: ReadonlyMap<string, string>
}) {
  const daily = typeof report === 'object' ? report.daily : []
  const max = Math.max(1, ...daily.map(row => row.visits))
  const periodLabel = daily.length ? `${dateLabel(daily[0].day)} – ${dateLabel(daily[daily.length - 1].day)}` : ''
  return <section id="website-traffic" className="staff-dashboard-card staff-traffic" aria-labelledby="website-traffic-title">
    <header className="staff-traffic-heading">
      <div><h2 id="website-traffic-title">Website traffic</h2>
        {periodLabel && <p>{periodLabel} · India time</p>}
      </div>
      {report !== 'disabled' && <nav aria-label="Traffic date range">
        {[7, 30].map(days => <Link key={days} className="staff-secondary"
          href={`${admin}?traffic=${days}#website-traffic`} prefetch={false}
          aria-current={period === days ? 'true' : undefined}>Last {days} days</Link>)}
      </nav>}
    </header>
    {report === 'disabled' ? <p>Traffic tracking is disabled for this deployment.</p>
      : report === 'unavailable' ? <p role="status">Traffic data is temporarily unavailable. Reload the dashboard to try again.</p>
      : <>
        <dl className="staff-traffic-totals">
          <div><dt>Visits</dt><dd>{number.format(report.visits)}</dd></div>
          <div><dt>Page views</dt><dd>{number.format(report.views)}</dd></div>
        </dl>
        {report.views === 0 ? <p>No page views recorded for this period.</p> :
          <div className="staff-traffic-details">
            <section className="staff-traffic-trend">
              <h3>Daily visits</h3>
              <div aria-hidden="true">
                <div className="staff-traffic-chart">
                  <div className="staff-traffic-scale"><span>{number.format(max)}</span><span>0</span></div>
                  <div className="staff-traffic-bars" style={{ gridTemplateColumns: `repeat(${period}, minmax(0, 1fr))` }}>
                    {daily.map(row => <div key={row.day} className="staff-traffic-bar" title={`${dateLabel(row.day)} · ${number.format(row.visits)} visits`}>
                      {row.visits > 0 && <span style={{ height: `${row.visits / max * 100}%` }} />}
                    </div>)}
                  </div>
                  <div className="staff-traffic-axis"><span>{dateLabel(daily[0].day)}</span><span>{dateLabel(daily[daily.length - 1].day)}</span></div>
                </div>
              </div>
              <details className="staff-traffic-table">
                <summary>Daily counts</summary>
                <table aria-label="Daily visits and page views">
                  <thead><tr><th scope="col">Date</th><th scope="col">Visits</th><th scope="col">Page views</th></tr></thead>
                  <tbody>{daily.map(row => {
                    const available = report.firstDay && row.day >= report.firstDay
                    return <tr key={row.day}>
                      <th scope="row"><time dateTime={row.day}>{dateLabel(row.day)}</time></th>
                      <td>{available ? number.format(row.visits) : '—'}</td><td>{available ? number.format(row.views) : '—'}</td>
                    </tr>
                  })}</tbody>
                </table>
              </details>
            </section>
            <div className="staff-traffic-rankings">
              <TrafficRanking title="Top pages" unit="views" entries={report.pages.map(({ path, count }) => ({
                name: titles.get(path) || (path === '/' ? 'Home' : path), count, path: titles.has(path) ? path : undefined,
              }))} />
              <TrafficRanking title="Traffic sources" unit="visits" entries={report.sources.map(({ source, count }) => ({ name: sources[source], count }))} />
            </div>
          </div>}
        <p className="staff-traffic-note">
          {report.firstDay && report.firstDay > daily[0].day ? `Data available from ${dateLabel(report.firstDay)}. ` : ''}
          A visit starts when someone opens the site in a tab or returns after 30 minutes of inactivity. Page views count loads of published pages.
        </p>
      </>}
  </section>
}
