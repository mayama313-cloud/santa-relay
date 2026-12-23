import test from 'node:test'
import assert from 'node:assert/strict'
import {Renderer} from '../public/renderer.js'
import {renderScene} from '../public/scene.js'
import {readFileSync} from 'node:fs'
import {database} from '../local.js'
import {api} from '../worker.js'
import {makeLetter,guests,household} from '../public/letters.js'
import {outfit} from '../public/skins.js'

test('world milestones unlock independent outfit slots',()=>{
 const defaults={coat:'redCoat',beard:'whiteBeard',fur:'brownDeer',antlers:'regular'}
 const selected={coat:'goldCoat',beard:'none',fur:'goldDeer',antlers:'large'}
 assert.deepEqual(outfit({},0),defaults)
 assert.deepEqual(outfit({beard:'none',antlers:'none'},0),{...defaults,beard:'none',antlers:'none'})
 for(const total of [999,1000,9999,10000,99999,100000]){
  const equipped=outfit(selected,total)
  assert.equal(equipped.coat,total>=1000?'goldCoat':'redCoat')
  assert.equal(equipped.antlers,total>=10000?'large':'regular')
  assert.equal(equipped.fur,total>=100000?'goldDeer':'brownDeer')
  assert.equal(equipped.beard,'none')
 }
 assert.deepEqual(outfit(defaults,100000),defaults)
})

test('letters keep one matching choice in both languages and respect the guest boundary',t=>{
 let seed=42
 t.mock.method(Math,'random',()=> (seed=seed*16807%2147483647)/2147483647)
 const countries=new Set(),ages=new Set()
 for(let i=0;i<1000;i++){
  const {name,country,age,wish,options}=makeLetter()
  countries.add(country.en)
  ages.add(age)
  for(const lang of ['ja','en']){
   assert.ok(name[lang]&&country[lang]&&wish[lang])
   assert.equal(new Set(options.map(item=>item[lang])).size,3)
   assert.equal(options.filter(item=>item[lang]===wish[lang]).length,1)
  }
  if(age<9)assert.doesNotMatch(wish.ja,/模型/)
  if(age<6)assert.doesNotMatch(wish.ja,/セット/)
 }
 assert.equal(countries.size,5)
 assert.deepEqual([...ages].sort((a,b)=>a-b),[3,4,5,6,7,8,9,10,11,12])
 for(const [chance,roll,expected] of [[.01499,0,guests.hikakin],[0,.99,guests.seikin],[.015,0,null]]){
  const draws=[chance,roll]
  Math.random.mock.mockImplementation(()=>draws.shift()??.5)
  const letter=makeLetter()
  if(expected){
   assert.equal(letter.country.en,'Japan')
   assert.equal(letter.name,expected)
  }else assert.ok(!Object.values(guests).includes(letter.name))
 }
})

test('siblings share a country and have distinct letters',t=>{
 for(const [roll,count] of [[.5,1],[.7,2],[.95,3]]){
  t.mock.method(Math,'random',()=>roll)
  const kids=household()
  assert.equal(kids.length,count)
  for(const key of ['name','wish','country'])assert.equal(new Set(kids.map(k=>k[key].en)).size,key==='country'?1:count)
  Math.random.mock.restore()
 }
})

test('simulated DOM: 45s, input, lost receipt, retry, restart, logs, localization and X',async t=>{
 const env={DB:database()}
 let now=0,frame,lost=true,tab={},drops=0
 const events={},nodes={}
 const noop=()=>{}
 const ctx=new Proxy({},{get:()=>()=>({addColorStop:noop})})
 for(const [,id] of readFileSync('public/index.html','utf8').matchAll(/id="(\w+)"/g))
 nodes[id]={setAttribute(k,v){this[k]=v},focus:noop,style:{},animate:noop,getContext:()=>ctx}
 nodes.bgm.paused=true
 nodes.bgm.pause=()=>{nodes.bgm.paused=true}
 nodes.bgm.play=async()=>{nodes.bgm.paused=false}
 const ja=JSON.parse(readFileSync('public/ja.json'))
 const en=JSON.parse(readFileSync('public/en.json'))
 assert.deepEqual(Object.keys(ja),Object.keys(en))
 for(const key of Object.keys(ja))if(Array.isArray(ja[key]))assert.equal(ja[key].length,en[key].length)
 const origin='http://localhost'
 let frames3D=0
 const layer={getContext:()=>({
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
  putImageData:({data})=>{assert.ok(data.some(v=>v));frames3D++}
 })}
 nodes.title.getBoundingClientRect=()=>({bottom:165})
 nodes.launch.getBoundingClientRect=()=>({top:500})
 const globals={
 document:{createElement:()=>layer,documentElement:{},body:{classList:{toggle:noop}},querySelector:()=>nodes.sky,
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
 assert.equal(nodes.view3['aria-pressed'],'true')
 frame(now)
 events.pointerdown({target:{closest:()=>false},pointerId:1,clientX:10,clientY:12})
 events.pointermove({pointerId:1,clientX:250,clientY:180})
 frame(now)
 events.pointerup()
 assert.equal(frames3D,2)
 nodes.view2.onclick()
 frame(now)
 assert.equal(frames3D,2)
 assert.equal(nodes.view2['aria-pressed'],'true')
 await settle()
 assert.equal(nodes.bgm.paused,false)
 nodes.sound.onclick()
 assert.equal(nodes.bgm.paused,true)
 const step=()=>frame(now+=50)
 const tap=()=>events.pointerdown({target:{closest:()=>false}})
 const release=()=>events.pointerup()
 const space=(repeat=false)=>events.keydown({code:'Space',repeat,target:{closest:()=>null},preventDefault:noop})
 function waitForControls(){
  assert.equal(nodes.resultControls.inert,true)
  for(let i=0;i<42&&nodes.resultControls.inert;i++)step()
  assert.equal(nodes.resultControls.inert,false)
 }
 function chooseGift(correct=true){
  if(!nodes.packing.hidden)nodes.skip.onclick()
  assert.equal(nodes.note.hidden,false)
  assert.equal(nodes.gifts.hidden,true)
  const wish=nodes.wish.textContent
  nodes.openGifts.onclick()
  assert.equal(nodes.note.hidden,true)
  assert.equal(nodes.gifts.hidden,false)
  const labels=[nodes.label1,nodes.label2,nodes.label3].map(el=>el.textContent)
  assert.equal(new Set(labels).size,3)
  nodes['gift'+(labels.findIndex(label=>wish.includes(label)===correct)+1)].onclick()
 }
 step()
 nodes.start.onclick()
 assert.equal(nodes.packing.hidden,false)
 for(let i=0;i<52;i++)step()
 assert.equal(nodes.letter.hidden,false)
 chooseGift(false)
 assert.ok(nodes.log.textContent.includes(ja.reasons[4]))
 assert.equal(drops,0)
 space()
 nodes.again.onclick()
 assert.equal(nodes.result.hidden,false)
 for(let i=0;i<8;i++)step()
 assert.equal(nodes.banner.style.opacity,1)
 assert.equal(nodes.total.style.opacity,0)
 for(let i=0;i<32;i++)step()
 space()
 assert.equal(nodes.result.hidden,false)
 waitForControls()
 space(true)
 assert.equal(nodes.result.hidden,false)
 space()
 assert.equal(nodes.packing.hidden,false)
 chooseGift();await settle()
 assert.equal(nodes.item.textContent,ja.items[2])
 for(let i=0;i<900;i++){
 if(!nodes.letter.hidden)chooseGift()
 if(nodes.hint.textContent===ja.walk||nodes.hint.textContent===ja.returnWalk||nodes.hint.textContent===ja.flight)tap()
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
 waitForControls()
 assert.ok(drops>4)
 assert.equal(nodes.total.textContent,(drops-1)+'人')
 assert.match(nodes.world.innerHTML,new RegExp('>'+(drops-1)+'<'))
 await nodes.lang.onclick()
 assert.equal(nodes.banner.textContent,en.success)
 await nodes.share.onclick()
 const url=new URL(tab.location)
 assert.equal(url.origin,'https://x.com')
 assert.equal(url.searchParams.has('url'),false)
 assert.equal(url.pathname,'/intent/tweet')
 assert.ok(url.searchParams.get('text').includes('Children: '+(drops-1)))
 assert.ok(url.searchParams.get('text').includes('reached '+(drops-1)+' children'))
 location.origin='https://santa.example'
 await nodes.share.onclick()
 assert.equal(new URL(tab.location).searchParams.get('url'),'https://santa.example/')
 let selected=false
 nodes.draft.select=()=>{selected=true}
 window.open=()=>null
 await nodes.share.onclick()
 assert.ok(selected)
 assert.equal(nodes.draft.value,new URL(tab.location).searchParams.get('text')+'\nhttps://santa.example/')
 await nodes.copy.onclick()
 assert.equal(nodes.draft.hidden,false)
 nodes.again.onclick();chooseGift()
 for(let i=0;i<80;i++)step()
 assert.equal(nodes.result.hidden,true)
 assert.equal(nodes.play.hidden,true)
 space()
 for(let i=0;i<28;i++)step()
 assert.ok(nodes.log.textContent.includes(en.reasons[1]))
 waitForControls()
 nodes.view3.onclick()
 nodes.again.onclick();chooseGift()
 for(let i=0;i<9;i++)step()
 tap();release()
 for(let i=0;i<30;i++)step()
 assert.equal(nodes.result.hidden,true)
 step()
 assert.equal(nodes.result.hidden,false)
 assert.ok(nodes.log.textContent.includes(en.reasons[0]))
 waitForControls()
 nodes.view2.onclick()
 nodes.again.onclick();chooseGift();tap();release()
 for(let i=0;i<77;i++)step()
 tap()
 for(let i=0;i<38;i++)step()
 assert.ok(nodes.log.textContent.includes(en.reasons[2]))
 waitForControls()

 nodes.view3.onclick()
 nodes.again.onclick()
 step()
 Math.random.mock.mockImplementationOnce(()=>.95)
 nodes.skip.onclick()
 for(let i=1;i<=3;i++){
  assert.equal(nodes.childProgress.textContent,'Child '+i+' of 3')
  assert.equal(nodes.play.hidden,true)
  chooseGift()
 }
 let flights=0,returns=0,previous=''
 for(let i=0;i<850&&nodes.letter.hidden;i++){
  step()
  const hint=nodes.hint.textContent
  if(hint===en.flight3D&&previous!==hint)flights++
  if(hint===en.delivered&&previous!==hint)returns++
  if(hint===en.flight3D)tap()
  else release()
  for(const [code,move] of [['KeyW',en.walk],['KeyS',en.return3D]]){
   if(nodes.letter.hidden&&hint===move)events.keydown({code,preventDefault:noop})
   else events.keyup({code})
  }
  previous=hint
  await settle()
 }
 assert.ok(frames3D>300)
 assert.equal(flights,1)
 assert.equal(returns,3)
 assert.equal(nodes.score.textContent,'3 children')
 assert.equal(nodes.letter.hidden,false)
 assert.equal(previous,en.return3D)

})

test('first-person projection keeps hands in view and aligns the timing band',()=>{
 for(const [w,h] of [[390,844],[1440,900],[320,568]]){
  const d=.5,r=new Renderer(w*d,h*d,new Uint8Array(w*h))
  const frame={center:h*.4,space:h*.32}
  for(const yaw of [-.24,0,.24])for(const pitch of [-.115,0,.115]){
   renderScene(r,{mode:'title'},1,w,h,d,{yaw,pitch},frame)
   // The sleeves and gloves are nearer than the front of the sleigh.
   assert.ok(r.depth.some(z=>z>1/63))
  }
  for(let house=0;house<6;house++)for(const alt of [.207,.39,.593]){
   const g={mode:'fly',house,progress:.45,locked:0,target:.4,band:.062,alt}
   const {target,eye,band}=renderScene(r,g,1,w,h,d)
   assert.equal(eye,h*.4)
   assert.equal(Math.abs(eye-target)<=band,Math.abs(g.target-alt)<=g.band)
   assert.ok(r.depth[Math.round(target*d)*r.width+Math.floor(w*d/2)]>0)
   const shifted=renderScene(r,{...g,angle:{yaw:-.15,pitch:.08},seatX:15,seatZ:10},1,w,h,d)
   assert.ok(shifted.x<w/2&&shifted.eye>eye)
   assert.equal(Math.abs(shifted.eye-shifted.target)<=shifted.band,Math.abs(g.target-alt)<=g.band)
  }
  const g={mode:'room',children:[{box:0},{box:1},{box:2}]}
  for(const child of [0,1,2]){
   const size=walk=>renderScene(r,{...g,walk,child},1,w,h,d)[child].s
   assert.ok(size(1)>size(.5)&&size(.5)>size(0))
  }
 }
})
