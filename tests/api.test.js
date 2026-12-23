import test from 'node:test'
import assert from 'node:assert/strict'
import {api,config} from '../worker.js'
import {database,serve} from '../local.js'
import {flight,fly,walk,rank,stage,house,failure,duration} from '../public/rules.js'
const base=Date.parse('2026-12-20')
function fixture(opts={}){
 const env={DB:database()}
 return async(path,body,ms=0,ip='a')=>{
 const req=new Request('http://localhost/api/'+path,{headers:{'CF-Connecting-IP':ip,'Content-Type':'application/json'},
 method:body?'POST':'GET',body:JSON.stringify(body)})
 const r=await api(req,env,base+ms,{...config,...opts})
 return r.json()
 }
}
test('validation, IP binding, expiry and replay',async()=>{
 const send=fixture()
 const {token}=await send('start',{})
 assert.equal(token.length,36)
 const b={token,seq:1}
 assert.equal((await send('drop',{},6000)).error,'invalid')
 assert.equal((await send('drop',b,6000,'b')).error,'invalid')
 assert.equal((await send('drop',b,500)).error,'tooFast')
 assert.equal((await send('drop',{...b,seq:2},6000)).error,'invalid')
 const first=await send('drop',b,6000)
 assert.equal(first.n,1)
 const replay=await send('drop',b,7000)
 assert.equal(replay.duplicate,true)
 assert.equal(first.next,replay.next)
 assert.equal((await send('drop',{token:first.next,seq:2},12000)).n,2)
 assert.equal((await send('drop',{...await send('start',{}),seq:1},91000)).error,'expired')
})
test('concurrent players and duplicate submissions',async()=>{
 const send=fixture()
 const users=await Promise.all(Array.from({length:40},(_,i)=>send('start',{},0,String(i))))
 await Promise.all([...users,...users].map(({token},i)=>send('drop',{token,seq:1},7000,String(i%40))))
 assert.equal((await send('world')).n,40)
})
test('rolling rate limits, start limits and event window',async()=>{
 const send=fixture({minute:1,day:2,starts:1})
 const r=await send('start',{})
 assert.equal((await send('start',{})).error,'limited')
 const b=await send('drop',{...r,seq:1},6000)
 const next={token:b.next,seq:2}
 assert.equal((await send('drop',next,13000)).error,'limited')
 assert.equal((await send('drop',next,67000)).n,2)
 const later=await send('start',{},150000)
 assert.equal((await send('drop',{...later,seq:1},156000)).error,'limited')
 assert.equal((await send('start',{},864000000)).error,'ended')
 assert.equal((await send('start',{},-8640000000)).error,'early')
})
test('ranks, goals, variety, boots, boost, sack and logs',()=>{
 assert.deepEqual([0,1,3,5,7].map(rank),[0,1,2,3,4])
 assert.deepEqual([999,1000,10000,100000,1000000,10000000].map(stage),[0,1,2,3,4,5])
 assert.equal(new Set(Array.from({length:1000},house)).size,6)
 assert.equal(failure(['a','b'],'a'),'b')
 assert.equal(duration,45)
 const runs=[-1,0,1,2].map(item=>{
 const g={item};flight(g);fly(g,1);g.wakeAt=.1;walk(g,.5,true);return g
 })
 assert.ok(runs[1].progress>runs[0].progress)
 assert.ok(runs[2].noise<runs[0].noise)
 assert.ok(runs[3].walk>runs[0].walk)
})
test('WASD walking respects direction, boundaries and footstep noise',()=>{
 const g={item:2}
 flight(g)
 g.wakeAt=0
 walk(g,.1,false,0,-1)
 assert.ok(g.strafe<0&&g.noise>0)
 assert.equal(g.walk,0)
 walk(g,.1,false,0,1)
 assert.equal(g.strafe,0)
 walk(g,.2,false,1)
 assert.ok(g.walk>0)
 walk(g,.3,false,-1)
 assert.equal(g.walk,0)
 g.returning=true
 walk(g,.1,false,-1)
 assert.ok(g.walk>0)
})
test('HTTP accepts one delivery despite concurrent retries',async t=>{
 const server=serve(':memory:').listen(0,'127.0.0.1')
 t.after(()=>server.close())
 await new Promise(r=>server.once('listening',r))
 const url='http://127.0.0.1:'+server.address().port+'/api/'
 const send=async(path,body)=>(await fetch(url+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})).json()
 const ticket=await send('start',{})
 await new Promise(r=>setTimeout(r,6100))
 await Promise.all(Array.from({length:10},()=>send('drop',{...ticket,seq:1})))
 assert.equal((await send('world')).n,1)
})
