import {currentGift} from '@/finance/actions'
export async function GET(){
 const g=await currentGift()
 if(!g||g.state!=='captured')return new Response('Private acknowledgement unavailable',{status:404})
 const receipt=['AASHRAYALAYA SEVA FOUNDATION','Local simulation · Payment acknowledgement','ASF-TEST-'+g.receipt,g.donor,'Amount INR '+g.amount/100,'Refunded INR '+g.refunded/100,'Date '+new Date(g.created_at).toISOString(),'This synthetic receipt has no monetary or tax value.'].join('\n')
 return new Response(receipt,{headers:{'Content-Type':'text/plain;charset=utf-8','Content-Disposition':'attachment; filename="test-acknowledgement.txt"','Cache-Control':'private, no-store'}})
}
