import {randomUUID} from 'node:crypto'
import {financeUser} from '@/finance/actions'
import {financePool,transaction} from '@/finance/db'
import {localDemo} from '@/operations/storage'

function cell(value: unknown) {
  const text = String(value ?? '')
  return '"' + (/^[\s]*[=+@-]/.test(text) ? "'" : '') + text.replaceAll('"','""') + '"'
}
export async function GET(request:Request) {
  if (!localDemo() || request.headers.get('sec-fetch-site') === 'cross-site') return new Response(null,{status:404})
  const user = await financeUser()
  if (!user) return new Response(null,{status:403})
  const status = new URL(request.url).searchParams.get('state')
  if (status && !['pending','captured','failed'].includes(status)) return new Response(null,{status:400})
  const rows = await financePool().query(`SELECT id, donor, state, frequency, amount, refunded, mandate, reconciled, created_at
    FROM sandbox.gifts WHERE ($1::text IS NULL OR state=$1) ORDER BY created_at DESC LIMIT 10000`,[status])
  await transaction(c => c.query('INSERT INTO sandbox.exports(id,actor,filter,row_count) VALUES ($1,$2,$3,$4)',[randomUUID(),String(user.id),status || 'all',rows.rowCount]))
  const fields = ['id','donor','state','frequency','amount','refunded','mandate','reconciled','created_at']
  const data = [fields.join(','),...rows.rows.map(row => fields.map(key=>cell(key==='created_at'?row[key].toISOString():row[key])).join(','))].join('\r\n')
  return new Response(data,{headers:{'Content-Type':'text/csv;charset=utf-8','Content-Disposition':'attachment; filename="synthetic-giving-paise.csv"','Cache-Control':'private, no-store'}})
}
