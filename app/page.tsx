"use client"
import {useEffect,useRef,useState} from "react"
const cats=["Antipasti e stuzzichini","Piatti principali","Dolci","Bevande"]
const icons=["🧀","🍝","🍰","🥂"]
const hints=["Crostini","Lasagne","Tiramisù","Prosecco"]
const empty=["Chi apre le danze?","Si accettano grandi classici","Qui c’è sempre spazio","Chi pensa al brindisi?"]
const make=(cat:number)=>({cat,dish:"",qty:"",person:"",rev:1,id:crypto.randomUUID()})
type Item=ReturnType<typeof make>
export default function Page(){
 const [items,set]=useState<Item[]>([]),[rows,draft]=useState<Item[]>([]),[name,who]=useState(""),[edit,editing]=useState(false),[busy,lock]=useState(false),[error,fail]=useState(""),[status,info]=useState("Carico il menu…"),[confirm,ask]=useState(false)
 const dialog=useRef<HTMLDialogElement>(null),seq=useRef(0)
 async function refresh(){
  const n=++seq.current
  try{const r=await fetch("/api/menu",{cache:"no-store",signal:AbortSignal.timeout(10000)});const list=await r.json();if(!Array.isArray(list))throw Error()
  if(n===seq.current){set(list);info("")}}catch{if(n===seq.current)info("Menu non aggiornato. Riprovo tra poco.")}
 }
 useEffect(()=>{refresh();const wake=()=>{if(!document.hidden)refresh()};const t=setInterval(wake,12000);document.addEventListener("visibilitychange",wake);return()=>{clearInterval(t);document.removeEventListener("visibilitychange",wake)}},[])
 function open(cat:number,item?:Item){
  let saved="";try{saved=localStorage.nome||""}catch{}
  who(item?.person??saved);editing(!!item);draft([item??make(cat)]);fail("");ask(false);dialog.current?.showModal();dialog.current!.scrollTop=0
 }
 async function save(){
  if(busy)return
  if(!confirm&&(!name.trim()||rows.some(r=>!r.dish.trim())))return fail("Inserisci il nome e cosa porti.")
  lock(true);fail("")
  try{
   const res=await fetch("/api/menu",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:confirm?"remove":edit?"edit":"add",rows:confirm?rows:rows.map(r=>({...r,person:name.trim(),dish:r.dish.trim(),qty:r.qty.trim()}))})})
   if(res.status===409){refresh();return fail("Voce già cambiata. Chiudi e riaprila dal menu aggiornato.")}
   if(!res.ok||!(await res.json()).ok)throw Error()
   if(!edit)try{localStorage.nome=name.trim()}catch{}
   dialog.current?.close();await refresh()
  }catch{fail("Salvataggio non confermato. Controlla la rete e riprova.")}finally{lock(false)}
 }
 return <main><header><small>31 DIC 2026　 /　 CAPODANNO</small><h1>Porto io,<br/><em>porti tu?</em></h1><aside aria-hidden>🥂</aside></header>
 {status&&<p role="status">{status}</p>}
 {cats.map((c,i)=>{const list=items.filter(x=>x.cat===i);return <section key={c}>
 <h2><button onClick={()=>open(i)}><b>{icons[i]}</b>{c}<strong>＋</strong></button></h2>
 {list.map(r=><button className="item" key={r.id} onClick={()=>open(i,r)}><span>{r.dish}{r.qty&&<small> · {r.qty}</small>}</span><small>{r.person}</small>›</button>)}
 {!list.length&&!status&&<button className="empty" onClick={()=>open(i)}>{empty[i]}</button>}</section>})}
 <footer><button className="cta" disabled={busy} onClick={()=>open(0)}>＋　Aggiungi cosa porti</button></footer>
 <dialog ref={dialog} onCancel={e=>{if(busy)e.preventDefault()}} aria-label="Contributo">
 <form onSubmit={e=>{e.preventDefault();save()}}>
 <h2>{confirm?"Eliminare la voce?":edit?"Modifica voce":"Cosa porti?"}<button type="button" disabled={busy} aria-label="Chiudi" onClick={()=>dialog.current?.close()}>×</button></h2>
 {confirm?<p>Vuoi togliere <b>{rows[0].dish}</b> di {rows[0].person} dal menu di tutti?</p>:<>
 <label>Nome<input required maxLength={40} placeholder="Come ti chiami?" value={name} onChange={e=>who(e.target.value)}/></label>
 {rows.map(r=>{const change=(v:Partial<Item>)=>draft(rows.map(x=>x===r?{...x,...v}:x));return <fieldset key={r.id}>
 {rows.length>1&&<button type="button" onClick={()=>draft(rows.filter(x=>x!==r))}>Rimuovi bozza</button>}
 <label>Categoria<select value={r.cat} onChange={e=>change({cat:+e.target.value})}>{cats.map((c,i)=><option key={i} value={i}>{icons[i]} {c}</option>)}</select></label>
 <label>Cosa porti?<input maxLength={90} required placeholder={hints[r.cat]} value={r.dish} onChange={e=>change({dish:e.target.value})}/></label>
 <label>Quantità (facoltativa)<input maxLength={45} placeholder={["12 pezzi","1 teglia","8 porzioni","2 bottiglie"][r.cat]} value={r.qty} onChange={e=>change({qty:e.target.value})}/></label></fieldset>})}
 {!edit&&rows.length<20&&<button type="button" onClick={()=>{draft([...rows,make(0)]);requestAnimationFrame(()=>dialog.current?.querySelector("fieldset:last-of-type")?.scrollIntoView())}}>＋ Aggiungi un’altra cosa</button>}</>}
 {error&&<p role="alert">{error}</p>}
 <button disabled={busy} className="cta">{busy?"Un momento…":confirm?"Sì, elimina":edit?"Salva modifiche":"Aggiungi al menu"}</button>
 {edit&&<button key={String(confirm)} disabled={busy} type="button" onClick={()=>{fail("");ask(!confirm)}}>{confirm?"Annulla":"Elimina"}</button>}
 </form></dialog></main>
}
