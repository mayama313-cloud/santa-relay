import {goals} from './rules.js'

export const slots={
 coat:['redCoat','goldCoat'],
 beard:['whiteBeard','none'],
 fur:['brownDeer','goldDeer'],
 antlers:['regular','none','large']
}
export const rewards=['goldCoat','large','goldDeer']
export const required=option=>goals[rewards.indexOf(option)]??0
export function outfit(preferences,total){
 const equipped={}
 for(const [slot,options] of Object.entries(slots)){
  const option=preferences?.[slot]
  equipped[slot]=options.includes(option)&&required(option)<=total?option:options[0]
 }
 return equipped
}

export function showChoices(choices,skin,total,d,lockLabel,select){
 if(!choices.childElementCount){
  for(const [slot,options] of Object.entries(slots)){
   const group=document.createElement('fieldset')
   const legend=document.createElement('legend')
   legend.textContent=d[slot]
   group.append(legend)
   for(const name of options){
    const button=document.createElement('button')
    button.dataset.slot=slot
    button.dataset.skin=name
    button.onclick=()=>select(slot,name)
    group.append(button)
   }
   choices.append(group)
  }
 }
 for(const button of choices.querySelectorAll('button')){
  const {skin:name,slot}=button.dataset
  button.textContent=d[name]
  button.setAttribute('aria-pressed',String(skin[slot]===name))
  button.disabled=required(name)>total
  if(button.disabled){
   const label=document.createElement('span')
   label.textContent='🔒 '+lockLabel(required(name))
   button.append(label)
  }
 }
}
