export const duration=45
export const goals=[1000,10000,100000,1000000,10000000]
export const thresholds=[0,1,3,5,7]
export const rank=n=>thresholds.findLastIndex(a=>a<=n)
export const pick=n=>Math.floor(Math.random()*n)
export const house=()=>Math.random()<.05?5:pick(5)
export const stage=n=>goals.filter(a=>n>=a).length
export function failure(lines,previous){
 const choices=lines.filter(s=>s!==previous)
 return choices[pick(choices.length)]
}
export function flight(g){
 g.house=house()
 g.target=.25+Math.random()*.285
 g.band=g.house===4?.049:.062
 g.progress=g.locked=g.delivered=0
 g.alt=.4
 g.mode='fly'
 g.speed=g.item===0?2.8:3.8
 g.child=0
 beginTrip(g)
}
export function beginTrip(g){
 g.walk=0
 g.strafe=0
 g.returning=g.awake=g.moving=false
 g.noise=0
 g.elapsed=0
 g.wakeAt=.6+Math.random()*.68
}
export function fly(g,dt){
 g.progress=Math.min(1,g.progress+dt/g.speed)
 if(!g.locked)g.alt=.4+.193*Math.sin(g.progress*Math.PI*3.5+(g.weather===3?.23*Math.sin(g.progress*16):0))
}
// Positive camera yaw looks left. Forward is decreasing world Z.
export function viewMovement(yaw,forward,side){
 const c=Math.cos(yaw),s=Math.sin(yaw),length=Math.max(1,Math.hypot(forward,side))
 return {right:(side*c-forward*s)/length,forward:(forward*c+side*s)/length}
}
export function roomLayout(g,w,h){
 const spacing=207,centre=((g.children?.length||1)-1)/2
 const focus=((g.child||0)-centre)*spacing
 const start=centre===0?380:Math.max(410,300*centre*Math.min(w*.92,h*.81)/w+300)
 const depth=start-142
 const yaw=-Math.atan2(focus,start)
 return {spacing,centre,focus,start,depth,yaw:yaw+(g.angle?.yaw||0),endX:focus*depth/start,length:depth/Math.cos(yaw)}
}
export function walk(g,dt,held,forward=0,side=0,layout=roomLayout(g,1,1)){
 g.elapsed+=dt
 g.awake=g.elapsed>=g.wakeAt&&(g.elapsed-g.wakeAt)%2.3<.91
 const step=dt/(g.item===2?1.95:2.55)
 const before=g.walk,x=g.strafe
 if(forward||side){
  const motion=viewMovement(layout.yaw,forward,side)
  const sign=g.returning?-1:1
  const travel=step*layout.length
  g.walk=Math.max(0,Math.min(1,before+sign*motion.forward*travel/layout.depth))
  // Offset from the automatic route, so its lateral motion doesn't steer WASD.
  const drift=sign*(g.walk-before)*layout.endX
  g.strafe=Math.max(-160,Math.min(160,x+motion.right*travel-drift))
 }else if(held){
  g.walk=Math.min(1,before+step)
  g.strafe=Math.sign(x)*Math.max(0,Math.abs(x)-step*layout.length)
 }
 g.moving=g.walk!==before||g.strafe!==x
 if(g.moving){
 if(g.awake)g.noise+=dt/(g.item===1?1.25:.63)
 }
}
