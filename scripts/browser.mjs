import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
try{
 const p=await browser.newPage({reducedMotion:'reduce'})
 const failures=new Set()
 p.on('pageerror',e=>failures.add(e.message))
 p.setDefaultTimeout(4000)
 const url=pathToFileURL('index.html').href
 const routes=['home','media','type','colour','space','icons','motion','controls','panels','layout','files','agents']
 async function inspect(page,key){
   const result=await page.evaluate(async()=>{
     await document.fonts.ready
     await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
     const issues=auditInterface()
     if(document.documentElement.scrollWidth>innerWidth+1)issues.push('page overflow')
     return issues
   })
   for(const item of result) failures.add(key+' '+item)
 }
 for(const width of [390,768,1440]){
   await p.setViewportSize({width,height:900})
   await p.goto(url)
   for(const theme of ['light','dark']){
     if(theme==='dark')await p.getByRole('button',{name:'Use dark theme'}).click()
     for(const k of routes){
       await p.goto(url+'#'+k)
       await p.waitForFunction(k=>current===k,k)
       await inspect(p,k)
       if(k==='media'){
         const shot=async name=>{if(process.env.SNAP&&theme==='light')await p.screenshot({path:process.env.SNAP+name+width+'.png'})}
         const find=sel=>p.locator(sel)
         const small=await find('.os-menu-toggle').isVisible()
         if(small){
           await find('.os-menu-toggle').press('Enter')
           assert(await find('.os-nav-strip summary').first().evaluate(el=>el===document.activeElement))
         }
         const item=find('.os-nav-strip summary').first()
         if(small)await item.click()
         else await item.hover()
         await find('.os-pop a').first().waitFor()
         if(!small)assert((await find('.os-pop').first().boundingBox()).width>=500)
         await inspect(p,'nav preview')
         await shot('pop')
         await p.keyboard.press('Escape')
         await p.mouse.move(0,0)
         await find('.os-trigger').click()
         await p.waitForFunction(()=>document.querySelector('os-listen').audio.currentTime>0.1)
         await inspect(p,'playing')
         await shot('playing')
         await find('.os-transport').click()
         await p.waitForSelector('os-listen[active]:not([playing])')
         await find('.os-player input').fill('12')
         await find('.os-duration').click()
         await find('.os-rate').click()
         await find('.os-read').click()
         await find('blockquote').waitFor()
         await inspect(p,'paused')
         await find('.os-read').click()
         await find('.os-arrows button').last().click()
         assert.equal(await find('os-slideshow>svg:visible').count(),1)
         assert.equal(await find('.os-slide-count').innerText(),'2 / 6')
         await p.keyboard.press('ArrowLeft')
         assert.equal(await find('.os-slide-count').innerText(),'1 / 6')
         await find('.os-arrows button').first().click()
         assert.equal(await find('.os-slide-count').innerText(),'6 / 6')
         await find('.os-pages button').nth(2).click()
         assert.equal(await find('.os-slide-count').innerText(),'3 / 6')
         await find('[data-state="3"]').click()
         await p.waitForSelector('os-listen[docked]')
         const box=await find('.os-player').boundingBox()
         assert(Math.abs(box.y+box.height-880)<2&&box.x>=0&&box.x+box.width<=width,'Dock location '+JSON.stringify(box))
         await inspect(p,'docked')
         await shot('dock')
         await find('.os-transport').click()
         await p.waitForFunction(()=>document.querySelector('os-listen').audio.currentTime>12.1)
         await p.evaluate(()=>scrollTo(0,0))
         await p.waitForSelector('os-listen[playing]:not([docked])')
         await find('#resetMedia').click()
         await find('.os-trigger').waitFor()
         await p.evaluate(()=>scrollTo(0,0))
       }
       if(k==='agents'){
         await p.locator('#checkType').click()
         await p.locator('#report:not(:empty)').waitFor()
         const editor=p.frameLocator('#orbit')
         await editor.locator('ellipse').first().waitFor({state:'attached'})
       }
       if(process.env.SNAP&&['media','home'].includes(k)&&theme==='light'){
         await p.evaluate(()=>scrollTo(0,0))
         await p.screenshot({path:process.env.SNAP+k+width+'.png'})
       }
     }
     await p.keyboard.press('Control+k')
     await inspect(p,'search')
     await p.keyboard.press('Escape')
     if(width<1024){
       await p.getByRole('button',{name:'Open menu'}).click()
       await inspect(p,'menu')
       await p.keyboard.press('Escape')
     }
   }
   for(const file of ['example.html','tool.html']){
     await p.goto(pathToFileURL(file).href)
     await p.addScriptTag({path:'audit.js'})
     await inspect(p,file)
     await p.getByRole('button',{name:'Dark'}).click()
     await inspect(p,file)
     if(file==='tool.html'){
       await p.locator('#rings').fill('12')
       assert.equal(await p.locator('ellipse').count(),12)
       await p.getByRole('button',{name:'Reset'}).click()
       await p.waitForFunction(()=>document.querySelectorAll('ellipse').length===48)
       const [file]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Export SVG'}).click()])
       assert.equal(file.suggestedFilename(),'Orbit.svg')
       assert.equal(await file.failure(),null)
     }
   }
 }
 const detected=await p.evaluate(()=>{
  const el=document.querySelector('h1')
  return ['font-size:17px','font-weight:700','font-family:Georgia','letter-spacing:1px','line-height:2','font-style:italic','text-transform:uppercase'].map(css=>{
    el.style.cssText=css
    return auditInterface().some(message=>message.startsWith('H1 '))
  })
 })
 assert(detected.every(Boolean),'A deliberate typography regression escaped detection')
 if(failures.size)throw Error([...failures].join('\n'))
 console.log('12 guide views and both examples passed in two themes at 390, 768 and 1440 px. All seven deliberate regressions were detected.')
}finally{await browser.close()}
