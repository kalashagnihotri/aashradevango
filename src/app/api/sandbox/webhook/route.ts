import {localDemo} from '@/operations/storage'
import {webhook} from '@/finance/service'
export async function POST(req:Request){
 if(!localDemo())return new Response(null,{status:404})
 const reader = req.body?.getReader()
 if (!reader) return new Response(null,{status:400})
 const chunks: Uint8Array[] = []
 let total = 0
 try {
   for (;;) {
     const item = await reader.read()
     if (item.done) break
     total += item.value.byteLength
     if (total > 4000) { await reader.cancel(); return new Response(null,{status:413}) }
     chunks.push(item.value)
   }
 } finally { reader.releaseLock() }
 const body = Buffer.concat(chunks).toString('utf8')
 try{await webhook(body,req.headers.get('x-demo-signature')??'');return Response.json({accepted:true})}
 catch{return Response.json({accepted:false},{status:400})}
}
