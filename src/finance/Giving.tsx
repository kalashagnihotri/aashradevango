import {randomUUID} from 'node:crypto'
import {currentGift,cancelMandate,simulatePayment} from './actions'
import {policy} from './service'
import GiftForm from './GiftForm'
import {localDemo} from '@/operations/storage'
export async function Giving({ availablePaths }: { availablePaths: ReadonlySet<string> }) {
  const settings = await policy()
  if (settings.oneTime && availablePaths.has('/donate/result') && availablePaths.has('/donation-policy')) {
    return <GiftForm requestKey={randomUUID()} recurring={settings.recurring}/>
  }
  const message = localDemo() ? 'Test giving is currently closed.' : 'Online giving is currently closed.'
  return <p className="paper-form">{message}{availablePaths.has('/support') && <> <a href="/support">Explore other ways to support the mission.</a></>}</p>
}
export async function Result({ availablePaths }: { availablePaths: ReadonlySet<string> }) {
 const givingAvailable = availablePaths.has('/donate')
 if (!localDemo()) return <section className="paper-form">
   <h2>Giving details unavailable</h2>
   <p>Online giving is currently closed.{givingAvailable && <> <a href="/donate">Check giving availability.</a></>}
     {availablePaths.has('/support') && <> <a href="/support">Explore other ways to help.</a></>}</p>
 </section>
 const g=await currentGift()
 if(!g)return <p className="paper-form">Your private test session is unavailable.{givingAvailable && <> <a href="/donate">Start a test gift.</a></>}</p>
 const captured=g.state==='captured', pending=g.state==='pending'
 return <article className="paper-form receipt"><p className="kicker">Local payment simulator</p><h2>{pending?'Review your test gift':captured?'Test gift acknowledgement':'Payment declined'}</h2>
 <p>{g.donor} · {g.frequency==='monthly'?'Monthly giving':'One-time gift'}</p><strong className="amount">{new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(g.amount/100)}</strong><p>General fund · Domestic test funds</p>
 {pending?<form action={simulatePayment} className="button-row"><button className="primary" name="outcome" value="captured">Simulate success</button><button className="secondary" name="outcome" value="failed">Simulate decline</button></form>:captured?<><p>Receipt ASF-TEST-{g.receipt} · {new Date(g.created_at).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata'})}</p><p>Issued by Aashrayalaya Seva Foundation for a simulated transaction. This acknowledgement has no monetary or tax value.</p>{g.refunded>0&&<p>Refunded ₹{g.refunded/100}</p>}{g.frequency==='monthly'&&<p>Mandate status: {g.mandate}</p>}{g.mandate==='active'&&<form action={cancelMandate}><input type="hidden" name="key" value={randomUUID()}/><button className="secondary">Cancel test mandate</button></form>}<a href="/api/sandbox/receipt">Download acknowledgement</a></>:<p>No receipt was issued.{givingAvailable && <> <a href="/donate">Try another test gift.</a></>}</p>}</article>
}
