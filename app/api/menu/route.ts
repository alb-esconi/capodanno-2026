import {getDb} from "../../../db";
import {menu} from "../../../db/schema";
import {eq,and,sql} from "drizzle-orm";
export const dynamic="force-dynamic";
export async function GET(){
 return Response.json(await getDb().select().from(menu).orderBy(sql`rowid`),{headers:{"Cache-Control":"no-store"}})
}
export async function POST(req:Request){
 const bad=()=>new Response(null,{status:400});
 if(!req.headers.get("content-type")?.startsWith("application/json")||req.headers.get("sec-fetch-site")==="cross-site")return bad();
 const body=await req.json().catch(()=>null);
 if(!body||!Array.isArray(body.rows)||!body.rows.length||body.rows.length>20)return bad();
 const {rows,action}=body;
 const valid=(v:unknown,n:number)=>typeof v==="string"&&v.length<=n&&v.trim().length>0;
 for(const r of rows)if(!r||!valid(r.id,40)||!valid(r.person,40)||!valid(r.dish,90)||typeof r.qty!=="string"||r.qty.length>45||![0,1,2,3].includes(r.cat))return bad();
 const db=getDb();
 if(action==="add"){
 await db.insert(menu).values(rows.map(({id,person,dish,qty,cat}:typeof menu.$inferSelect)=>({id,person,dish,qty,cat}))).onConflictDoNothing();
 }else{
 const {id,rev,person,dish,qty,cat}=rows[0];
 if(!Number.isInteger(rev)||!["edit","remove"].includes(action))return bad();
 const cond=and(eq(menu.id,id),eq(menu.rev,rev));
 const changes=action==="remove"?await db.delete(menu).where(cond).returning():await db.update(menu).set({person,dish,qty,cat,rev:rev+1}).where(cond).returning();
 if(!changes.length)return new Response(null,{status:409});
 }
 return Response.json({ok:true})
}
