import { hostedTestEnabled, localDemo, type TestEnvironment } from '@/operations/storage'
import {Pool, type PoolClient} from 'pg'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
const globals=globalThis as typeof globalThis & {foundationFinance?:Pool}
export function financePool(scope: TestEnvironment = 'local'){
 if (!(scope === 'hosted' ? hostedTestEnabled() : localDemo())) throw Error('Donation simulator disabled')
 return globals.foundationFinance??=new Pool({connectionString:process.env.DATABASE_URL,max:5})
}
export async function initFinance(){
 const pool=financePool()
 await pool.query(await readFile(path.join(process.cwd(),'src/finance/schema.sql'),'utf8'))
}
export async function transaction<T>(f:(client:PoolClient)=>Promise<T>, scope: TestEnvironment = 'local'):Promise<T>{
 const client=await financePool(scope).connect()
 try{await client.query('BEGIN');const result=await f(client);await client.query('COMMIT');return result}
 catch(error){await client.query('ROLLBACK');throw error}finally{client.release()}
}
