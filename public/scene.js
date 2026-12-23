import {Renderer} from './renderer.js'
const red=0xed2542,berry=0x9b1c39,gold=0xffc348,white=0xfff4db,ink=0x18203b,green=0x138574,skin=0xffbd89
const {sin,cos,PI}=Math

function gift(r,x,y,z,i,s=1){
 const color=[red,green,0x5088f7][i]
 r.box(color,x,y,z,32*s,28*s,30*s)
 r.box(color,x,y-11*s,z,35*s,8*s,33*s)
 r.box(gold,x,y,z,6*s,31*s,34*s)
 r.box(gold,x,y,z,36*s,30*s,6*s)
 for(const side of [-1,1]){
  r.rod(gold,2*s,x,y-15*s,z,x+side*10*s,y-23*s,z)
  r.rod(gold,2*s,x+side*10*s,y-23*s,z,x+side*12*s,y-15*s,z)
 }
}
function santa(r,x,y,step=0,f=1){
 const ball=(color,a,b,z,...size)=>r.ball(color,x+a*f,y+b,z,...size)
 for(const i of [-1,1]){
  const foot=i*step
  r.rod(red,7,x,y-19,i*10,x+foot*f,y-5,i*10)
  ball(ink,foot+3,-5,10*i,11,6,7)
 }
 ball(berry,-18,-36,0,16,24,20)
 ball(red,0,-34,0,23,26,23)
 r.drum(ink,x,y-28,0,24,8)
 r.box(gold,x+23*f,y-28,0,4,9,11)
 ball(white,0,-19,0,22,6,22)
 ball(white,0,-61,0,21,22,21)
 ball(skin,7,-64,0,17,17,18)
 ball(white,13,-51,0,15,14,17)
 for(const i of [-1,1]){
  ball(ink,22,-65,7*i,2,3,2)
  ball(0xff8976,19,-60,11*i,3)
  ball(white,25,-56,6*i,5,4,8)
  r.rod(red,8,x,y-44,i*18,x+16*f,y-34,i*24)
  r.rod(white,8,x+14*f,y-35,i*24,x+19*f,y-32,i*24)
  ball(green,22,-33,i*23,8)
 }
 ball(0xfa7257,26,-60,0,5)
 ball(red,-2,-78,0,20,18,19)
 r.rod(red,9,x-6*f,y-87,0,x-28*f,y-80,0)
 ball(white,0,-75,0,23,6,22)
 ball(white,-29,-78,0,8)
}
function deer(r,x,y,t){
 const brown=0xb86137,tan=0xffd89b
 for(const i of [-1,1])for(const side of [-1,1]){
  const a=x+i*20,b=a+i*8+side*10*sin(t),c=b+i*11,z=side*8
  r.rod(brown,4,a,y,z,b,y+14,z)
  r.ball(brown,b,y+14,z,4)
  r.rod(brown,3.5,b,y+13,z,c,y+22,z)
  r.ball(ink,c,y+22,z,5,4,4)
 }
 r.ball(white,x-32,y-9,0,9,6,6)
 r.ball(brown,x,y-4,0,34,17,15)
 r.rod(brown,11,x+17,y-6,0,x+35,y-38,0)
 r.rod(red,13,x+24,y-18,0,x+28,y-25,0)
 r.ball(gold,x+38,y-17,0,5)
 for(const i of [-1,1]){
  r.rod(tan,2.6,x+33,y-48,i*7,x+22,y-72,i*14)
  r.rod(tan,2,x+28,y-59,i*10,x+12,y-65,i*14)
  r.rod(tan,2,x+12,y-65,i*14,x+10,y-73,i*15)
  r.rod(tan,2,x+26,y-63,i*12,x+31,y-72,i*14)
  r.ball(brown,x+28,y-44,i*12,10,5,6)
 }
 r.ball(0xcf7741,x+40,y-39,0,18,16,15)
 r.ball(tan,x+53,y-33,0,12,9,11)
 for(const i of [-1,1]){
  r.ball(ink,x+47,y-42,i*13,3)
  r.ball(white,x+48,y-43,i*15,1)
 }
 r.ball(red,x+64,y-36,0,6)
 r.ball(white,x+66,y-39,3,1.6)
}
function sleigh(r,t){
 const bob=i=>5*sin(t*6+i)
 for(const i of [-1,1]){
  const z=i*27
  r.rod(gold,3,-119,40,z,7,40,z)
  r.rod(gold,3,6,40,z,24,30,z)
  r.rod(gold,3,23,31,z,24,19,z)
  r.ball(gold,24,19,z,4)
  for(const x of [-86,-19])r.rod(gold,3,x,25,z,x,40,z)
  r.rod(gold,1.6,-10,-11,z,128,bob(0)-21,i*12)
  r.rod(gold,1.6,128,bob(0)-21,i*12,235,bob(1)-21,i*12)
 }
 r.box(berry,-54,16,0,108,23,58)
 r.box(red,-54,5,0,116,14,62)
 r.box(gold,-54,-2,0,118,4,64)
 r.box(berry,-109,-7,0,11,38,62)
 r.box(gold,-109,-26,0,14,5,64)
 r.box(red,0,-6,0,10,23,62)
 r.box(gold,0,-18,0,13,5,64)
 for(const i of [-1,1]){
  r.ball(gold,-54,12,i*30,10,10,3)
  r.ball(white,-54,12,i*33,5,5,2)
 }
 gift(r,-86,-22,14,1)
 gift(r,-85,-21,-15,2,.88)
 gift(r,-84,-49,-3,0,.8)
 santa(r,-34,0)
 deer(r,103,bob(0),t*9)
 deer(r,210,bob(1),t*9+1)
}
function pine(r,x,y,z){
 r.drum(0x753e34,x,y-16,z,7,32)
 for(let j=0;j<4;j++){
  const a=40-j*6,b=y-40-j*22
  r.cone(0x126054,x,b,z,a,56)
  r.cone(0xb4e5f3,x,b-6,z,a-2,51)
  for(let k=0;k<8;k++){
   const angle=k*PI/4+j
   r.ball([red,gold,white][k%3],x+cos(angle)*(a-3),b+22,z+sin(angle)*(a-3),3.5)
  }
 }
 r.ball(gold,x,y-135,z,8)
}
function house(r,k,height){
 const color=[0xb95150,0xbb8475,0x9b523d,0x6579a2,0x487995,0xd77539][k]
 const a=[68,100,80,62,52,80][k],snow=0xe2f6ff
 const cottage=k!==3&&k!==4
 const floors=cottage?(k===1?3:2):Math.ceil(height/52)
 const ground=60+floors*52
 if(cottage){
  r.ball(0xa3ccea,0,ground+height*.51-20,0,330,height*.51,214)
  r.ball(snow,0,ground+32,0,201,48,132)
  pine(r,-a-34,ground+12,16)
  r.box(ink,0,ground-27,61,38,58,8)
  r.box(0x28746b,0,ground-25,66,30,52,4)
  r.ball(gold,9,ground-22,69,3)
 }
 r.box(color,0,60+floors*26,0,a*2,floors*52,116)
 for(const side of [-1,1]){
  for(let j=0;j<floors;j++){
   for(let x=0;x<Math.floor(a/19);x++){
    if(k===4&&j===0)continue
    const X=(x-(Math.floor(a/19)-1)/2)*37,Y=90+j*52
    if(cottage&&side===1&&j===floors-1&&Math.abs(X)<35)continue
    r.box(ink,X,Y,side*58,28,36,5)
    r.box(gold,X,Y,side*61,22,30,2)
    r.box(color,X,Y,side*63,3,32,2)
    r.box(color,X,Y,side*63,24,3,2)
    r.box(snow,X,Y+18,side*61,32,5,9)
   }
   for(const z of [-25,25]){
    r.box(ink,side*a,90+j*52,z,4,36,28)
    r.box(gold,side*(a+3),90+j*52,z,3,28,22)
   }
  }
 }
 r.box(0x46304a,0,59,0,a*2+14,13,130)
 if(k===3)r.box(snow,0,51,0,a*2+16,8,132)
 else r.roof(snow,37,a+9,67)
 for(let i=0;i<11;i++)r.ball([red,gold,green][i%3],(i-5)*a/5,61,66,3)
 if(k===4){
  r.ball(ink,0,80,63,26,26,5)
  r.ball(white,0,80,67,22,22,3)
  r.rod(ink,2,0,80,71,0,65,71)
  r.rod(ink,2,0,80,71,11,85,71)
 }
 r.box(k===5?gold:berry,0,32,0,32,58,32)
 for(const s of [-1,1]){
  r.box(k===5?gold:snow,0,5,s*18,44,10,8)
  r.box(k===5?gold:snow,s*18,5,0,8,10,28)
 }
 r.box(ink,0,9,0,28,2,28)
}
function furniture(r,g,view,w,h,s,y,back,pitch){
 view(0,0)
 const span=w/s+500
 r.box(0x75394a,0,-h/s,back-135,span,2*h/s,16)
 for(let x=-span/2;x<span/2;x+=34)r.box(0x864155,x,-h/s,back-126,6,2*h/s,2)
 r.box(0x49263b,0,-14,back-122,span,28,12)
 for(let z=back-103;z<h/s+48;z+=48){
  r.box(0x693646,0,6,z,span,10,48)
  r.box(0xab6043,0,4,z,span,8,46)
 }
 const wall=back-116
 r.box(ink,-52,-115,wall,136,148,12)
 r.box(0x244f86,-52,-115,wall+7,120,132,4)
 r.ball(white,-26,-150,wall+10,16,16,2)
 r.box(ink,-52,-115,wall+12,7,140,6)
 r.box(ink,-52,-115,wall+12,128,6,6)
 r.box(0xdf9163,-52,-40,wall+12,152,9,28)
 pine(r,-180,-1,back-58)
 r.ball(0x742942,-9,0,back/2,109,2,136-back/2)
 r.ball(0xc88350,-9,-1,back/2,101,2,126-back/2)
 r.ball(0x9f3449,-9,-2,back/2,96,2,120-back/2)
 const labels=[]
 for(let i=0;i<g.children.length;i++){
  const z=back+i*164,active=i===g.child,awake=active&&g.awake
  view(154,z)
  r.ball(0x713540,0,0,0,105,2,63)
  for(const a of [-1,1])for(const b of [-1,1])r.box(0x452039,a*76,-17,b*39,10,34,10)
  r.box(0x512339,0,-24,0,174,18,94)
  r.box(0x512339,82,-46,0,12,77,94)
  r.box(active?gold:white,0,-29,0,176,5,96)
  r.box(white,0,-40,0,160,16,88)
  r.ball(white,48,-49,0,31,11,40)
  const head=awake?-87:-69
  if(awake)r.ball(0xf9b655,36,-60,0,19,22,21)
  r.ball([0x582d32,0x372639,0xad522e][i],49,head-4,0,26)
  r.ball(skin,41,head,7,22)
  for(const side of [-1,1]){
   const x=35+side*8
   if(awake)r.ball(ink,x,head-7,25+side*2,3.5)
   else r.rod(ink,1.6,x-3,head-7,25+side*2,x+3,head-7,26+side*2)
  }
  r.box([green,0x7862ba,0xbc4863][i],-30,-47,0,104,33,94)
  r.box(white,17,-48,0,12,35,96)
  if(i<g.child||active&&(g.delivered||g.returning))gift(r,-107,-18,26,g.children[i].box)
  labels.push({x:w/2+126*s,y:y+(z*sin(pitch)-72)*s,active,awake,s})
 }
 return labels
}
function bedroom(r,g,t,w,h,d){
 const s=Math.min(w/520,h/960),pitch=.63
 const y=h*.58,back=-(g.children.length-1)*164
 const view=(x,z)=>r.view((w/2+x*s)*d,(y+z*s*sin(pitch))*d,s*d,0,pitch,z*s*d*cos(pitch))
 // Cache colour and depth together so Santa can pass behind furniture.
 const key=[w,h,d,g.child,g.awake,!!g.delivered||g.returning,...g.children.map(child=>child.box)].join('/')
 if(r.room?.key!==key){
  r.clear()
  const labels=furniture(r,g,view,w,h,s,y,back,pitch)
  r.room={key,labels,pixels:r.pixels.slice(),depth:r.depth.slice()}
 }else{
  r.pixels.set(r.room.pixels)
  r.depth.set(r.room.depth)
 }
 const p=g.returning?1-g.walk:Math.min(1,g.walk)
 view(-165+p*179,(back+g.child*164)*p)
 r.ball(0x582239,0,-4,0,36,2,23)
 santa(r,0,-5,g.moving?sin(t*18)*11:0,g.returning?-1:1)
 if(!g.returning&&!g.delivered)gift(r,36,-36,0,g.children[g.child].box)
 return r.room.labels
}

export function renderScene(r,g,t,w,h,d,angle,frame){
 if(g.mode==='room')return bedroom(r,g,t,w,h,d)
 r.room=null
 r.clear()
 const u=Math.min(w/500,h/650)
 const view=(x,y,s,yaw,pitch,z,roll)=>r.view(x*d,y*d,s*d,yaw,pitch,z*d,roll)
 for(let i=-1;i<w/112+2;i++){
  const n=i+Math.floor(t*24/112)
  view(i*112-(t*24)%112,h*.88,.84+.19*cos(n*8),.28,.18,-1000)
  pine(r,0,0,0)
 }
 for(const side of [0,1]){
  view(side*w,h*1.03,h*.00285,.4,.2,-700)
  pine(r,0,0,0)
 }
 if(g.mode==='fly'){
  const x=w*(.94-.22*g.progress),y=g.target*h
  view(x,y,u,.39,.26,-430*u)
  house(r,g.house,h/u)
  const a=g.locked?Math.max(0,(g.progress-g.locked)/(1-g.locked))**3:0
  view(w*.29+(x-w*.29)*a,g.alt*h+(y-g.alt*h)*a,u*.51*(1-.86*a),.44-a*1.65,.18,0,-.08)
 }else if(g.mode==='packing'){
  const departure=Math.max(0,(t-g.packStart/1000-1.85)/.75)**2
  view(w/2-128*u,h*.64-92*u,u,-.34,.2,-400*u)
  house(r,2,h/u)
  view(w/2+36*u+departure*w,h*.64+60*u-departure*h*.32,.68*u,.5,.18,0,-.09)
 }else{
  const s=Math.min(w/455,h/535)
  const yaw=angle?.yaw??(.51+.23*sin(t*.68)),pitch=angle?.pitch??(.18+.08*cos(t*.73))
  // Orbit about the team's centre, keeping both ends on screen.
  const space=frame?.space??h*.33
  const scale=Math.min(s,space/(166+392*Math.max(.16,Math.abs(sin(yaw)*sin(pitch)))))
  view(w/2,(frame?.center??h*.45)+sin(t*2)*5,scale,yaw,pitch,0,-.1)
  for(let i=0;i<3;i++)r.origin[i]+=15*r.axes[i*3+1]-78*r.axes[i*3]
 }
 if(!angle)for(let i=0;i<22;i++){
  const distance=(i*23+t*94)%235
  const radius=(1-distance/250)*(i%3+1.4)
  r.ball(i%2?gold:white,-119-distance,34+sin(i*13+t)*17,cos(i*31)*25,radius)
 }
 sleigh(r,t)
 return []
}
let layer,context,buffer,renderer
export function paintScene(c,g,t,w,h,angle){
 const d=Math.min(2,Math.sqrt(1900000/(w*h)))
 const width=Math.ceil(w*d),height=Math.ceil(h*d)
 if(!layer){
  layer=document.createElement('canvas')
  context=layer.getContext('2d')
 }
 if(layer.width!==width||layer.height!==height||!renderer){
  layer.width=width;layer.height=height
  buffer=context.createImageData(width,height)
  renderer=new Renderer(width,height,buffer.data)
 }
 let frame
 if(g.mode==='title'){
  const top=document.getElementById('title').getBoundingClientRect().bottom
  const bottom=document.getElementById('launch').getBoundingClientRect().top
  frame={center:(top+bottom)/2,space:Math.max(80,bottom-top-10)}
 }
 const labels=renderScene(renderer,g,t,w,h,d,angle,frame)
 context.putImageData(buffer,0,0)
 c.drawImage(layer,0,0,width/d,height/d)
 return labels
}
