// 自分が累計でプレゼントを届けた人数と、そのレベル
export const levels=[0,5,15,30,60,100,200]
const names={
 ja:['見習いサンタ','かけだしサンタ','一人前サンタ','腕利きサンタ','熟練サンタ','名人サンタ','伝説のサンタ'],
 en:['Trainee Santa','Rookie Santa','Santa','Skilled Santa','Expert Santa','Master Santa','Legendary Santa']
}
const colors=['#b9c4d8','#7fe0a8','#70cfff','#c79bff','#ff8fa3','#ffc348','#fff1a8']
export const levelOf=n=>levels.filter(a=>n>=a).length
let memory=0
export function total(){
 try{memory=Math.max(0,Math.floor(Number(localStorage.santaTotal))||0)}catch{}
 return memory
}
export function addDelivery(){
 memory=total()+1
 try{localStorage.santaTotal=memory}catch{}
 return memory
}
export function showLevel(lang,leveledUp){
 const n=total(),lv=levelOf(n),from=levels[lv-1],next=levels[lv],color=colors[lv-1]
 const ja=lang==='ja'
 const head=(leveledUp?(ja?'レベルアップ！ ':'Level up! '):'')+'Lv.'+lv+' '+names[ja?'ja':'en'][lv-1]
 const count=ja?`累計 ${n.toLocaleString('en-US')}人にお届け`:`Delivered to ${n.toLocaleString('en-US')} in total`
 const left=!next?(ja?'最高レベル':'Max level'):ja?`次のレベルまであと${next-n}人`:`${next-n} more to next level`
 for(const id of ['title','result']){
  const parent=document.getElementById(id)
  let box=parent.querySelector('.myLevel')
  if(!box){
   box=document.createElement('div')
   box.className='myLevel'
   const anchor=id==='result'?document.getElementById('resultControls'):null
   parent.insertBefore(box,anchor?.parentNode===parent?anchor:null)
  }
  box.style.cssText=`width:min(280px,80vw);margin:8px auto;padding:8px 12px;text-align:center;color:#fff4db;background:#18203bd9;border:${lv>=4?3:1}px ${lv>=6?'double':'solid'} ${color};border-radius:12px;box-shadow:0 0 ${(lv-1)*4}px ${color};font-size:13px;line-height:1.5`
  box.innerHTML=`<b style="color:${color};font-size:16px">${'★'.repeat(Math.ceil(lv/2))} ${head}</b><div>${count}</div><div style="height:5px;background:#ffffff30;border-radius:3px;margin:4px 0"><div style="height:100%;border-radius:3px;background:${color};width:${next?(n-from)/(next-from)*100:100}%"></div></div><div>${left}</div>`
 }
}
