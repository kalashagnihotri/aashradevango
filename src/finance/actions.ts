'use server'
import {cookies,headers} from 'next/headers'
import {redirect} from 'next/navigation'
import {revalidatePath} from 'next/cache'
import {getPayload} from 'payload'
import config from '@payload-config'
import {z} from 'zod'
import {transaction} from './db'
import {order,owned,checkout,financeAction} from './service'
export async function currentGift(){
 const session=(await cookies()).get('foundation-test-gift')?.value
 if(!session||process.env.LOCAL_DEMO!=='true')return null
 const [id,token]=session.split('.')
 try{return await transaction(c=>owned(c,id,token))}catch{return null}
}
export async function createGift(_:string, form:FormData){
 try{
 const rupees=String(form.get('amount'))
 if(!/^[1-9][0-9]{0,5}$/.test(rupees))return 'Enter a whole amount between ₹100 and ₹100,000.'
 const o=await order({requestKey:form.get('key'),amount:Number(rupees)*100,frequency:form.get('frequency'),donor:form.get('donor'),domestic:form.get('domestic')==='on',consent:form.get('consent')==='on',mandateConsent:form.get('mandateConsent')==='on'})
 ;(await cookies()).set('foundation-test-gift',o.id+'.'+o.token,{httpOnly:true,sameSite:'strict',path:'/',maxAge:3600})
 }catch{return 'Check the amount, consent and domestic-source declaration. Giving must be enabled in the sandbox.'}
 redirect('/donate/result')
}
export async function simulatePayment(form:FormData){
 const session=(await cookies()).get('foundation-test-gift')?.value
 if(!session)redirect('/donate')
 const [id,token]=session.split('.')
 await checkout(id,token,z.enum(['captured','failed']).parse(form.get('outcome')))
 revalidatePath('/donate/result')
}
export async function cancelMandate(form:FormData){
 const g=await currentGift()
 if(!g)return
 await financeAction(g.id,'cancel',0,'Synthetic donor',z.uuid().parse(form.get('key')))
 revalidatePath('/donate/result')
}
export async function financeUser(){
 const payload=await getPayload({config})
 const {user}=await payload.auth({headers:await headers()})
 return user&&['admin','finance'].includes(String(user.role))?user:null
}
export async function manageGift(form:FormData){
 const user=await financeUser()
 if(!user)redirect('/admin/login')
 try{
 await financeAction(z.uuid().parse(form.get('gift')),z.enum(['refund','renew','cancel','reconcile']).parse(form.get('action')),Number(form.get('amount'))*100,String(user.id),z.uuid().parse(form.get('key')))
 }catch{redirect('/finance-office?outcome=unavailable')}
 revalidatePath('/finance-office')
 redirect('/finance-office?outcome=saved')
}
