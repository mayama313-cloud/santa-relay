const canvas=document.querySelector('canvas'), c=canvas.getContext('2d')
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
function santa(step=0){
 for(const i of [-1,1])line(dark,10,i*10,0,i*10+step*i,15,i*10+step*i+6,15)
 dot(-16,-23,21,'#7c283e',28)
 dot(0,-17,24,red,27)
 rect(-22,-12,45,7,dark);rect(8,-12,10,7,gold)
 rect(-23,-4,46,8,cream,4)
 dot(4,-44,20,cream,24);dot(10,-46,15,'#f8bb8a')
 dot(15,-48,2,dark);dot(24,-43,5,'#ed735e')
 dot(8,-34,16,cream,13);dot(18,-37,3,'#ac4339')
 poly(red,-17,-60,-14,-79,-36,-68,-17,-88,3,-85,21,-60)
 rect(-21,-65,45,10,cream,5);dot(-36,-68,7,cream)
 line(red,12,-9,-26,6,-17,25,-24);dot(26,-24,7,'#236052')
}
function sled(x,y,s){
 at(x,y,s,()=>{
 c.rotate(-.09)
 for(let i=0;i<26;i++)star(-95-((i*23+t*95)%240),15+Math.sin(i*23)*15,2+i%5)
 line(gold,3,-32,-23,25,-5,128,-22,238,-22)
 for(let j=0;j<2;j++)at(103+j*107,Math.sin(t*6+j)*5,.94,()=>{
 const stride=Math.sin(t*9+j)*12
 for(let i of [-1,1])for(let a of [-1,1]){
 let b=i*25+a*stride
 line(a===1?'#9a4a32':'#613248',7,i*20,0,b,12,b+i*18,22)
 line(dark,7,b+i*18,22,b+i*22,23)
 }
 dot(-34,-12,9,cream,5);dot(0,-5,35,'#b46239',17)
 line('#b46239',21,22,-10,35,-36)
 line('#fee3ae',5,34,-48,22,-60,22,-77)
 line('#fee3ae',4,26,-56,10,-62,6,-73)
 dot(23,-44,12,'#874031',6);dot(40,-39,17,'#c47441',15)
 dot(51,-34,12,'#ffcd86',8);dot(46,-43,3,dark);dot(62,-36,6,red)
 glow(62,-36,20,'#ff5633aa');line(red,7,17,-29,36,-16);dot(30,-17,5,gold)
 })
 dot(-76,-21,37,'#a8193e',40)
 for(let i=0;i<2;i++){rect(-106+i*29,-53-i*14,26,32,i?'#207c68':red);rect(-96+i*29,-53-i*14,5,32,gold)}
 at(-35,-10,1,santa.bind(null,0))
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
 for(let i=0;i<w/65+4;i++){
 let x=i*65-(t*12)%65
 house(x,h*(.81+rnd(i)*.08),.44,i%3)
 }
 for(let i=0;i<w/84+3;i++)pine(i*84-20,h*1.06,1+rnd(i)*1.4)
 for(let i=0;i<2;i++)pine(i*w,h*1.08,h*.0036,true)
}
function room(g){
 const y=h*.6
 rect(0,0,w,h,'#592c3c')
 for(let i=0;i<w;i+=30)rect(i,0,4,h,'#774041')
 rect(0,y,w,h,'#985338')
 for(let i=0;i<12;i++)rect(0,y+i*h*.04,w,3,'#643440')
 rect(w*.38,y-h*.4,w*.24,h*.23,dark)
 rect(w*.39,y-h*.39,w*.22,h*.21,'#224574')
 dot(w*.55,y-h*.34,u*24,cream);rect(w*.495,y-h*.4,w*.01,h*.23,dark)
 rect(w*.38,y-h*.29,w*.24,5,dark)
 pine(w*.86,y,u*1.75,true)
 at(Math.max(w*.26,180*u),y,u,()=>{
 rect(-82,-46,164,46,'#492339',6);rect(-78,-59,156,25,cream,12)
 dot(-49,g.awake?-88:-68,23,'#ffbb83')
 line(dark,3,-48,g.awake?-88:-68,-41,g.awake?-88:-68)
 if(g.awake)dot(-44,-88,5,dark)
 rect(-34,-71,112,51,'#298479',10)
 c.fillStyle=cream;c.font='bold 32px Georgia';c.fillText(g.awake?'!':'z Z',-50,-119)
 })
 const pos=w*(.09+Math.min(1,g.walk)*.7)
 at(pos,y-18*u,u,()=>santa(g.moving?Math.sin(t*18)*8:0))
 at(g.delivered?w*.84:pos+33*u,g.delivered?y-14*u:y-34*u,u,()=>{
 rect(-15,-14,30,28,red,3);rect(-18,-15,36,7,'#ff5745',2)
 rect(-3,-15,6,29,gold);line(gold,4,0,-15,-10,-23,-13,-16,11,-16,10,-23,0,-15)
 if(g.delivered){
 glow(0,0,70,'#fff69a99')
 for(let i=0;i<7;i++)star(Math.cos(i*2)*54,-40+Math.sin(i*2)*36,7)
 }
 })
 rect(w*.3,h*.13,w*.4,7,dark,4);rect(w*.3,h*.13,w*.4*g.noise,7,red,4)
 if(g.awake)rect(0,0,w,h,'#f61a1833')
}
export function draw(g,seconds){
 t=seconds;w=innerWidth;h=innerHeight;u=Math.min(w/500,h/650)
 const d=Math.min(2,devicePixelRatio)
 if(canvas.width!==Math.floor(w*d)||canvas.height!==Math.floor(h*d)){canvas.width=w*d;canvas.height=h*d}
 c.setTransform(d,0,0,d,0,0);c.lineCap=c.lineJoin='round'
 if(g.mode==='room'){room(g);return}
 night(g)
 if(g.mode==='fly'){
 let y=g.target*h,x=w*(.94-.22*g.progress)
 house(x,y+92*u,u,g.house)
 rect(0,y-g.band*h,x,g.band*h*2,'#ffca592e')
 for(const i of [-1,1])line(gold,2,0,y+i*g.band*h,x,y+i*g.band*h)
 star(x,y-17*u,15*u)
 let a=g.locked?Math.max(0,(g.progress-g.locked)/(1-g.locked)):0
 a=a*a*a
 const sx=w*.29+(x-w*.29)*a,sy=g.alt*h+(y-g.alt*h)*a
 sled(sx,sy,u*.51*(1-.86*a))
 if(!g.locked){
 const ok=Math.abs(g.alt-g.target)<=g.band
 c.beginPath();c.arc(sx,sy,11,0,Math.PI*2);c.strokeStyle=ok?'#63ffc8':cream;c.lineWidth=2;c.stroke()
 dot(sx,sy,6,ok?'#63ffc8':gold)
 }
 }else sled(Math.min(w*.445,w*.5-70*Math.min(w/480,h/470)),h*.475+Math.sin(t*2)*7,Math.min(w/480,h/470))
 if(g.weather===4)rect(0,0,w,h,'#cfedff42')
 if(g.weather!==0&&g.weather!==5)for(let i=1;i<(g.weather===2?430:110);i++){
 const speed=g.weather===2||g.weather===3?340:42
 dot((rnd(i)*w-t*speed*(1+i%3)+10000*w)%w,(rnd(i+40)*h+t*(35+i%55))%h,i%3+.6,'#ffffffaa')
 }
}
