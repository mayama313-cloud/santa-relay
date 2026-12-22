export const config = {
 year:2026, start:'2026-12-01T00:00:00+09:00', end:'2026-12-26T00:00:00+09:00',
 showAfter:true, resetYearly:true, minute:12, day:500, starts:20,
 ttl:90000, firstMs:6000, minMs:5500, maxHouses:8, turnstileSiteKey:''
}
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
export async function api(req,env,now=Date.now(),c=config){
 const path=new URL(req.url).pathname
 const pool=c.resetYearly?String(c.year):'shared'
 const db=(sql,...args)=>env.DB.prepare(sql).bind(...args)
 const state=now<Date.parse(c.start)?'early':now>=Date.parse(c.end)?'ended':'open'
 async function snapshot(){
  const n=state==='ended'&&!c.showAfter?null:
   (await db('SELECT n FROM totals WHERE pool=?',pool).first())?.n??0
  return {n,state,year:c.year,key:c.turnstileSiteKey}
 }
 if(path==='/api/world'&&req.method==='GET')return reply(await snapshot())
 if(req.method!=='POST'||!['/api/start','/api/drop'].includes(path))return reply({},404)
 if(!req.headers.get('content-type')?.startsWith('application/json')||
  (req.headers.has('origin')&&req.headers.get('origin')!==new URL(req.url).origin))return reply({},403)
 const ip=req.headers.get('CF-Connecting-IP')
 if(!ip)return reply({},403)
 const body=await req.json().catch(()=>null)
 if(!body||typeof body!=='object')return reply({error:'invalid'},400)
 const fresh=crypto.randomUUID()
 if(path==='/api/start'){
  if(state!=='open')return reply({error:state},403)
  if(c.turnstileSiteKey){
   const res=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
    method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:body.proof||'',remoteip:ip})})
   if(!(await res.json()).success)return reply({error:'challenge'},403)
  }
  if(Math.random()<.05)await db('DELETE FROM tickets WHERE token IN (SELECT token FROM tickets WHERE started<? LIMIT 250)',now-86400000-c.ttl).run()
  const row=await db(`INSERT INTO tickets(token,season,ip,started,seq)
   SELECT ?,?,?,?,1 WHERE (SELECT count(*) FROM tickets WHERE ip=? AND seq=1 AND started>?)<?
   RETURNING token`,fresh,pool,ip,now,ip,now-60000,c.starts).first()
  return row?reply(row):reply({error:'limited'},429)
 }
 const {token,seq}=body
 if(typeof token!=='string'||token.length!==36||!Number.isInteger(seq)||seq<1||seq>c.maxHouses)
  return reply({error:'invalid'},400)
 // The conditional write and both trigger operations share one SQLite transaction.
 const match='token=? AND ip=? AND season=? AND seq=?'
 const args=[token,ip,pool,seq]
 const earliest=c.firstMs+(seq-1)*c.minMs
 const accepted=state==='open'&&await db(`UPDATE tickets SET used=?, successor=?
   WHERE ${match} AND used IS NULL AND started>=? AND started<=?
   AND (SELECT count(*) FROM tickets WHERE ip=? AND used>?)<?
   AND (SELECT count(*) FROM tickets WHERE ip=? AND used>?)<?
   RETURNING successor`,now,fresh,...args,now-c.ttl,now-earliest,ip,now-60000,c.minute,ip,now-86400000,c.day).first()
 if(accepted)return reply({...await snapshot(),next:accepted.successor})
 const ticket=await db('SELECT * FROM tickets WHERE '+match,...args).first()
 if(!ticket)return reply({error:'invalid'},403)
 if(ticket.used!==null)return reply({...await snapshot(),next:ticket.successor,duplicate:true})
 if(state!=='open')return reply({error:state},403)
 if(now-ticket.started>c.ttl)return reply({error:'expired'},410)
 if(now-ticket.started<earliest)return reply({error:'tooFast'},422)
 return reply({error:'limited'},429)
}
export default {async fetch(req,env){
 try{return new URL(req.url).pathname.startsWith('/api/')?await api(req,env):env.ASSETS.fetch(req)}
 catch{return reply({error:'network'},503)}
}}
