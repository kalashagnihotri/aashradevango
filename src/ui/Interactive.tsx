'use client'
import {useState} from 'react'
import {Plus,Search} from 'lucide-react'
export function Faq({items,studioField}:{items:{title:string,body:string}[];studioField?:string}){
 const [term,setTerm]=useState('')
 const entries=items.filter(i=>(i.title+' '+i.body).toLowerCase().includes(term.toLowerCase()))
 return <div data-studio-field={studioField}>{items.length>3&&<label className="search"><Search size={18}/><input type="search" aria-label="Find a question" placeholder="Find a question" value={term} onChange={e=>setTerm(e.target.value)}/></label>}{entries.map(i=><details key={i.title}><summary>{i.title}<Plus size={18}/></summary><p>{i.body}</p></details>)}{!entries.length&&<p role="status">No matching questions.</p>}</div>
}
export function Preview(){
 return <aside className="draft">Private draft preview · <a href="/admin">Return to administration</a></aside>
}
