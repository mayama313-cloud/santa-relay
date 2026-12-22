import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {database} from '../local.js'
import {api} from '../worker.js'

test('simulated DOM: 45s, input, lost receipt, retry, restart, logs, localization and X',async t=>{
 const env={DB:database()}
 let now=0,frame,lost=true,tab={},drops=0
 const events={},nodes={}
 const noop=()=>{}
 const ctx=new Proxy({},{get:()=>()=>({addColorStop:noop})})
 for(const [,id] of readFileSync('public/index.html','utf8').matchAll(/id="(\w+)"/g))
 nodes[id]={style:{},animate:noop,getContext:()=>ctx}
 const ja=JSON.parse(readFileSync('public/ja.json'))
 const en=JSON.parse(readFileSync('public/en.json'))
 assert.deepEqual(Object.keys(ja),Object.keys(en))
 for(const key of Object.keys(ja))if(Array.isArray(ja[key]))assert.equal(ja[key].length,en[key].length)
 const origin='http://localhost'
 const globals={
 document:{documentElement:{},body:{classList:{toggle:noop}},querySelector:()=>nodes.sky,
 querySelectorAll:()=>[],getElementById:id=>nodes[id]},
 location:{origin},sessionStorage:{},localStorage:{},devicePixelRatio:1,innerWidth:390,innerHeight:844,
 window:{addEventListener:(k,v)=>events[k]=v,open:()=>tab},
 requestAnimationFrame:f=>frame=f,setInterval:noop,
 AudioContext:class{resume(){}},
 fetch:async(path,opt={})=>{
 if(path.endsWith('.json'))return Response.json(path==='en.json'?en:ja)
 const res=await api(new Request(origin+path,{...opt,headers:{...opt.headers,'CF-Connecting-IP':'a'}}),env,Date.parse('2026-12-22')+now)
 if(path.endsWith('drop')){drops++;if(lost){lost=false;throw Error('network')}}
 return res
 }}
 for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true})
 t.mock.method(performance,'now',()=>now);t.mock.method(Math,'random',()=>.5)
 const settle=async()=>{for(let j=0;j<30;j++)await Promise.resolve()}
 await import('../public/game.js')
 await settle()
 nodes.sound.onclick()
 const step=()=>frame(now+=50)
 const tap=()=>events.pointerdown({target:{closest:()=>false}})
 const release=()=>events.pointerup()
 step()
 nodes.start.onclick();await settle()
 for(let i=0;i<900;i++){
 if(nodes.hint.textContent===ja.walk||nodes.hint.textContent===ja.flight)tap()
 else release()
 step()
 if(nodes.retry.hidden===false){
 assert.ok(nodes.status.textContent.includes(ja.network))
 assert.match(nodes.world.innerHTML,/>0</)
 nodes.retry.onclick()
 }
 await settle()
 }
 assert.equal(nodes.result.hidden,false)
 assert.equal(nodes.banner.textContent,ja.success)
 assert.ok(drops>4)
 assert.equal(nodes.total.textContent,(drops-1)+'軒')
 assert.match(nodes.world.innerHTML,new RegExp('>'+(drops-1)+'<'))
 await nodes.lang.onclick()
 assert.equal(nodes.banner.textContent,en.success)
 await nodes.share.onclick()
 const url=new URL(tab.location)
 assert.equal(url.pathname,'/intent/tweet')
 assert.ok(url.searchParams.get('text').includes('Homes: '+(drops-1)))
 nodes.again.onclick()
 for(let i=0;i<80;i++)step()
 assert.ok(nodes.log.textContent.includes(en.reasons[1]))
 nodes.again.onclick();tap();release()
 for(let i=0;i<77;i++)step()
 tap()
 for(let i=0;i<38;i++)step()
 assert.ok(nodes.log.textContent.includes(en.reasons[2]))
})



