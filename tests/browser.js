import {chromium} from 'playwright-core'
import {serve} from '../local.js'
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'

const dir='evidence/'+new Date().toISOString().replaceAll(':','-')
mkdirSync(dir,{recursive:true})
const report=[]
function record(data){
 report.push(data)
 writeFileSync(dir+'/report.json',JSON.stringify(report,null,2))
 console.log(data)
}

async function check(browser,mobile){
 const device=mobile?'mobile':'desktop'
 const viewport=mobile?{width:390,height:844}:{width:1440,height:900}
 const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile})
 const page=await context.newPage()
 const server=serve(':memory:').listen(0,'127.0.0.1')
 await new Promise(resolve=>server.once('listening',resolve))
 const url='http://127.0.0.1:'+server.address().port+'/'
 const strings=JSON.parse(readFileSync('public/'+(mobile?'en':'ja')+'.json'))
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const click=id=>mobile?page.tap('#'+id):page.click('#'+id)
 const hint=async key=>{
  await page.waitForFunction(s=>!document.querySelector('#result').hidden||
   document.querySelector('#hint').textContent===s,strings[key],{timeout:8000})
  if(await page.isVisible('#result'))throw Error('Mission ended while waiting for '+key)
 }
 async function shot(name){
  await page.screenshot({path:dir+'/'+device+'-'+name+'.png'})
  const clipped=await page.evaluate(()=>{
   const nodes=document.querySelectorAll('button, main section, aside, #creator, #creator a, #world, #hint, #log, #scene, #stats, #cue, h1')
   const bad=[]
   for(const el of nodes){
    const b=el.getBoundingClientRect()
    if(!b.width||!b.height)continue
    if(b.left< -1||b.top< -1||b.bottom>innerHeight+1||b.right>innerWidth+1||
       el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)bad.push(el.id||el.tagName)
   }
   for(const id of ['cue','result','launch']){
    const b=document.getElementById(id).getBoundingClientRect()
    if(b.height&&b.bottom>document.querySelector('aside').getBoundingClientRect().top+1)bad.push(id+' overlaps counter')
   }
   return bad
  })
  if(clipped.length)errors.push(name+' '+clipped.join(', '))
  record({device,name,clipped})
 }
 async function checkProfile(id,expected){
  const anchor=page.locator('#'+id)
  assert.equal(await anchor.getAttribute('href'),expected)
  assert.equal(await anchor.getAttribute('target'),'_blank')
  const [tab]=await Promise.all([context.waitForEvent('page',{timeout:12000}),click(id)])
  try{
   await tab.waitForLoadState('domcontentloaded',{timeout:15000}).catch(()=>{})
   await tab.waitForTimeout(1200)
   const destination=tab.url()
   const http=await tab.evaluate(()=>performance.getEntriesByType('navigation')[0]?.responseStatus)
   record({device,id,expected,destination,http})
   await tab.screenshot({path:dir+'/'+device+'-'+id+'.png'})
   const actual=new URL(destination)
   if(actual.origin!==new URL(expected).origin||http>=400||
      (id==='profile'&&actual.pathname!==new URL(expected).pathname))errors.push(id+' navigation failed')
  }finally{await tab.close()}
 }
 async function chooseGift(){
  await page.waitForSelector('#letter:visible')
  const wish=await page.innerText('#wish')
  assert.ok(await page.isVisible('#note'))
  assert.equal(await page.isVisible('#gifts'),false)
  await click('openGifts')
  assert.equal(await page.isVisible('#note'),false)
  const choices=await page.locator('#gifts button').allTextContents()
  assert.equal(new Set(choices).size,3)
  const index=choices.findIndex(name=>wish.includes(name))
  assert.ok(index>=0)
  await click('gift'+(index+1))
 }
 async function lock(){
  await chooseGift()
  await hint('flight3D')
  // The initial frame is green for less than 100 ms. Wait for a full pass.
  await page.waitForTimeout(400)
  await page.waitForFunction(()=>{
   const canvas=document.querySelector('canvas')
   const pixels=canvas.getContext('2d').getImageData(Math.floor(canvas.width*.5),Math.floor(canvas.height*.4),1,1).data
   for(let i=0;i<pixels.length;i+=4)
    if(pixels[i]===99&&pixels[i+1]===255&&pixels[i+2]===200)return true
   return false
  },null,{timeout:3700})
  if(mobile)await page.touchscreen.tap(175,360)
  else await page.keyboard.press('Space')
  await hint('locked')
 }
 try{
  // Stable weather, roof and wake cycle. Time and network stay real.
  await page.addInitScript(()=>{Math.random=()=>.5})
  const preview=process.argv.includes('--preview')
  const posts=[]
  page.on('request',r=>{if(r.method()==='POST')posts.push(r.url())})
  await page.goto(preview?url+'?preview='+(mobile?'seikin':'hikakin'):url)
  await page.waitForSelector('#world b')
  assert.equal(await page.getAttribute('#view3','aria-pressed'),'true')
  await shot('title')
  await click('view2')
  assert.equal(await page.getAttribute('#view2','aria-pressed'),'true')
  await shot('title-2d')
  await click('view3')
  await click('title')
  await page.waitForFunction(()=>document.querySelector('#bgm').currentTime>0)
  assert.ok(await page.isVisible('#title'))
  assert.equal(await page.innerText('#creatorName'),'ゆっくりAI解体新書')
  assert.ok((await page.innerText('#creator')).includes('応援よろしくお願いします！'))
  if(!preview)for(const [id,href] of [['youtube','https://www.youtube.com/channel/UC8GfIOO8Q5i6ycVKgDmpBkA'],['profile','https://x.com/yukkuriAIkaitai']]){
   try{await checkProfile(id,href)}catch(e){errors.push(id+' '+e.message)}
  }
  await click('sound')
  assert.match(await page.innerText('#sound'),/×/)
  assert.ok(await page.locator('#bgm').evaluate(el=>el.paused))
  await click('sound')
  await page.waitForFunction(()=>!document.querySelector('#bgm').paused)
  await click('lang')
  await page.waitForFunction(()=>document.documentElement.lang==='en')
  await shot('english')
  if(!mobile){
   await click('lang')
   await page.waitForFunction(()=>document.documentElement.lang==='ja')
  }
  await click('start')
  await page.waitForSelector('#packing:visible')
  await shot('packing')
  await page.waitForSelector('#letter:visible')
  await page.waitForFunction(()=>document.querySelector('#bgm').currentTime>0)
  assert.ok(await page.locator('#bgm').evaluate(el=>el.loop&&!el.paused))
  await click('sound')
  assert.ok(await page.locator('#bgm').evaluate(el=>el.paused))
  await click('sound')
  await page.waitForFunction(()=>!document.querySelector('#bgm').paused)
  await shot('letter')
  if(preview){
   assert.ok((await page.innerText('#signature')).includes(mobile?'SEIKIN':'ヒカキン'))
   await click('lang')
   await page.waitForFunction(s=>document.querySelector('#signature').textContent.includes(s),mobile?'セイキン':'HIKAKIN')
   await click('lang')
   await page.waitForFunction(s=>document.documentElement.lang===s,mobile?'en':'ja')
  }
  const wish=await page.innerText('#wish')
  await click('openGifts')
  await shot('gifts')
  assert.equal(await page.isVisible('#wish'),false)
  const boxes=await page.locator('#gifts button svg').evaluateAll(elements=>elements.map(el=>{
   const box=el.getBoundingClientRect()
   return {x:box.x,y:box.y,above:el.previousElementSibling.getBoundingClientRect().bottom<=box.top}
  }))
  assert.equal(boxes.length,3)
  assert.ok(boxes.every((box,i)=>box.above&&Math.abs(box.y-boxes[0].y)<1&&(!i||box.x>boxes[i-1].x)),JSON.stringify(boxes))
  const choices=await page.locator('#gifts button').allTextContents()
  await click('gift'+(choices.findIndex(name=>!wish.includes(name))+1))
  assert.ok((await page.innerText('#log')).includes(strings.reasons[4]))
  await page.keyboard.press('Space')
  assert.ok(await page.isVisible('#result'))
  assert.equal(await page.isVisible('#again'),false)
  assert.equal(await page.isVisible('#share'),false)
  await page.waitForSelector('#again:visible')
  assert.ok(await page.isVisible('#share'))
  await shot('wrong-gift')
  await click('again')
  await click('skip')
  await chooseGift()
  await hint('flight3D')
  assert.equal(await page.isVisible('#creator'),false)
  await shot('flight')
  await page.waitForSelector('#result:visible',{timeout:8500})
  assert.equal(await page.innerText('#banner'),strings.fail)
  await page.waitForSelector('#again:visible')
  await shot('failure')
  assert.ok(await page.isVisible('#creator'))
  if(process.argv.includes('--links-only')){
   assert.deepEqual(errors,[])
   return
  }
  for(let attempt=1;attempt<=3;attempt++){
   await click('again')
   try{
    await lock()
    break
   }catch(e){
    if(attempt===3||!await page.isVisible('#result'))throw e
    record({device,attempt,miss:await page.innerText('#log')})
    await shot('miss-'+attempt)
   }
  }
  await shot('descent')
  await hint('walk')
  await shot('room')
  const cdp=mobile?await context.newCDPSession(page):null
  const hold=down=>mobile?cdp.send('Input.dispatchTouchEvent',{
   type:down?'touchStart':'touchEnd',touchPoints:down?[{x:180,y:380}]:[]
  }):down?page.keyboard.down('Space'):page.keyboard.up('Space')
  await hint('stop')
  await shot('awake')
  await hint('walk')
  await hold(true)
  await hint('stop')
  await hold(false)
  await hint('walk')
  await hold(true)
  await page.waitForFunction(()=>document.querySelector('#score').textContent.startsWith('1'),null,{timeout:3500})
  await hold(false)
  await shot('delivery')
  await hint('return3D')
  await shot('return')
  while(await page.isVisible('#hint')){
   const moving=(await page.innerText('#hint'))===strings.return3D
   if(moving)await hold(true)
   await page.waitForFunction(({moving,walk})=>document.querySelector('#play').hidden||
    (document.querySelector('#hint').textContent===walk)!==moving,{moving,walk:strings.return3D},{timeout:3500})
   if(moving)await hold(false)
  }
  if(preview){
   await page.waitForSelector('#letter:visible')
   assert.deepEqual(posts,[])
   assert.equal(await page.innerText('#world b'),'0')
   assert.deepEqual(errors,[])
   return
  }
  await lock()
  await hint('walk')
  await page.waitForFunction(()=>document.querySelector('#world b').textContent==='1')
  // Remain still in the second room until the 45-second mission ends.
  await page.waitForSelector('#result:visible',{timeout:48000})
  assert.equal(await page.innerText('#banner'),strings.success)
  await page.waitForTimeout(700)
  await page.waitForSelector('#again:visible')
  await shot('success')
  if(mobile){
   assert.equal(await page.innerText('#total'),'1 child')
   assert.match(await page.innerText('#world'),/1 child!/)
  }
  await click('copy')
  await page.waitForFunction(s=>document.getElementById('copy').textContent===s||!document.getElementById('draft').hidden,strings.copied)
  await shot('copy')
  const navigation=context.waitForEvent('request',{predicate:r=>r.isNavigationRequest()&&r.url().startsWith('https://'),timeout:8000})
  await click('share')
  const request=await navigation
  const link=new URL(request.url())
  record({device,share:link.href})
  assert.equal(link.origin+link.pathname,'https://x.com/intent/tweet')
  assert.equal(link.searchParams.has('url'),false)
  assert.ok(link.searchParams.get('text').includes(strings.ranks[1]))
  const popup=request.frame().page()
  await popup.waitForLoadState('domcontentloaded',{timeout:15000}).catch(()=>{})
  await popup.waitForTimeout(1500)
  let finalRequest=request
  while(finalRequest.redirectedTo())finalRequest=finalRequest.redirectedTo()
  const response=await finalRequest.response()
  record({device,destination:popup.url(),http:response?.status()})
  await popup.screenshot({path:dir+'/'+device+'-share.png'})
  if(!response||response.status()>=400||!/^https:\/\/([\w-]+\.)*(x|twitter)\.com\//.test(popup.url()))errors.push('X navigation failed')
  await popup.close()
  await click('home')
  await page.waitForSelector('#title:visible')
  await page.reload()
  await page.waitForFunction(()=>document.querySelector('#world b')?.textContent==='1')
  await shot('reload')
  assert.deepEqual(errors,[])
 }catch(e){
  await page.screenshot({path:dir+'/'+device+'-error.png'}).catch(()=>{})
  record({device,error:e.message,stack:e.stack,errors})
  process.exitCode=1
 }finally{
  await context.close()
  server.close()
 }
}
let browser
try{
 browser=await chromium.launch(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:'chrome'})
 record({browser:browser.version()})
 for(const mobile of [false,true])await check(browser,mobile)
}catch(e){
 record({launchError:e.message.split('\n')[0]})
 process.exitCode=1
}finally{await browser?.close()}
