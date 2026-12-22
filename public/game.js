import {draw} from './art.js'
import {duration,goals,stage,rank,pick,failure,flight,fly,walk} from './rules.js'
const $=id=>document.getElementById(id)
const g={mode:'title',weather:1}
let lang=localStorage.lang==='en'?'en':'ja',d
let world=null,down=false,held=false,sound=true,audio,last=0,run,reason,logs={},notice='',noticeUntil=0
const queue=JSON.parse(sessionStorage.pending||'[]')
const save=()=>sessionStorage.pending=JSON.stringify(queue.filter(r=>r.token&&r.score>r.confirmed))
let busy=false,challenge
const fmt=n=>n.toLocaleString('en-US')
const tr=(key,args={})=>d[key].replace(/\{(\w+)\}/g,(_,k)=>args[k])
const playing=()=>['fly','room'].includes(g.mode)
function chime(note){
 if(!sound||!audio)return
 const osc=audio.createOscillator(),gain=audio.createGain()
 osc.frequency.value=note
 gain.gain.setValueAtTime(.064,audio.currentTime)
 gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.36)
 osc.connect(gain).connect(audio.destination);osc.start();osc.stop(audio.currentTime+.37)
}
async function language(){
 d=await (await fetch(lang+'.json')).json()
 document.documentElement.lang=lang
 $('lang').textContent=lang==='ja'?'English':'日本語'
 $('sound').title=d.sound
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=d[el.dataset.t])
 if(g.mode==='result')result()
 display()
}
$('lang').onclick=()=>{localStorage.lang=lang=lang==='ja'?'en':'ja';return language()}
$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'♫':'× ♫'}
async function request(path,body){
 const res=await fetch('/api/'+path,{cache:'no-store',signal:AbortSignal.timeout(5500),...(body?{
 method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})})
 const data=await res.json()
 if(!res.ok)throw Error(data.error||'network')
 return data
}
function display(){
 const n=world?.n,s=stage(n),next=goals[s]
 $('year').textContent=world?.year||new Date().getFullYear()
 $('world').innerHTML=n==null?(world?d.hidden:d.loading):tr('count',{n:'<b>'+fmt(n)+'</b>'})
 $('stage').textContent=n==null?'':next?tr('stage',{s:s+1}):d.done
 $('goal').textContent=n==null||!next?'':tr('goal',{g:fmt(next)})
 $('left').textContent=n==null||!next?'':tr('left',{r:fmt(next-n)})
 $('bar').style.width=(n==null?0:next?n/next*100:100)+'%'
 $('connection').textContent=down?d.offline:world&&world.state!=='open'?d[world.state]:''
 $('refresh').hidden=!down
 $('share').disabled=n==null||down
 status()
}
function status(){
 const pending=queue.find(r=>r.error&&r.score>r.confirmed)
 const err=pending?.error||run?.error
 $('retry').hidden=!pending||busy
 $('status').textContent=(run&&g.mode!=='title'?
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
 if(world.key&&!challenge){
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
 for(const id of ['title','launch','play','result'])$(id).hidden=id==='play'?!playing():id==='launch'?mode!=='title':id!==mode
 document.body.classList.toggle('playing',playing())
 held=false;status()
}
function start(){
 if(playing())return
 for(let i=queue.length-1;i>=0;i--){
 const r=queue[i]
 if(!r.token||r.confirmed===r.score)queue.splice(i,1)
 }
 audio??=new AudioContext();audio.resume()
 run={score:0,confirmed:0,starting:true}
 register(run)
 g.weather=pick(6);g.item=-1;g.end=performance.now()+duration*1000
 reason=null;notice='';last=performance.now()
 flight(g);screen('fly');chime(659)
}
$('start').onclick=$('again').onclick=start
$('home').onclick=()=>{run=null;g.weather=1;screen('title');refresh()}
function result(){
 const i=rank(run.score)
 $('banner').textContent=reason?d.fail:d.success
 $('total').textContent=tr('houses',{n:run.score})
 $('rank').textContent='✦ '+d.ranks[i]+' ✦'
 $('log').textContent=reason?d.reasons[reason.index]+' · '+d[reason.key][reason.line]:''
 $('result').style.borderColor=reason?'#db8899':'#ffda84'
 if(i>=2)$('rank').animate([{transform:'scale(.5)'},{transform:'scale(1.2)'},{}],630)
}
function finish(index){
 if(index!=null){
 const key=['low','high','noise','timeout'][index]
 logs[key]=failure(d[key],logs[key])
 reason={key,index,line:d[key].indexOf(logs[key])}
 chime(147)
 }else{chime(784);setTimeout(()=>chime(1047),180)}
 screen('result');result();refresh()
}
function flash(key){notice=key;noticeUntil=performance.now()+1100}
function miss(index){
 if(g.item!==3)return finish(index)
 g.item=-1;flash('saved');chime(440)
 if(index===2){g.noise=0;held=false;g.wakeAt=g.elapsed+1.5}
 else {g.locked=Math.max(.001,g.progress);g.alt=g.target}
}
function press(){
 if(!playing()||held||g.delivered)return
 held=true
 if(g.mode==='fly'&&!g.locked){
 if(Math.abs(g.alt-g.target)>g.band)return miss(g.alt>g.target?0:1)
 g.locked=Math.max(.001,g.progress);chime(880)
 }
}
window.addEventListener('pointerdown',e=>{if(!e.target.closest('button'))press()})
for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,()=>held=false)
window.addEventListener('keydown',e=>{
 if(e.code!=='Space'||e.repeat||(!playing()&&e.target.closest('button')&&!e.target.closest('[hidden]')))return
 e.preventDefault();playing()?press():start()
})
window.addEventListener('keyup',e=>{if(e.code==='Space')held=false})
function tick(now,dt){
 const remain=(g.end-now)/1000
 if(remain<=0)return finish(run.score?null:3)
 if(g.mode==='fly'){
 fly(g,dt)
 if(g.progress>=1){
 if(!g.locked)miss(g.alt>g.target?0:1)
 if(!playing())return
 g.mode='room';g.awake=false;held=false;chime(523)
 }
 }else if(g.delivered){
 if(now>=g.delivered){flight(g);held=false}
 }else{
 walk(g,dt,held)
 if(g.noise>=1)return miss(2)
 if(g.walk>=1){
 run.score++;save();flush();chime(988)
 g.item=g.house===5?3:pick(4)
 flash(g.house===5?'rare':'boost')
 g.delivered=now+420;g.moving=false;g.awake=false;held=false
 }
 }
 $('time').textContent=Math.ceil(remain)+'s'
 $('score').textContent=tr('houses',{n:run.score})
 $('scene').textContent=d.names[g.house]+' · '+d.weather[g.weather]
 $('hint').textContent=d[g.delivered?'success':g.mode==='fly'?g.locked?'locked':'flight':g.awake?'stop':'walk']
 $('item').textContent=notice&&now<noticeUntil?d[notice]:d.items[g.item]||''
}
$('share').onclick=async()=>{
 const tab=window.open('about:blank','_blank')
 if(!tab)return
 tab.opener=null
 const h=run.score
 if(!await refresh()||world.n==null){tab.close();return}
 const n=world.n,next=goals[stage(n)]
 const text=tr('post',{h,rank:d.ranks[rank(h)],n:fmt(n),left:next?tr('left',{r:fmt(next-n)}):d.done})
 tab.location='https://twitter.com/intent/tweet?'+new URLSearchParams({text,url:location.origin+'/'})
}
function frame(now){
 if(playing())tick(now,Math.min(.1,(now-last)/1000))
 last=now;draw(g,now/1000);requestAnimationFrame(frame)
}
await language()
screen('title');refresh();flush()
setInterval(()=>{if(!document.hidden)refresh()},30000)
requestAnimationFrame(frame)
