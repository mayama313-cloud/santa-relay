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
export function walk(g,dt,held,forward=0,side=0){
 g.elapsed+=dt
 g.awake=g.elapsed>=g.wakeAt&&(g.elapsed-g.wakeAt)%2.3<.91
 const along=forward?(g.returning?-forward:forward):Number(held)
 const step=dt/(g.item===2?1.95:2.55)/Math.max(1,Math.hypot(along,side))
 const before=g.walk,x=g.strafe
 g.walk=Math.max(0,Math.min(1,g.walk+step*along))
 const limit=Math.min(64,(1-g.walk)*240)
 g.strafe=Math.max(-limit,Math.min(limit,x+step*side*240))
 g.moving=g.walk!==before||g.strafe!==x
 if(g.moving){
 if(g.awake)g.noise+=dt/(g.item===1?1.25:.63)
 }
}
