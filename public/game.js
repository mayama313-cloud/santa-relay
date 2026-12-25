import {draw,drawOutfit} from './art.js'
import {rewards,required,outfit,showChoices} from './skins.js'
import {duration,goals,stage,rank,pick,failure,flight,fly,walk,beginTrip,viewMovement,roomLayout} from './rules.js'
import {household,guests} from './letters.js'
import {total,addDelivery,levelOf,showLevel} from './level.js'
const $=id=>document.getElementById(id)
const g={mode:'title',weather:1,three:true,level:levelOf(total())}
const wardrobe=$('wardrobe')
let preferences={}
try{preferences=outfit(JSON.parse(localStorage.santaSkins||'{}'),Infinity)}catch{}
g.skin=outfit(preferences,0)
let drag
const keys=new Set()
const navigable=()=>!wardrobe.open&&g.three&&['title','fly','room'].includes(g.mode)
const clamp=(value,limit)=>Math.max(-limit,Math.min(limit,value))
function resetCamera(){
 keys.clear()
 g.angle=drag=null
 g.seatX=g.seatZ=g.strafe=0
}
function setView(three){
 g.three=three
 resetCamera()
 $('view2').setAttribute('aria-pressed',String(!three))
 $('view3').setAttribute('aria-pressed',String(three))
 document.body.classList.toggle('look',three&&g.mode==='title')
 document.body.classList.toggle('three',three)
}
$('view2').onclick=()=>setView(false)
$('view3').onclick=()=>setView(true)
setView(true)
window.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'&&navigable()){
  const room=g.mode==='room'
  g.angle={yaw:clamp(1-2*e.clientX/innerWidth,1)*(room?.46:.24),
   pitch:clamp(1-2*e.clientY/innerHeight,1)*(room?.23:.115)}
  return
 }
 if(!drag||drag.id!==e.pointerId||g.mode!=='title')return
 g.angle={yaw:Math.max(-.24,Math.min(.24,drag.yaw+(e.clientX-drag.x)*.0015)),
  pitch:Math.max(-.115,Math.min(.115,drag.pitch+(e.clientY-drag.y)*.001))}
})
let lang=localStorage.lang==='en'?'en':'ja',d
let world=null,down=false,held=false,sound=true,audio,last=0,run,reason,logs={}
const preview=Object.values(guests).find(name=>name.en.toLowerCase()===new URLSearchParams(location.search).get('preview'))
const queue=preview?[]:JSON.parse(sessionStorage.pending||'[]')
const save=()=>sessionStorage.pending=JSON.stringify(queue.filter(r=>r.token&&r.score>r.confirmed),['token','score','confirmed','error'])
let busy=false,challenge
const fmt=n=>n.toLocaleString('en-US')
const tr=(key,args={})=>d[key].replace(/\{(\w+)\}/g,(_,k)=>args[k])
const playing=()=>['fly','room','miss'].includes(g.mode)
function chime(note){
 if(!sound||!audio)return
 const osc=audio.createOscillator(),gain=audio.createGain()
 osc.frequency.value=note
 gain.gain.setValueAtTime(.064,audio.currentTime)
 gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.36)
 osc.connect(gain).connect(audio.destination);osc.start();osc.stop(audio.currentTime+.37)
}
async function language(){
 const selected=lang
 const strings=await (await fetch(selected+'.json')).json()
 if(selected!==lang)return
 d=strings
 document.documentElement.lang=lang
 $('lang').textContent=lang==='ja'?'English':'日本語'
 $('sound').title=d.sound
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=d[el.dataset.t])
 if(g.mode==='result')result()
 if(g.mode==='letter')renderLetter()
 showLevel(lang,g.mode==='result'&&g.level>run.startLevel)
 display()
}
$('lang').onclick=()=>{localStorage.lang=lang=lang==='ja'?'en':'ja';return language()}
const bgm=$('bgm')
bgm.volume=.3
function syncMusic(){
 if(!sound)bgm.pause()
 else if(bgm.paused)bgm.play().catch(error=>{
  if(!['AbortError','NotAllowedError'].includes(error.name))console.warn('BGM playback failed',error)
 })
}
// Browsers may require a user gesture before starting audible playback.
function resumeTitleMusic(e){
 if(g.mode==='title'&&sound&&bgm.paused&&!e.target.closest('#sound'))syncMusic()
}
window.addEventListener('click',resumeTitleMusic)
$('sound').onclick=()=>{
 sound=!sound
 $('sound').textContent=sound?'♫':'× ♫'
 syncMusic()
}
async function request(path,body){
 const res=await fetch('/api/'+path,{cache:'no-store',signal:AbortSignal.timeout(5500),...(body?{
 method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})})
 const data=await res.json()
 if(!res.ok)throw Error(data.error||'network')
 return data
}
function showSkins(){
 const n=world?.n
 const progress=rewards.every(name=>required(name)<=n)?'allSkins':'skinProgress'
 $('skinProgress').textContent=n==null?(down?d.offline:d.loading):tr(progress,{n:fmt(n)})
 showChoices($('choices'),g.skin,n??0,d,value=>tr('skinLock',{n:fmt(value)}),selectSkin)
}
function selectSkin(slot,name){
 if(required(name)>(world?.n??0))return
 preferences[slot]=name
 g.skin=outfit(preferences,world?.n??0)
 try{localStorage.santaSkins=JSON.stringify(preferences)}catch{}
 showSkins()
}
$('skins').onclick=()=>{
 keys.clear()
 $('choices').replaceChildren()
 showSkins()
 wardrobe.showModal()
 refresh()
}
function display(){
 const n=world?.n,s=stage(n),next=goals[s]
 g.skin=outfit(preferences,n??0)
 if(wardrobe.open)showSkins()
 $('year').textContent=world?.year||new Date().getFullYear()
 $('world').innerHTML=n==null?(world?d.hidden:d.loading):tr(n===1?'countOne':'count',{n:'<b>'+fmt(n)+'</b>'})
 $('stage').textContent=n==null?'':next?tr('stage',{s:s+1}):d.done
 $('goal').textContent=n==null||!next?'':tr('goal',{g:fmt(next)})
 $('left').textContent=n==null||!next?'':tr('left',{r:fmt(next-n)})
 $('bar').style.width=(n==null?0:next?n/next*100:100)+'%'
 $('connection').textContent=down?d.offline:world&&world.state!=='open'?d[world.state]:''
 $('refresh').hidden=!down
 $('copy').disabled=$('share').disabled=n==null||down
 status()
}
function status(){
 const pending=queue.find(r=>r.error&&r.score>r.confirmed)
 const err=pending?.error||run?.error
 $('retry').hidden=!pending||busy
 $('status').textContent=preview?d.preview:(run&&run.started&&g.mode!=='title'?
 (run.practice?d.local:tr('online',{n:run.confirmed}))+' ':'')+
 (err?d[err]||d.network:busy||run?.starting?d.sending:'')
 $('sync').hidden=!$('status').textContent&&!down
}
const celebrations=[]
let celebrating=false
async function celebrate(){
 if(celebrating)return
 celebrating=true
 while(celebrations.length){
 const i=celebrations.shift(),node=$('celebrate')
 node.innerHTML='✦ '+d.win+' ✦<b>'+tr('people',{n:fmt(goals[i])})+'</b>'+d.messages[i].join('<br>')
 if(rewards[i])node.innerHTML+='<br>✦ '+tr('unlocked',{name:d[rewards[i]]})+' ✦'
 node.hidden=false
 ;[523,659,784,1047].forEach((n,i)=>setTimeout(()=>chime(n),i*120))
 await new Promise(resolve=>setTimeout(resolve,playing()?2100:4000))
 node.hidden=true
 }
 celebrating=false
}
function update(data){
 down=false
 const prev=world?.year===data.year?world.n:null
 if(data.n!=null&&prev!=null)data.n=Math.max(data.n,prev)
 world=data
 display()
 if(prev!=null&&data.n>prev){
 $('world').animate([{transform:'scale(1.07)',color:'#ffdc73'},{}],500)
 for(let i=stage(prev);i<stage(data.n);i++)celebrations.push(i)
 celebrate()
 }
 if(!preview&&world.key&&!challenge){
 challenge=document.createElement('script')
 challenge.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
 challenge.onload=()=>turnstile.render('#proof',{sitekey:world.key,language:lang,callback:proof=>challenge.proof=proof})
 document.head.append(challenge)
 }
}
async function refresh(){
 try{update(await request('world'));return true}
 catch{down=true;display();return false}
}
$('refresh').onclick=refresh
async function flush(){
 if(busy)return
 busy=true;status()
 for(const r of queue){
 while(r.token&&r.score>r.confirmed&&!r.error){
 try{
 const data=await request('drop',{token:r.token,seq:r.confirmed+1})
 r.confirmed++;r.token=data.next
 save();update(data)
 }catch(e){
 r.error=d[e.message]?e.message:'network'
 if(['invalid','expired','ended','early'].includes(r.error))r.token=null
 save()
 }
 }
 }
 busy=false;status()
}
$('retry').onclick=()=>{queue.forEach(r=>r.error='');flush()}
async function register(r){
 try{
 const data=await request('start',{proof:challenge?.proof})
 r.token=data.token;queue.push(r);save();flush()
 }catch(e){
 r.practice=true;r.error=d[e.message]?e.message:'network'
 if(r.error==='network')down=true
 }finally{
 r.starting=false
 if(challenge&&window.turnstile){challenge.proof=null;turnstile.reset()}
 display()
 }
}
function screen(mode){
 g.mode=mode
 setView(g.three)
 for(const id of ['title','launch','packing','letter','play','result'])$(id).hidden=id==='play'?!playing()||mode==='miss':id==='launch'?mode!=='title':id!==mode
 document.body.classList.toggle('playing',playing())
 document.body.classList.toggle('reading',mode==='letter')
 held=false;status()
}
const gifts=[$('gift1'),$('gift2'),$('gift3')]
function childProgress(index){
 return tr('childProgress',{i:index+1,n:g.children.length})
}
function renderLetter(){
 const {country,age,name,wish,options}=g.children[g.child]
 $('childProgress').textContent=childProgress(g.child)
 $('sender').textContent=tr('sender',{country:country[lang],age})
 $('signature').textContent=tr('signature',{name:name[lang]})
 $('wish').textContent=tr('wish',{gift:wish[lang]})
 options.forEach((option,i)=>$('label'+(i+1)).textContent=option[lang])
}
function nextHouse(){
 g.children=household(preview)
 g.child=0
 nextLetter()
}
function nextLetter(){
 $('note').hidden=false
 $('openGifts').hidden=false
 $('gifts').hidden=true
 $('remaining').textContent=run.started?$('time').textContent:''
 renderLetter()
 screen('letter')
}
$('openGifts').onclick=()=>{
 $('note').hidden=true
 $('openGifts').hidden=true
 $('gifts').hidden=false
 gifts[0].focus()
}
gifts.forEach((button,i)=>button.onclick=()=>{
 if(g.mode!=='letter'||$('gifts').hidden)return
 const now=performance.now()
 if(run.started&&now>=g.end)return finish(null)
 const letter=g.children[g.child]
 if(letter.options[i]!==letter.wish)return finish(4)
 letter.box=i
 if(!run.started){
  run.started=true
  g.end=now+duration*1000
  if(!preview){run.starting=true;register(run)}
 }
 if(g.child+1<g.children.length){
  g.child++;chime(784);nextLetter();$('openGifts').focus();return
 }
 last=now
 flight(g);screen('fly');chime(659)
 $('item').textContent=d.items[g.item]
})
function start(){
 if(wardrobe.open)return
 if(!['title','result'].includes(g.mode))return
 if(g.mode==='result'&&$('resultControls').inert)return
 for(let i=queue.length-1;i>=0;i--){
 const r=queue[i]
 if(!r.token||r.confirmed===r.score)queue.splice(i,1)
 }
 audio??=new AudioContext();audio.resume()
 run={score:0,confirmed:0,startLevel:g.level}
 g.weather=pick(6);g.item=pick(4)
 reason=null;g.missIndex=null
 g.packStart=performance.now()
 screen('packing')
 chime(523)
 syncMusic()
}
$('skip').onclick=()=>{if(g.mode==='packing')nextHouse()}
$('start').onclick=$('again').onclick=start
$('home').onclick=()=>{run=null;showLevel(lang);g.weather=1;screen('title');syncMusic();refresh()}
function result(){
 const i=rank(run.score)
 $('copy').textContent=d.copy
 $('draft').hidden=true
 $('banner').textContent=reason?d.fail:d.success
 $('total').textContent=tr(run.score===1?'childOne':'children',{n:run.score})
 $('rank').textContent='✦ '+d.ranks[i]+' ✦'
 $('log').textContent=reason?d.reasons[reason.index]+' · '+d[reason.key][reason.line]:''
 $('result').style.borderColor=reason?'#db8899':'#ffda84'
}
function revealResult(now){
 const elapsed=now-run.resultStart
 const lines=reason?['banner','total','rank','log']:['banner','total','rank']
 lines.forEach((id,i)=>{
  $(id).style.opacity=Math.max(0,Math.min(1,(elapsed-i*450)/350))
 })
 if(elapsed>=lines.length*450+250)$('resultControls').inert=false
}
function finish(index){
 if(index!=null){
 const key=['low','high','noise','timeout','wrongGift'][index]
 logs[key]=failure(d[key],logs[key])
 reason={key,index,line:d[key].indexOf(logs[key])}
 chime(147)
 }else{chime(784);setTimeout(()=>chime(1047),180)}
 run.resultStart=performance.now()
 $('resultControls').inert=true
 $('result').scrollTop=0
 screen('result');result();showLevel(lang,g.level>run.startLevel);revealResult(run.resultStart)
 if(rank(run.score)>=2)$('rank').animate([{transform:'scale(.5)'},{transform:'scale(1.2)'},{}],{delay:900,duration:560})
 refresh()
}
function miss(index){
 if(index<2&&g.item!==3){
  g.missIndex=index
  g.missStart=performance.now()
  g.missProgress=0
  screen('miss')
  chime(392)
  return
 }
 if(g.item!==3)return finish(index)
 g.item=-1;g.savedAt=performance.now();$('item').textContent='';chime(440)
 if(index===2){g.noise=0;held=false;g.wakeAt=g.elapsed+1.5}
 else {g.locked=Math.max(.001,g.progress);g.alt=g.target}
}
function press(){
 if(!playing()||g.mode==='miss'||held||g.delivered)return
 held=true
 if(g.mode==='fly'&&!g.locked){
 if(Math.abs(g.alt-g.target)>g.band)return miss(g.alt>g.target?0:1)
 g.locked=Math.max(.001,g.progress);chime(880)
 }
}
window.addEventListener('pointerdown',e=>{
 if(wardrobe.open)return
 if(e.target.closest('button,a'))return
 if(g.three&&g.mode==='title'&&e.pointerType!=='mouse'){
  const t=performance.now()/1000
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:g.angle?.yaw??(.017*Math.sin(t*.68)),
   pitch:g.angle?.pitch??(.009*Math.cos(t*.73))}
 }
 press()
})
for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,()=>{
 held=false;drag=null
 if(event==='blur')keys.clear()
})
const movementCodes=['KeyW','KeyA','KeyS','KeyD']
window.addEventListener('keydown',e=>{
 if(wardrobe.open)return
 if(navigable()&&movementCodes.includes(e.code)&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
  e.preventDefault()
  if(!e.repeat)keys.add(e.code)
  return
 }
 if(g.mode==='result'&&$('resultControls').inert){
  if(e.code==='Space'||e.key==='Enter')e.preventDefault()
  return
 }
 if(!e.repeat)resumeTitleMusic(e)
 if(e.target.closest('#views')&&e.code==='Space'&&!playing())return
 if(g.mode==='packing'&&e.code==='Space'&&!e.repeat&&!e.target.closest('button')){
  e.preventDefault();nextHouse();return
 }
 if(g.mode==='letter'){
  if(e.repeat)return
  if(!$('gifts').hidden&&/^[123]$/.test(e.key))gifts[Number(e.key)-1].click()
  else if(e.code==='Space'&&!$('openGifts').hidden&&!e.target.closest('button:not([hidden])')){e.preventDefault();$('openGifts').click()}
  return
 }
 if(e.code!=='Space'||e.repeat||(!playing()&&e.target.closest('button,a')&&!e.target.closest('[hidden]')))return
 e.preventDefault();playing()?press():start()
})
window.addEventListener('keyup',e=>{
 keys.delete(e.code)
 if(e.code==='Space')held=false
})
function tick(now,dt,forward,side){
 if(g.mode==='miss'){
  g.missProgress=Math.min(1,(now-g.missStart)/1550)
  if(g.missProgress===1)finish(g.missIndex)
  return
 }
 const remain=(g.end-now)/1000
 if(remain<=0)return finish(run.score?null:3)
 if(g.mode==='fly'){
 fly(g,dt)
 if(g.progress>=1){
 if(!g.locked)miss(g.alt>g.target?0:1)
 if(g.mode!=='fly')return
 g.mode='room';resetCamera();g.awake=false;held=false;chime(523)
 }
 }else if(g.delivered){
 if(now>=g.delivered){
  g.delivered=0;g.returning=true;g.walk=0
 }
 }else{
 walk(g,dt,held,forward,side,roomLayout(g,innerWidth,innerHeight))
 if(g.noise>=1)return miss(2)
 if(g.walk>=1&&Math.abs(g.strafe)<=50){
 if(g.returning){
  held=false
  if(g.child+1===g.children.length){
   g.item=g.house===5?3:pick(4)
   return nextHouse()
  }
  g.child++;beginTrip(g);chime(659)
 }else{
 run.score++
 if(!preview){
  const level=levelOf(addDelivery())
  if(level>g.level)setTimeout(()=>chime(1319),150)
  g.level=level
 }
 if(!preview){save();flush()}
 chime(988)
 g.delivered=now+420;g.moving=false;g.awake=false;held=false
 }
 }
 }
 $('time').textContent=Math.ceil(remain)+'s'
 $('score').textContent=tr(run.score===1?'childOne':'children',{n:run.score})
 $('scene').textContent=g.mode==='room'?childProgress(g.child)+' · '+g.children[g.child].name[lang]:d.names[g.house]+' · '+d.weather[g.weather]
 const flightHint=g.three?'flight3D':'flight'
 const returnHint=g.three?'return3D':'returnWalk'
 const walkHint=g.walk>=1&&Math.abs(g.strafe)>50?(g.strafe>0?'moveLeft':'moveRight'):g.returning?returnHint:'walk'
 $('hint').textContent=d[g.delivered?'delivered':g.mode==='fly'?g.locked?'locked':flightHint:g.awake?'stop':walkHint]
}
function post(h){
 const n=world.n,next=goals[stage(n)]
 const reach=tr(n===1?'reachOne':'reach',{n:fmt(n)})
 const text=tr('post',{h,rank:d.ranks[rank(h)],reach,left:next?tr('left',{r:fmt(next-n)}):d.done})
 const origin=new URL(location.origin)
 return ['localhost','127.0.0.1','[::1]'].includes(origin.hostname)?{text}:{text,url:origin.href}
}
function showDraft(data){
 const draft=$('draft')
 draft.value=[data.text,data.url].filter(Boolean).join('\n')
 draft.hidden=false
 draft.select()
}
$('copy').onclick=async()=>{
 const data=post(run.score)
 try{
  await navigator.clipboard.writeText([data.text,data.url].filter(Boolean).join('\n'))
  $('copy').textContent=d.copied
  setTimeout(()=>$('copy').textContent=d.copy,2000)
 }catch{showDraft(data)}
}
$('share').onclick=async()=>{
 const tab=window.open('about:blank','_blank')
 if(tab)tab.opener=null
 const h=run.score
 if(!await refresh()||world.n==null){tab?.close();return}
 const data=post(h)
 if(!tab||tab.closed)return showDraft(data)
 tab.location='https://x.com/intent/tweet?'+new URLSearchParams(data)
}
function frame(now){
 if(wardrobe.open){
  drawOutfit($('outfit'),g.skin,now/1000)
  last=now;requestAnimationFrame(frame);return
 }
 if(g.mode==='result'&&$('resultControls').inert)revealResult(now)
 if(g.mode==='packing'&&now-g.packStart>=2600)nextHouse()
 const dt=Math.max(0,Math.min(.1,(now-last)/1000))
 const forward=keys.has('KeyW')-keys.has('KeyS'),side=keys.has('KeyD')-keys.has('KeyA')
 if(g.three&&(g.mode==='title'||g.mode==='fly')){
  const yaw=g.angle?.yaw??(g.mode==='title'?.017*Math.sin(now*.00068):0)
  const motion=viewMovement(yaw,forward,side)
  g.seatX=clamp(g.seatX+dt*50*motion.right,18)
  g.seatZ=clamp(g.seatZ+dt*50*motion.forward,14)
 }
 if(playing())tick(now,dt,forward,side)
 if(g.mode==='letter'&&run.started){
  if(now>=g.end)finish(null)
  else $('remaining').textContent=Math.ceil((g.end-now)/1000)+'s'
 }
 last=now;draw(g,now/1000);requestAnimationFrame(frame)
}
await language()
screen('title');syncMusic();refresh();flush()
setInterval(()=>{if(!document.hidden)refresh()},30000)
requestAnimationFrame(frame)
