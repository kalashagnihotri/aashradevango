'use client'
import {useActionState,useState} from 'react'
import {createGift} from './actions'
export default function GiftForm({requestKey,recurring}:{requestKey:string,recurring:boolean}){
 const [message,action,pending]=useActionState(createGift,'')
 const [frequency,setFrequency]=useState('once')
 return <form className="paper-form" action={action}><h2>Set up a test gift</h2><p>Use the local payment simulator to explore giving. All amounts are fictional.</p>
 <input type="hidden" name="key" value={requestKey}/>
 <label>Demo supporter<select name="donor"><option>Demo supporter A</option><option>Demo supporter B</option></select></label>
 <label>Amount in rupees<input type="number" inputMode="numeric" name="amount" min="100" max="100000" step="1" defaultValue="500" required/></label>
 <label>Frequency<select name="frequency" value={frequency} onChange={e=>setFrequency(e.target.value)}><option value="once">One time</option>{recurring&&<option value="monthly">Monthly</option>}</select></label>
 <label className="check"><input type="checkbox" required name="domestic"/> This fictional gift is from a domestic Indian source.</label>
 {frequency==='monthly'&&<label className="check"><input name="mandateConsent" type="checkbox" required/> I agree to a simulated monthly mandate, cancellable from the acknowledgement.</label>}
 <label className="check"><input type="checkbox" required name="consent"/> I understand the <a href="/donation-policy">test giving terms</a> and authorise this simulated order.</label>
 <p role="alert">{message}</p><button className="primary" disabled={pending}>{pending?'Preparing…':'Review test gift'}</button></form>
}
