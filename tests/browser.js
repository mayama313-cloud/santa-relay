import {chromium} from 'playwright-core'
import {serve} from '../local.js'
import assert from 'node:assert/strict'

const server=serve(':memory:').listen(0,'127.0.0.1')
await new Promise(r=>server.once('listening',r))
let browser
try{
 browser=await chromium.launch(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:'chrome'})
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>Math.random=()=>.5)
 await page.goto('http://127.0.0.1:'+server.address().port)
 await page.waitForSelector('#world b')
 await page.screenshot({path:'desktop.png'})
 await page.setViewportSize({width:390,height:844})
 await page.screenshot({path:'mobile.png'})
 await page.click('#lang')
 await page.waitForFunction(()=>document.documentElement.lang==='en')
 await page.click('#start')
 await page.keyboard.press('Space')
 await page.waitForFunction(()=>document.getElementById('hint').textContent.startsWith('Hold'))
 await page.screenshot({path:'room.png'})
 await page.waitForFunction(()=>document.getElementById('hint').textContent.startsWith('Awake'))
 await page.waitForFunction(()=>document.getElementById('hint').textContent.startsWith('Hold'))
 await page.keyboard.down('Space')
 await page.waitForFunction(()=>document.getElementById('hint').textContent.startsWith('Awake'))
 await page.keyboard.up('Space')
 await page.waitForFunction(()=>document.getElementById('hint').textContent.startsWith('Hold'))
 await page.keyboard.down('Space')
 await page.waitForFunction(()=>document.querySelector('#world b').textContent==='1')
 await page.keyboard.up('Space')
 await page.waitForSelector('#result:visible')
 await page.screenshot({path:'result.png'})
 await page.reload()
 await page.waitForFunction(()=>document.querySelector('#world b')?.textContent==='1')
 assert.deepEqual(errors,[])
}finally{
 await browser?.close()
 server.close()
}
