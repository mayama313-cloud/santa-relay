import {Renderer} from './renderer.js'
import {roomLayout} from './rules.js'
const red=0xed2542,berry=0x9b1c39,gold=0xffc348,white=0xfff4db,ink=0x18203b,green=0x138574,skin=0xffbd89
const {sin,cos,PI}=Math

function gift(r,x,y,z,i,s=1){
 const color=[red,0x0fba93,0x5088f7][i]
 r.box(color,x,y,z,32*s,28*s,30*s)
 r.box(color,x,y-11*s,z,35*s,8*s,33*s)
 r.box(gold,x,y,z,6*s,31*s,34*s)
 r.box(gold,x,y,z,36*s,30*s,6*s)
 for(const side of [-1,1]){
  r.rod(gold,2*s,x,y-15*s,z,x+side*10*s,y-23*s,z)
  r.rod(gold,2*s,x+side*10*s,y-23*s,z,x+side*12*s,y-15*s,z)
 }
}
const suitColor=skin=>skin?.coat==='goldCoat'?gold:red
function deer(r,x,y,t,skin){
 const gilded=skin?.fur==='goldDeer'
 const brown=gilded?0xffbf20:0xb86137,tan=0xffd89b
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
  if(skin?.antlers!=='none'){
   const size=skin?.antlers==='large'?2:1
   const branch=(a,b,c,d,e,f)=>r.rod(tan,1.7+size*.7,
    x+33+a*size,y-48+b*size,i*(7+c*size),x+33+d*size,y-48+e*size,i*(7+f*size))
   branch(0,0,0,-11,-24,7)
   branch(-5,-11,3,-21,-17,7)
   branch(-21,-17,7,-23,-25,8)
   branch(-7,-15,5,-2,-24,7)
   if(size===2){
    branch(-11,-24,7,-14,-31,14)
    branch(-16,-15,6,-15,-23,11)
   }
  }
  r.ball(brown,x+28,y-44,i*12,10,5,6)
 }
 r.ball(gilded?0xffda55:0xcf7741,x+40,y-39,0,18,16,15)
 r.ball(tan,x+53,y-33,0,12,9,11)
 for(const i of [-1,1]){
  r.ball(ink,x+47,y-42,i*13,3)
  r.ball(white,x+48,y-43,i*15,1)
 }
 r.ball(red,x+64,y-36,0,6)
 r.ball(white,x+66,y-39,3,1.6)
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
function hands(r,spread,y,z,holding,skin){
 for(const side of [-1,1]){
  const x=side*spread
  r.rod(suitColor(skin),9,x*1.7,y+21,z+34,x,y+3,z+6)
  r.rod(white,10,x*1.14,y+7,z+12,x,y+2,z+5)
  r.ball(green,x,y,z,8,8,10)
  r.ball(0x1ba789,x-side*6,y-3,z-1,4,5,6)
  if(!holding)r.ball(gold,x,y-8,z,2)
 }
}

function runaway(r,t,w,h,f,gear){
 const suit=suitColor(gear)
 // Cut to a side view so Santa's reaction is visible outside the cockpit.
 r.lens(w*.37,h*.5,f)
 const scale=Math.min(w/500,h/540)*600/f
 r.view(0,0,-600,-.24,.09,scale)
 for(const side of [-1,1]){
  const z=side*26
  r.rod(gold,3,-119,37,z,9,37,z)
  r.rod(gold,3,9,37,z,27,21,z)
  for(const x of [-94,-19])r.rod(gold,3,x,36,z,x,16,z)
  r.rod(gold,1.5,-8,-4,z,200,-18,side*33)
 }
 r.box(berry,-54,10,0,121,32,63)
 r.box(gold,-54,-6,0,126,5,66)
 r.box(berry,-108,-19,0,15,32,62)
 r.ball(gold,-52,10,32,11,11,3)
 r.ball(berry,-87,-38,0,26,34,24)
 r.ball(suit,-40,-25,0,25,31,24)
 r.ball(white,-37,-65,0,25,19,22)
 r.ball(skin,-33,-62,10,22,23,17)
 const beard=gear?.beard!=='none'
 if(beard)r.ball(white,-32,-47,13,21,18,16)
 r.ball(0x641334,-28,-47,beard?28:23,5,7,3)
 r.ball(0xf47a59,-28,-57,28,5)
 r.ball(suit,-42,-85,0,23,20,20)
 r.rod(suit,11,-47,-96,0,-69,-87,0)
 r.ball(white,-75,-84,0,9)
 r.ball(white,-38,-77,0,28,7,25)
 for(const side of [-1,1]){
  const eye=-30+side*8
  r.ball(white,eye,-65,26,6,7,4)
  r.ball(ink,eye+1,-65,30,2.8)
  const wave=side*sin(t*26),x=-40+side*(42-6*wave),y=-51-23*wave
  r.rod(suit,7,-40+side*15,-28,10,-40+side*33,-34-9*wave,14)
  r.rod(suit,7,-40+side*33,-34-9*wave,14,x,y,18)
  r.ball(white,x,y+4,18,9)
  r.ball(green,x,y-3,19,9)
  r.ball(0x70dfff,-40+side*49,-78+9*wave,16,3,6,3)
 }
 deer(r,90,4*sin(t*12),t*16,gear)
 deer(r,198,6*cos(t*12),t*16+1,gear)
}
// レベルが上がるほどソリの装飾が増える
function decorate(r,rim,t,level){
 if(level<2)return
 const lights=level>=7?[red,0xff8a2a,gold,0x3fe08a,0x4fb4ff,0xb47aff]:[red,gold,0x3fe08a]
 const beat=Math.floor(t*3)
 const star=(x,y,z,s,color)=>{
  for(let i=0;i<5;i++){
   const a=i*PI*2/5,b=(i+2)*PI*2/5
   r.rod(color,s*.14,x+sin(a)*s,y-cos(a)*s,z,x+sin(b)*s,y-cos(b)*s,z)
  }
  r.ball(white,x,y,z,s*.25)
 }
 // Lv2: 電飾
 for(let i=-7;i<=7;i++)r.ball(lights[(i+7+beat)%lights.length],i*11,rim-2+2*cos(i*PI),-78,2.1)
 // Lv3: 鈴とリボン
 if(level>=3)for(const s of [-1,1]){
  r.ball(gold,s*34,rim+4,-77,4)
  r.ball(ink,s*34,rim+6,-73,1)
  r.rod(red,1.5,s*34,rim,-77,s*29,rim-5,-77)
  r.rod(red,1.5,s*34,rim,-77,s*39,rim-5,-77)
 }
 // Lv4: 宝石
 if(level>=4){
  r.box(gold,0,rim+29,-80,104,2,3)
  for(let i=-3;i<=3;i++)r.ball([0x4fd8ff,0xff5fa8,0x58f0a0][(i+3)%3],i*14,rim+29,-77,3,3,2)
 }
 // Lv5: 星のエンブレム
 if(level>=5)star(0,rim-9,-76,8,gold)
 // Lv6: 舞う星屑
 if(level>=6)for(let i=0;i<8;i++){
  const side=i%2?1:-1,p=(t*.25+i/8)%1
  star(side*(34+8*sin(t+i)),rim-8-p*65,-105,1+3*sin(p*PI),i%3?gold:white)
 }
 // Lv7: 王冠と黄金の手すり
 if(level>=7){
  for(const s of [-1,1])r.rod(0xffe27a,2.5,s*56,rim-17,-84,s*56,rim-17,-12)
  r.box(0xffd23f,0,rim-22,-76,18,4,3)
  for(const x of [-8,0,8]){
   r.rod(0xffd23f,1.6,x,rim-23,-76,x*1.2,rim-(x?30:34),-76)
   r.ball(x?0x4fd8ff:red,x*1.2,rim-(x?31:35),-76,2.2)
  }
 }
}
function flightDeck(r,g,t,w,h,f,angle,frame){
 const fly=g.mode==='fly',packing=g.mode==='packing'
 const a=fly&&g.locked?Math.max(0,(g.progress-g.locked)/(1-g.locked))**3:0
 const elapsed=packing?t-g.packStart/1000:0
 const departure=packing?Math.max(0,(elapsed-1.85)/.75)**2:1
 const eye=fly?h*.4:frame?.center??h*.4
 const yaw=angle?.yaw??(fly?0:.017*sin(t*.68))
 const pitch=angle?.pitch??(fly?0:.009*cos(t*.73))
 r.lens(w/2,eye,f,yaw,pitch,g.seatX,g.seatZ)
 const offset=fly?(g.target-g.alt)*.68*h*(1-a):0
 let hud
 // The chimney centre and the timing band share the same projection.
 if(fly){
  const distance=800-435*g.progress-194*a
  const project=dy=>r.marker(0,dy*distance/f,-distance)
  const sight=project(0),chimney=project(offset)
  const edge=project(offset-Math.sign(offset)*g.band*h*.68)
  hud={x:sight.x,eye:sight.y,target:chimney.y,band:Math.abs(chimney.y-edge.y)}
  if(!offset)hud.band=g.band*h*.68
  r.view(0,offset*distance/f,-distance,.18*(1-a),.05+a*.54)
  house(r,g.house,640)
 }
 const travel=packing?departure*330:fly?g.progress*510:t*38
 const ground=packing?126+departure*110:208+offset*240/f
 for(const side of [-1,1]){
  for(let i=0;i<5;i++){
   const z=1100-(travel+204*i)%1020
   const x=side*(245+46*cos(i*5))
   r.view(x,ground,-z,0,0,.95)
   pine(r,0,0,0)
  }
  if(!fly){
   r.view(side*190,ground-135,-625+departure*95,side*.38,0,.72)
   house(r,side===1?0:2,460)
  }
 }
 const span=Math.min(w*.245,f*.355)
 const ride=fly?(.475-.14*a)*h:packing?.5*h:eye+(frame&&g.skin?.antlers==='large'?.035:-.025)*h
 const depth=225,scale=Math.min(.98,w/f*.8,(frame?.space??h)*1.56/f)
 const handY=fly?.654*h:packing?.72*h:eye+Math.min(h*.2,(frame?.space??h)*.47)
 const lift=(handY-eye)*63/f+sin(t*4)*.72
 const grip=Math.min(38,span*87/f)
 for(const side of [-1,1]){
  const x=side*span*depth/f
  const y=(ride-eye)*depth/f+sin(t*6+side)*4
  r.view(x,y,-depth,-PI/2+side*.09,0,scale)
  deer(r,0,0,t*9+side,g.skin)
  r.view(0,0,0)
  for(const strap of [-1,1]){
   r.rod(gold,1.15,side*grip+strap*3,lift,-63,x+strap*12*scale,y-19*scale,-depth-24*scale)
  }
 }
 r.view(0,0,0)
 const rim=lift*1.38+12
 r.box(berry,0,rim+120,-85,175,240,7)
 r.box(gold,0,rim,-85,177,4,9)
 r.box(0x701a34,0,rim+15,-81,120,19,2)
 for(const side of [-1,1]){
  r.rod(gold,.8,side*8,rim+15,-79,side*47,rim+15,-79)
  for(const x of [14,22,30])r.ball(gold,side*x,rim+15,-79,1.7)
 }
 r.ball(gold,0,rim+15,-79,9,9,2)
 r.ball(0x175158,0,rim+15,-77,7.6,7.6,2)
 for(let i=0;i<3;i++){
  const x=5*sin(i*PI/3),y=5*cos(i*PI/3),mid=(rim+15)*74/77
  r.rod(white,.66,-x,mid-y,-74,x,mid+y,-74)
 }
 for(const side of [-1,1]){
  r.box(red,side*60,rim+11,-48,7,43,77)
  r.box(gold,side*60,rim-11,-48,9,4,78)
  r.ball(gold,side*60,rim-12,-85,6)
 }
 decorate(r,rim,t,g.level||1)
 hands(r,grip,lift,-63,false,g.skin)
 return hud
}

function childFace(r,i,awake){
 const hair=[0x582d32,0x372639,0xad522e][i]
 r.ball(hair,0,-4,-5,25,25,23)
 r.ball(skin,0,0,0,22,21,22)
 r.ball(hair,-6,-17,11,13,5,6)
 r.ball(hair,10,-16,11,9,5,6)
 for(const side of [-1,1]){
  const x=side*9
  r.ball(0xf49a73,side*21,1,1,4,5,4)
  r.ball(0xfa897a,side*13,5,16,4,2.6,2.4)
  if(awake){
   r.ball(ink,x,-4,19.6,3.4,4.5,2.6)
   r.ball(white,x-1,-5.5,21.9,1.15)
  }else{
   r.rod(ink,1.25,side*5,-4,21,side*7.5,-2.5,20.6)
   r.rod(ink,1.25,side*7,-2.5,20.6,side*11,-2.5,19)
   r.rod(ink,1.25,side*10.5,-2.5,19,side*13,-4,17.3)
  }
 }
 r.ball(0xe58058,0,2,22,2.8,2.3,2.8)
 if(awake)r.ball(0x812d3b,0,10,19,3.5,4,2.6)
 else{
  r.rod(0x812d3b,1.15,-2,10,19.5,2,10,19.5)
  for(const side of [-1,1])r.rod(0x812d3b,1.15,side*1.5,10,19.5,side*4.5,8.5,19.8)
 }
}
function bedroom(r,g,t,w,h,f){
 const progress=g.returning?1-g.walk:Math.min(1,g.walk)
 const stride=g.moving?sin(t*12):0
 const sway=g.moving?cos(t*6)*2:0
 const {spacing,centre,start,endX,yaw}=roomLayout(g,w,h)
 const distance=start+(142-start)*progress
 const height=115+stride*1.6
 const horizon=h*.31-41*f/distance+progress*h*.08
 r.lens(w/2,horizon,f,yaw,g.angle?.pitch)
 const cameraX=endX*progress+sway+(g.strafe||0)
 const view=x=>r.view(x-cameraX,height,-distance)
 view(0)
 const span=2600
 r.box(0x75394a,0,-500,-135,span,1000,16)
 for(let x=-760;x<=760;x+=42)r.box(0x864155,x,-500,-126,6,1000,2)
 r.box(0x49263b,0,-14,-122,span,28,12)
 r.box(0x693646,0,5,200,span,10,680)
 for(let z=-103;z<distance+48;z+=48)r.box(0xab6043,0,3,z,span,8,46)
 r.box(0xa33448,0,-2,272,780,2,400)
 for(const x of [-360,360])r.box(gold,x,-3,272,6,2,400)
 for(let i=0;i<g.children.length;i++){
  view((i-centre)*spacing)
  r.box(ink,-15,-144,-116,112,108,12)
  r.box(0x244f86,-15,-144,-109,100,96,4)
  if(i===Math.floor(centre))r.ball(white,6,-168,-105,11,11,2)
  r.box(ink,-15,-144,-102,5,103,6)
  r.box(ink,-15,-144,-102,108,5,6)
  r.box(0xdf9163,-15,-90,-100,124,8,28)
 }
 view(0)
 for(const side of [-1,1])pine(r,side*(centre*spacing+129),-1,-68)
 const handY=(h*.594-horizon)*70/f+stride
 const drop=g.delivered?Math.min(1,Math.max(0,1-(g.delivered-t*1000)/340)):0
 const labels=[]
 for(let i=0;i<g.children.length;i++){
  const x=(i-centre)*spacing,active=i===g.child,awake=active&&g.awake
  view(x)
  r.ball(0x713540,0,-1,0,103,2,63)
  for(const a of [-1,1])for(const b of [-1,1])r.box(0x452039,a*76,-17,b*39,10,34,10)
  r.box(0x512339,0,-24,0,174,18,94)
  r.box(0x512339,82,-46,0,12,77,95)
  r.box(active?gold:white,0,-29,0,176,5,96)
  r.box(white,0,-40,0,160,16,88)
  r.ball(white,48,-49,0,31,11,40)
  const head=awake?-87:-73
  if(awake)r.ball(0xf9b655,36,-60,0,19,22,21)
  r.view(x-cameraX+39,height+head,7-distance,.2,awake?-.17:-.32)
  childFace(r,i,awake)
  view(x)
  r.box([green,0x7862ba,0xbc4863][i],-30,-47,0,104,33,94)
  r.box(white,17,-48,0,12,35,96)
  if(i<g.child||active&&g.returning)gift(r,-32,-76,20,g.children[i].box,.8)
  if(active&&g.delivered){
   const p=drop*drop*(3-2*drop)
   gift(r,-32*p,(handY-height)*(1-p)-76*p-9*sin(p*PI),(distance-70)*(1-p)+20*p,g.children[i].box,.54+.26*p)
  }
  labels.push({...r.marker(x-cameraX,height-74,20-distance),active,awake})
 }
 const holding=!g.delivered&&!g.returning
 const release=g.returning?1:drop
 const y=handY+h*.126*release*70/f
 r.lens(w/2,horizon,f)
 r.view(0,0,0)
 if(holding)gift(r,0,y,-70,g.children[g.child].box,.54)
 hands(r,15+14*release,y+3,-68,true,g.skin)
 return labels
}

export function renderScene(r,g,t,w,h,d,angle,frame){
 r.clear()
 r.density=d
 const f=Math.min(w*.92,h*.81)
 // Work in CSS pixels for the HUD and supersample the projection only.
 if(g.mode==='room')return bedroom(r,g,t,w,h,f)
 if(g.mode==='miss')return runaway(r,t,w,h,f,g.skin)
 return flightDeck(r,g,t,w,h,f,g.mode==='fly'?g.angle:angle,frame)
}
let layer,context,buffer,renderer
export function paintScene(c,g,t,w,h,angle){
 const d=Math.min(1.6,Math.sqrt(1152000/(w*h)))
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
 const hud=renderScene(renderer,g,t,w,h,d,angle,frame)
 context.putImageData(buffer,0,0)
 c.drawImage(layer,0,0,width/d,height/d)
 return hud
}
