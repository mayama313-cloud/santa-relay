import {paintScene} from './scene.js'
const canvas=document.querySelector('canvas')
let c=canvas.getContext('2d'),skin={}
let w,h,u,t
const cream='#fff4d9',snow='#dff5ff',red='#dc233d',gold='#ffca59',dark='#17213d'
function rect(x,y,a,b,color,r=0){
 c.fillStyle=color;c.beginPath();c.roundRect(x,y,a,b,r);c.fill()
}
function dot(x,y,r,color,ry=r){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,ry,0,0,Math.PI*2);c.fill()
}
function line(color,size,...p){
 c.strokeStyle=color;c.lineWidth=size;c.beginPath();c.moveTo(p[0],p[1])
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
 c.stroke()
}
function poly(color,...p){
 c.fillStyle=color;c.beginPath();c.moveTo(p[0],p[1])
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
 c.fill()
}
function at(x,y,s,draw){
 c.save();c.translate(x,y);c.scale(s,s);draw();c.restore()
}
function glow(x,y,r,color){
 let g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'transparent');dot(x,y,r,g)
}
function star(x,y,r){
 poly(cream,x,y-r,x+r*.2,y-r*.2,x+r*.75,y,x+r*.2,y+r*.2,x,y+r,x-r*.2,y+r*.2,x-r*.75,y,x-r*.2,y-r*.2)
}
function pine(x,y,s,lit=false){
 at(x,y,s,()=>{
 for(let i=0;i<4;i++){
  let a=38-i*6,b=-i*23
  poly('#103951',-a,b,0,b-54,a,b)
  poly('#98cde3',-a,b-7,0,b-54,a,b-7,a*.4,b-12,0,b-6,-a*.5,b-14)
  if(lit)for(let j=-1;j<=1;j++)dot(j*a*.6,b-2,3,[red,gold,cream][j+1])
 }
 if(lit)star(0,-126,13)
 })
}
function house(x,y,s,k){
 at(x,y,s,()=>{
 const base=['#ab4b4a','#b38b79','#925039','#54678a','#597681','#bf6833'][k]
 const a=[66,106,80,58,48,84][k]
 rect(-a,0,a*2,420,base)
 for(let i=0;i<25;i++)rect(-a,i*17,a*2,3,'#321c4033')
 for(let i=-a+14;i<a-20;i+=36)for(let j=16;j<365;j+=54){
 rect(i-4,j-4,29,39,dark,3);rect(i,j,21,31,gold)
 rect(i+9,j,3,31,base);rect(i,j+12,21,3,base);rect(i-5,j+32,31,5,snow,3)
 }
 if(k===3){rect(-a-6,-43,2*a+12,49,dark);rect(-a-6,-50,2*a+12,10,snow,4)}
 else{
 poly('#382948',-a-14,4,-24,-53,24,-53,a+14,4)
 line(snow,13,-a-14,0,-24,-53,24,-53,a+14,0)
 }
 if(k===4){dot(0,0,25,dark);dot(0,0,21,cream);line(dark,3,0,-15,0,0,11,5)}
 for(let i=-a;i<=a;i+=12)dot(i,6,3,k===5?gold:[red,cream,'#55eabb'][Math.floor((i+a)/12)%3])
 rect(-16,-86,32,39,k===5?gold:'#933749')
 rect(-21,-92,42,11,k===5?gold:snow,3)
 })
}
function santa(step=0,panic=false){
 const suit=skin.coat==='goldCoat'?'#ffbe21':red
 for(const i of [-1,1])line(dark,10,i*10,0,i*10+step*i,15,i*10+step*i+6,15)
 dot(-16,-23,21,'#7c283e',28)
 dot(0,-17,24,suit,27)
 rect(-22,-12,45,7,dark);rect(8,-12,10,7,gold)
 rect(-23,-4,46,8,cream,4)
 dot(2,-49,18,cream,16);dot(8,-45,17,'#f8bb8a',18)
 dot(15,-48,2,dark);dot(24,-43,5,'#ed735e')
 if(skin.beard!=='none')dot(8,-34,16,cream,13)
 dot(18,-37,3,'#ac4339')
 poly(suit,-17,-60,-14,-79,-36,-68,-17,-88,3,-85,21,-60)
 rect(-21,-65,45,10,cream,5);dot(-36,-68,7,cream)
 if(!panic){
  line(suit,12,-9,-26,6,-17,25,-24);dot(26,-24,7,'#236052')
  return
 }
 dot(14,-48,6,cream);dot(15,-48,3,dark);dot(17,-34,5,'#63142c',7)
 for(const side of [-1,1]){
  const wave=side*Math.sin(t*26)
  const x=side*(39-6*wave),y=-43-21*wave
  line(suit,11,side*14,-20,side*30,-25-9*wave,x,y)
  dot(x,y,8,'#236052')
  dot(side*48,-68+wave*9,3,'#82edff',6)
 }
}
function sled(x,y,s,panic=false){
 at(x,y,s,()=>{
 c.rotate(-.09)
 for(let i=0;i<26;i++)star(-95-((i*23+t*95)%240),15+Math.sin(i*23)*15,2+i%5)
 line(gold,3,-32,-23,25,-5,128,-22,238,-22)
 for(let j=0;j<2;j++)at(103+j*107,Math.sin(t*6+j)*5,.94,()=>{
 const stride=Math.sin(t*9+j)*12
 const gilded=skin.fur==='goldDeer'
 const fur=gilded?'#ffbf20':'#b46239'
 for(let i of [-1,1])for(let a of [-1,1]){
 let b=i*25+a*stride
 line(gilded?(a===1?'#ffcd38':'#b37416'):a===1?'#9a4a32':'#613248',7,i*20,0,b,12,b+i*18,22)
 line(dark,7,b+i*18,22,b+i*22,23)
 }
 dot(-34,-12,9,cream,5);dot(0,-5,35,fur,17)
 line(fur,21,22,-10,35,-36)
 if(skin.antlers!=='none')at(34,-48,skin.antlers==='large'?1.95:1,()=>{
  line('#fee3ae',4,0,0,-12,-12,-12,-29)
  line('#fee3ae',3,-8,-8,-24,-14,-28,-25)
  if(skin.antlers==='large'){
   line(cream,2,-12,-19,-5,-26,-5,-33)
   line(cream,2,-23,-14,-20,-24)
  }
 })
 dot(23,-44,12,gilded?'#df9419':'#874031',6);dot(40,-39,17,gilded?'#ffda55':'#c47441',15)
 if(gilded){star(-11,-9,6);star(1,-4,4)}
 dot(51,-34,12,'#ffcd86',8);dot(46,-43,3,dark);dot(62,-36,6,red)
 glow(62,-36,20,'#ff5633aa');line(red,7,17,-29,36,-16);dot(30,-17,5,gold)
 })
 dot(-76,-21,37,'#a8193e',40)
 for(let i=0;i<2;i++){rect(-106+i*29,-53-i*14,26,32,i?'#207c68':red);rect(-96+i*29,-53-i*14,5,32,gold)}
 at(-35,-10,1,()=>santa(0,panic))
 line(gold,5,-84,26,-84,38,-21,38,-21,26)
 line(gold,5,-120,40,4,40,22,34,25,25,17,24)
 poly('#b41438',-126,-25,-92,-2,-12,-2,10,-18,-2,28,-94,28)
 line(gold,5,-126,-25,-92,-2,-12,-2,10,-18)
 star(-54,12,11)
 })
}
const rnd=i=>(Math.sin(i*133.71)*4300%1+1)%1
function night(g){
 const grad=c.createLinearGradient(0,0,0,h)
 ;['#040d2b','#133664','#3d86a7','#ffcda2'].forEach((v,i)=>grad.addColorStop(i/3,v))
 rect(0,0,w,h,grad)
 for(let i=0;i<100;i++){
 const x=w*i/99,b=h*(.43+.07*Math.sin(i*.078+t*.3))
 const a=c.createLinearGradient(x,b-h*.4,x,b)
 a.addColorStop(0,'transparent');a.addColorStop(.87,g.weather===5?'#38efbb88':'#35ecc735');a.addColorStop(1,'transparent')
 rect(x,b-h*.4,w/99+1,h*.4,a)
 }
 for(let i=0;i<w*.19;i++)star(rnd(i)*w,rnd(i+642)*h*.65,(i%9?1.4:4)+Math.sin(i+t*2))
 const x=w*.8,y=h*.34,r=Math.min(w*.084,h*.077)
 glow(x,y,r*2.6,'#fff1aa88');dot(x,y,r,'#fff4cb')
 for(let i=0;i<22;i++)dot(x+r*(rnd(i)-.5)*1.3,y+r*(rnd(i+24)-.5)*1.3,r*rnd(i+2)*.14,'#f1d99c55')
 for(let j=0;j<2;j++)for(let i=-1;i<w/h*3+1;i++){
 let x=i*h*.38,y=h*(.56+j*.1+rnd(i+8*j)*.12)
 poly(j?'#32618a':'#5789af',x-h*.5,h,x,y,x+h*.5,h)
 poly('#b1d8eb',x-h*.09,y+(h-y)*.18,x,y,x+h*.11,y+(h-y)*.22,x+h*.02,y+30,x,y+45)
 }
 rect(0,h*.78,w,h*.22,'#93b8d7')
 if(g.three)return
 for(let i=0;i<w/65+4;i++){
 let x=i*65-(t*12)%65
 house(x,h*(.81+rnd(i)*.08),.44,i%3)
 }
 for(let i=0;i<w/84+3;i++)pine(i*84-20,h*1.06,1+rnd(i)*1.4)
 for(let i=0;i<2;i++)pine(i*w,h*1.08,h*.0036,true)
}
function childFace(i,awake){
 const hair=['#532e31','#36273c','#a95530'][i]
 dot(1,-4,25,hair,24)
 for(const side of [-1,1])dot(side*21,1,4,'#f49a73',5)
 dot(0,0,22,'#ffc18e',21)
 dot(-6,-17,13,hair,5);dot(10,-16,9,hair,5)
 for(const side of [-1,1]){
  const x=side*9
  dot(side*14,5,4,'#f68676',2.6)
  if(awake){
   dot(x,-4,3.4,dark,4.5)
   dot(x-1,-5.5,1.2,cream)
  }else line(dark,2.5,x-4,-4,x,-2,x+4,-4)
 }
 dot(0,2,2.8,'#cb6748',2.2)
 if(awake)dot(0,10,3.5,'#812d3b',4)
 else line('#812d3b',2.2,-4,9,0,10.5,4,9)
}
function room(g){
 const y=h*.58,scale=Math.min(w/500,h/800)
 const bedY=i=>y-(g.children.length-i-1)*112*scale
 const floor=bedY(0)-32*scale
 rect(0,0,w,h,'#592c3c')
 for(let i=0;i<w;i+=30)rect(i,0,4,h,'#774041')
 rect(0,floor,w,h,'#985338')
 for(let i=0;i<22;i++)rect(0,floor+i*h*.04,w,3,'#643440')
 rect(w*.30,h*.17,w*.22,h*.17,dark)
 rect(w*.31,h*.18,w*.20,h*.15,'#224574')
 dot(w*.46,h*.22,18*scale,cream);rect(w*.405,h*.17,w*.01,h*.17,dark)
 rect(w*.30,h*.25,w*.22,5,dark)
 pine(w*.13,y,scale*1.9,true)
 function parcel(x,bottom,i){
  at(x,bottom-14*scale,scale,()=>{
   rect(-15,-14,30,28,['#ed344b','#0fba93','#5088f7'][g.children[i].box],3)
   rect(-18,-15,36,7,'#ffffff40',2)
   rect(-3,-15,6,29,gold);line(gold,4,0,-15,-10,-23,-13,-16,11,-16,10,-23,0,-15)
  })
 }
 for(let i=0;i<g.children.length;i++){
  const active=i===g.child,awake=active&&g.awake
  const bx=w*.81,by=bedY(i)
  if(active)glow(bx,by-36*scale,125*scale,'#ffd162aa')
  at(bx,by,scale,()=>{
   rect(-82,-46,164,46,'#492339',6);rect(-78,-59,156,25,cream,12)
   at(44,awake?-80:-65,1,()=>childFace(i,awake))
   rect(-78,-68,106,48,['#298479','#7063af','#ad475c'][i],10)
   rect(14,-68,14,48,'#fff4d9',5)
   c.fillStyle=cream;c.font='bold 24px Georgia';c.fillText(awake?'!':'z Z',-14,-78)
   c.fillStyle=active?gold:cream;c.fillText(String(i+1),-34,-36)
  })
  if(i<g.child||active&&(g.delivered||g.returning)){
   parcel(bx-80*scale,by+9*scale,i)
   if(active&&g.delivered&&g.delivered-t*1000<190)for(let j=0;j<7;j++)star(bx+(-80+Math.cos(j*2)*42)*scale,by+(-24+Math.sin(j*2)*30)*scale,6*scale)
  }
 }
 const progress=g.returning?1-g.walk:Math.min(1,g.walk)
 const pos=w*.19+(w*.62-113*scale)*progress
 const feet=y+(bedY(g.child)-y)*progress
 at(pos,feet-18*scale,scale,()=>{
  if(g.returning)c.scale(-1,1)
  santa(g.moving?Math.sin(t*18)*8:0)
 })
 if(!g.delivered&&!g.returning)parcel(pos+33*scale,feet-22*scale,g.child)
 rect(w*.3,h*.13,w*.4,7,dark,4);rect(w*.3,h*.13,w*.4*g.noise,7,red,4)
 if(g.awake)rect(0,0,w,h,'#f61a1833')
}
function badge(item,x,y,size,active=true){
 at(x,y,size/60,()=>{
 if(active)glow(0,0,44,'#ffca5977')
 dot(0,0,30,active?gold:'#a3c6df')
 dot(0,0,27,['#632d46','#175975','#216156','#513a83'][item])
 if(item===0){
  for(const side of [-1,1]){
   line(cream,3,side*6,-5,side*14,-14,side*14,-19)
   line(cream,3,side*10,-10,side*7,-17)
   dot(side*13,-3,7,'#d68c48',4)
  }
  dot(0,4,12,'#cb783e',14)
  for(const side of [-1,1])dot(side*5,2,2,dark)
  dot(0,11,10,'#ffe3ac',8);dot(0,9,6,red,5);dot(-2,7,1.5,cream)
 }else if(item===1){
  for(const offset of [7,-7])at(offset,-offset*.55,1,()=>{
   rect(-10,-11,14,25,offset>0?'#16889b':'#39d6c0',4)
   rect(-10,4,23,12,offset>0?'#16889b':'#39d6c0',5)
   rect(-11,12,25,5,dark,2);rect(-12,-15,18,8,cream,3)
  })
  star(17,-3,5)
 }else if(item===2){
  poly(red,-10,-20,10,-20,5,-9,15,2,-15,2,-5,-9)
  dot(0,6,17,red,14);line(gold,4,-7,-10,7,-10,12,-5)
  star(0,6,10)
 }else{
  for(const side of [-1,1])line(gold,3,0,-9,side*6,-17,0,-22,0,-9)
  rect(-13,-10,26,30,gold,5);rect(-10,-7,20,24,'#d3214f',3)
  line(cream,2,-10,-4,10,-4);star(0,6,9)
 }
 })
}
function packing(g,elapsed){
 const y=h*.64,departure=Math.max(0,(elapsed-1.85)/.75)**2
 const x=w/2-128*u
 if(!g.three){
 house(x,y,u,2)
 rect(x-20*u,y+42*u,40*u,58*u,dark,5*u)
 dot(x+11*u,y+71*u,3*u,gold)
 rect(0,y+94*u,w,h,snow)
 pine(x-91*u,y+100*u,u,true)
 }else paintScene(c,g,t,w,h)
 const sx=w/2+36*u+departure*w,sy=y+60*u-departure*h*.32
 if(!g.three)sled(sx,sy,.68*u)
 for(let i=0;i<4;i++){
  const p=Math.min(1,Math.max(0,(elapsed-.65-i*.21)/.53))
  if(p===1)continue
  const left=w/2+(i-1.5)*94*u
  if(g.three)badge(i,left+(w/2-left)*p,h*(.39+.39*p*p),72*u*(1-p*.9))
  else badge(i,left+(sx-52*u-left)*p,h*.39+(sy-36*u-h*.39)*p*p,72*u*(1-p*.9))
 }
}
function itemHud(g){
 const saved=g.item===-1
 const age=saved?t-g.savedAt/1000:0
 if(age>.65)return
 const active=saved||(g.mode==='fly'?g.item===0: g.item===1?g.awake&&g.moving:g.item===2&&g.moving)
 const size=Math.min(64,w*.14,h*.13)
 const x=size*.75,y=size*.75
 c.save()
 if(saved)c.globalAlpha=1-age/.65
 badge(saved?3:g.item,x,y,size*(active?1.06+.05*Math.sin(10*t):1),active)
 if(active)for(let i=0;i<4;i++){
  const a=i*Math.PI/2+t*2,r=size*(.57+age)
  star(x+r*Math.cos(a),y+r*Math.sin(a),size*.1)
 }
 c.restore()
}
function runaway(g){
 const p=g.missProgress,dir=g.missIndex===0?1:-1
 const launch=Math.max(0,(p-.32)/.6)**2
 const zoom=Math.min(1,p*4)
 const scale=Math.min(w/500,h/540)
 const x=w*(.29+.08*zoom+.12*p),y=h*((g.three?.46:g.alt)+dir*(.09*p+1.25*launch)) + Math.sin(t*24)*scale*6
 const tilt=dir*(.08+.56*p)+Math.sin(t*28)*.085
 if(!g.three)house(w*(.94-.22*g.progress),g.target*h+92*u,u,g.house)
 c.save()
 c.translate(x,y);c.rotate(tilt)
 if(g.three){
  c.translate(-w*.37,-h*.5)
  paintScene(c,g,t,w,h)
 }else sled(0,0,scale*(.51+.49*zoom),true)
 c.restore()
}
export function drawOutfit(preview,equipped,seconds){
 const previous=c
 c=preview.getContext('2d')
 try{
  t=seconds;skin=equipped
  c.setTransform(2,0,0,2,0,0)
  c.clearRect(0,0,460,190)
  c.lineCap=c.lineJoin='round'
  for(let i=0;i<28;i++)star(rnd(i)*460,rnd(i+53)*190,2+Math.sin(i+t*3))
  sled(162,129+3*Math.sin(t*3),.9)
 }finally{c=previous}
}
export function draw(g,seconds){
 skin=g.skin||{}
 t=seconds;w=innerWidth;h=innerHeight;u=Math.min(w/500,h/650)
 const d=Math.min(2,devicePixelRatio)
 if(canvas.width!==Math.floor(w*d)||canvas.height!==Math.floor(h*d)){canvas.width=w*d;canvas.height=h*d}
 c.setTransform(d,0,0,d,0,0);c.lineCap=c.lineJoin='round'
 if(g.mode==='room'){
  if(g.three){
   const labels=paintScene(c,g,t,w,h)
   c.save()
   c.textAlign='center'
   c.shadowColor=dark;c.shadowBlur=4
   labels.forEach(({x,y,s,active,awake},i)=>{
    c.font='bold '+Math.max(15,Math.min(34,22*s))+'px Georgia'
    c.fillStyle=active?gold:cream
    c.fillText(i+1,x-14*s,y+29*s)
    c.fillText(awake?'!':'z Z',x+32*s,Math.max(h*.205,y-(awake?47:35)*s))
    if(active&&g.delivered&&g.delivered-t*1000<190)for(let j=0;j<7;j++)star(x+(-32+Math.cos(j*2)*23)*s,y+(-2+Math.sin(j*2)*16)*s,6*s)
   })
   c.restore()
   rect(w*.3,h*.13,w*.4,7,dark,4);rect(w*.3,h*.13,w*.4*g.noise,7,red,4)
   if(g.awake)rect(0,0,w,h,'#f61a1833')
  }else room(g)
  itemHud(g);return
 }
 night(g)
 if(g.mode==='packing'){packing(g,t-g.packStart/1000);return}
 if(g.mode==='miss')runaway(g)
 else if(g.mode==='fly'){
 const view=g.three?paintScene(c,g,t,w,h):null
 const y=view?.target??g.target*h,x=view?w/2:w*(.94-.22*g.progress)
 if(!view)house(x,y+92*u,u,g.house)
 const band=view?.band??g.band*h,edge=view?w:x
 rect(0,y-band,edge,band*2,'#ffca592e')
 for(const i of [-1,1])line(gold,2,0,y+i*band,edge,y+i*band)
 if(!view||g.locked)star(x,y-17*u,15*u)
 let a=g.locked?Math.max(0,(g.progress-g.locked)/(1-g.locked)):0
 a=a*a*a
 const sx=view?.x??w*.29+(x-w*.29)*a,sy=view?.eye??g.alt*h+(y-g.alt*h)*a
 if(!g.three)sled(sx,sy,u*.51*(1-.86*a))
 if(!g.locked){
 const ok=Math.abs(g.alt-g.target)<=g.band
 if(view)dot(sx,sy,14,'#071532b0')
 c.beginPath();c.arc(sx,sy,11,0,Math.PI*2);c.strokeStyle=ok?'#63ffc8':cream;c.lineWidth=2;c.stroke()
 dot(sx,sy,6,ok?'#63ffc8':gold)
 }
 }else if(g.mode!=='result'||g.missIndex==null){
  if(g.three)paintScene(c,g,t,w,h,g.mode==='title'?g.angle:null)
  else sled(Math.min(w*.445,w*.5-70*Math.min(w/480,h/470)),h*.475+Math.sin(t*2)*7,Math.min(w/480,h/470))
 }
 if(g.weather===4)rect(0,0,w,h,'#cfedff42')
 if(g.weather!==0&&g.weather!==5)for(let i=1;i<(g.weather===2?430:110);i++){
 const speed=g.weather===2||g.weather===3?340:42
 dot((rnd(i)*w-t*speed*(1+i%3)+10000*w)%w,(rnd(i+40)*h+t*(35+i%55))%h,i%3+.6,'#ffffffaa')
 }
 if(g.mode==='fly')itemHud(g)
}
