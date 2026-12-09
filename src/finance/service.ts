import { hostedTestEnabled, localDemo, type TestEnvironment } from '@/operations/storage'
import {createHash,createHmac,randomUUID,timingSafeEqual} from 'node:crypto'
import {getPayload} from 'payload'
import config from '@payload-config'
import type {PoolClient} from 'pg'
import {z} from 'zod'
import {transaction} from './db'
export const giftInput=z.object({requestKey:z.uuid(),amount:z.number().int().min(10000).max(10000000),frequency:z.enum(['once','monthly']),donor:z.enum(['Demo supporter A','Demo supporter B']),domestic:z.literal(true),consent:z.literal(true),mandateConsent:z.boolean()}).strict().refine(v=>v.frequency!=='monthly'||v.mandateConsent)
export const eventInput=z.object({id:z.uuid(),gift:z.uuid(),kind:z.enum(['captured','failed']),amount:z.number().int(),currency:z.literal('INR')}).strict()
type Event=z.infer<typeof eventInput>
const hash=(s:string)=>createHash('sha256').update(s).digest('hex')
const secret=()=>{if(!process.env.DEMO_WEBHOOK_SECRET)throw Error('Missing simulator secret');return process.env.DEMO_WEBHOOK_SECRET}
export const sign=(data:string)=>createHmac('sha256',secret()).update(data).digest('hex')
export const validSignature=(body:string,signature:string)=>/^[0-9a-f]{64}$/.test(signature)&&timingSafeEqual(Buffer.from(sign(body),'hex'),Buffer.from(signature,'hex'))
export async function policy(scope: TestEnvironment = 'local'){
 if(scope==='hosted')return {oneTime:hostedTestEnabled(),recurring:false}
 if(!localDemo())return {oneTime:false,recurring:false}
 const payload=await getPayload({config})
 const p=await payload.find({collection:'giving-policy',limit:1,depth:0,overrideAccess:true})
 return {oneTime:p.docs[0]?.oneTime===true,recurring:p.docs[0]?.recurring===true}
}
export async function order(input:unknown, scope: TestEnvironment = 'local'){
 const v=giftInput.parse(input), gates=await policy(scope)
 if(!gates.oneTime || (v.frequency==='monthly'&&!gates.recurring))throw Error('Sandbox giving is closed')
 const token=scope==='hosted'
  ? createHmac('sha256',(await config).secret).update('hosted-test-gift:'+v.requestKey).digest('hex')
  : sign('donor:'+v.requestKey)
 return transaction(async c=>{
  await c.query('SELECT pg_advisory_xact_lock(hashtext($1))',[v.requestKey])
  const existing=(await c.query('SELECT * FROM sandbox.gifts WHERE request_key=$1',[v.requestKey])).rows[0]
  if(existing){if(existing.amount!==v.amount||existing.frequency!==v.frequency||existing.donor!==v.donor)throw Error('Order details changed');return {id:existing.id,token}}
  if(scope==='hosted') {
   await c.query("SELECT pg_advisory_xact_lock(hashtext('hosted-test-gift-rate'))")
   const recent=await c.query("SELECT count(*)::int AS total FROM sandbox.gifts WHERE created_at>=now()-interval '1 minute'")
   if(recent.rows[0].total>=24) throw Error('The test simulator is busy. Try again in one minute.')
  }
  const id=randomUUID()
  await c.query('INSERT INTO sandbox.gifts(id,request_key,access_hash,amount,frequency,donor) VALUES ($1,$2,$3,$4,$5,$6)',[id,v.requestKey,hash(token),v.amount,v.frequency,v.donor])
  await c.query('INSERT INTO sandbox.provider(gift,amount) VALUES ($1,$2)',[id,v.amount])
  return {id,token}
 },scope)
}
export async function owned(c:PoolClient,id:string,token:string){
 const g=(await c.query("SELECT * FROM sandbox.gifts WHERE id=$1 AND access_hash=$2 AND created_at >= now() - interval '1 hour' FOR UPDATE",[z.uuid().parse(id),hash(token)])).rows[0]
 if(!g)throw Error('Unknown demo gift')
 return g
}
async function applyEvent(c:PoolClient,e:Event){
 const gift=(await c.query('SELECT * FROM sandbox.gifts WHERE id=$1 FOR UPDATE',[e.gift])).rows[0]
 const provider=(await c.query('SELECT * FROM sandbox.provider WHERE gift=$1',[e.gift])).rows[0]
 if(!gift||!provider||provider.currency!==e.currency||provider.amount!==e.amount||gift.amount!==e.amount)throw Error('Payment mismatch')
 if(await c.query('SELECT 1 FROM sandbox.events WHERE id=$1 AND gift=$2 AND kind=$3',[e.id,e.gift,e.kind]).then(r=>r.rowCount))return
 if(gift.state==='captured'&&e.kind==='failed')return
 if(provider.state!==e.kind)throw Error('Provider verification pending')
 if(gift.state===e.kind)return
 await c.query('INSERT INTO sandbox.events(id,gift,kind,amount,actor) VALUES ($1,$2,$3,$4,$5)',[e.id,e.gift,e.kind,e.amount,'Local payment adapter'])
 await c.query("UPDATE sandbox.gifts SET state=$2, receipt=CASE WHEN $2='captured' THEN COALESCE(receipt,$3::uuid) ELSE NULL END, mandate=CASE WHEN frequency='monthly' AND $2='captured' THEN 'active' ELSE mandate END WHERE id=$1",[e.gift,e.kind,randomUUID()])
}
export async function webhook(raw:string,signature:string){
 if(!validSignature(raw,signature))throw Error('Invalid event signature')
 const e=eventInput.parse(JSON.parse(raw))
 await transaction(c=>applyEvent(c,e))
}
export async function checkout(id:string,token:string,kind:'captured'|'failed',scope: TestEnvironment = 'local'){
 await transaction(async c=>{
  const gift=await owned(c,id,token)
  if(gift.state!=='pending')return
  const provider=(await c.query("UPDATE sandbox.provider SET state=CASE WHEN state='pending' THEN $2 ELSE state END WHERE gift=$1 RETURNING state",[id,kind])).rows[0]
  await applyEvent(c,{id:randomUUID(),gift:id,kind:provider.state,amount:gift.amount,currency:'INR'})
 },scope)
}
export async function financeAction(id:string,action:'refund'|'reconcile'|'renew'|'cancel',amount:number,actor:string,key:string){
 const gates=action==='renew'?await policy():undefined
 await transaction(async c=>{
  const g=(await c.query('SELECT * FROM sandbox.gifts WHERE id=$1 FOR UPDATE',[id])).rows[0]
  if(!g||g.state!=='captured')throw Error('Capture required')
  if((await c.query('SELECT id FROM sandbox.events WHERE id=$1',[key])).rowCount)return
  const p=(await c.query('SELECT * FROM sandbox.provider WHERE gift=$1 FOR UPDATE',[id])).rows[0]
  if(action==='refund'){
   if(!Number.isSafeInteger(amount)||amount<=0||g.refunded+amount>g.amount)throw Error('Refund exceeds remaining amount')
   await c.query('UPDATE sandbox.provider SET refunded=refunded+$2 WHERE gift=$1',[id,amount])
   await c.query('UPDATE sandbox.gifts SET refunded=refunded+$2,reconciled=false WHERE id=$1',[id,amount])
  }else if(action==='reconcile'){
   if(p.state!==g.state||p.amount!==g.amount||p.refunded!==g.refunded)throw Error('Provider totals differ')
   await c.query('UPDATE sandbox.gifts SET reconciled=true WHERE id=$1',[id])
  }else if(action==='cancel'){
   if(g.mandate!=='active')throw Error('Active mandate required')
   await c.query("UPDATE sandbox.gifts SET mandate='cancelled' WHERE id=$1",[id])
  }else{
   if(!gates?.oneTime||!gates.recurring||g.mandate!=='active')throw Error('Recurring giving is closed')
   const child=randomUUID()
   await c.query("INSERT INTO sandbox.gifts(id,request_key,access_hash,donor,amount,frequency,parent) VALUES ($1,$2,$3,$4,$5,'once',$6)",[child,randomUUID(),g.access_hash,g.donor,g.amount,id])
   await c.query("INSERT INTO sandbox.provider(gift,amount,state) VALUES ($1,$2,'captured')",[child,g.amount])
   await applyEvent(c,{id:randomUUID(),gift:child,amount:g.amount,kind:'captured',currency:'INR'})
  }
  await c.query('INSERT INTO sandbox.events(id,gift,kind,amount,actor) VALUES ($1,$2,$3,$4,$5)',[key,id,action,action==='refund'?amount:0,actor])
 })
}
