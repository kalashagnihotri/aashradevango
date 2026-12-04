import {redirect} from 'next/navigation'
import {randomUUID} from 'node:crypto'
import {financePool} from '@/finance/db'
import {financeUser,manageGift} from '@/finance/actions'
export const dynamic='force-dynamic'
const money=(p:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(p/100)
export default async function Finance({searchParams}:{searchParams:Promise<Record<string,string>>}){
 const user=await financeUser();if(!user)redirect('/admin/login')
 const query=await searchParams
 const state=['pending','captured','failed'].includes(query.state)?query.state:null
 const pool=financePool()
 const gifts=(await pool.query('SELECT * FROM sandbox.gifts WHERE ($1::text IS NULL OR state=$1) ORDER BY created_at DESC LIMIT 200',[state])).rows
 const totals=(await pool.query("SELECT count(*) AS gifts,coalesce(sum(amount-refunded) FILTER(WHERE state='captured'),0) AS net FROM sandbox.gifts")).rows[0]
 const events=(await pool.query('SELECT kind, actor,created_at FROM sandbox.events ORDER BY created_at DESC LIMIT 20')).rows
 return <main className="office wrap"><a href="/admin">Administration</a><h1>Finance desk</h1><p>Local sandbox · {totals.gifts} orders · Net captured {money(totals.net)}</p><div className="button-row"><a href="/admin/collections/giving-policy">Manage giving availability</a><a href={state ? "/api/sandbox/report?state="+state : "/api/sandbox/report"}>Export synthetic giving CSV</a></div>
 {query.outcome&&<p role="status">{query.outcome==='saved'?'Action recorded.':'The action could not be completed. Check the balance and current status.'}</p>}
 <form><label>Order status <select name="state" defaultValue={state??''}><option value="">All</option>{['pending','captured','failed'].map(s=><option key={s}>{s}</option>)}</select></label><button>Filter</button></form>
 {gifts.length===0&&<p>No matching orders. <a href="/donate">Explore test giving</a>.</p>}
 {gifts.map(g=><article key={g.id}><h2>{g.donor} · {money(g.amount)}</h2><p>{g.state} · {g.frequency} · refunded {money(g.refunded)} · {g.reconciled?'reconciled':'awaiting reconciliation'}</p><small>Order {g.id}</small>
 {g.state==='captured'&&<form action={manageGift}><input type="hidden" name="gift" value={g.id}/><input type="hidden" name="key" value={randomUUID()}/><label>Refund amount (₹) <input name="amount" type="number" min="0" max={(g.amount-g.refunded)/100} step=".01" defaultValue="0"/></label><button name="action" value="refund">Record test refund</button><button name="action" value="reconcile">Reconcile</button>{g.mandate==='active'&&<><button name="action" value="renew">Simulate next monthly charge</button><button name="action" value="cancel">Cancel mandate</button></>}</form>}</article>)}
 <h2>Recent activity</h2>{events.length===0?<p>Payment events will appear here.</p>:<ul>{events.map((e,i)=><li key={i}>{e.kind} · {e.actor} · {new Date(e.created_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})}</li>)}</ul>}</main>
}
