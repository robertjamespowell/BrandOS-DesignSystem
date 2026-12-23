import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
try{
 const p=await browser.newPage({reducedMotion:'reduce'})
 const failures=new Set()
 p.on('pageerror',e=>failures.add(e.message))
 p.setDefaultTimeout(4000)
 const url=pathToFileURL('index.html').href
 const routes=['home','type','colour','space','icons','motion','controls','panels','layout','files','agents']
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
 async function assertFocus(selector){
   await p.waitForSelector(selector+':focus-visible')
   const ring=await p.locator(selector).evaluate(el=>{
     const s=getComputedStyle(el),box=el.getBoundingClientRect()
     return s.outlineStyle==='solid'&&parseFloat(s.outlineWidth)>=2&&
       s.outlineColor!=='transparent'&&box.right>0&&box.left<innerWidth&&box.top<innerHeight&&box.bottom>0
   })
   assert(ring,'Missing visible keyboard focus on '+selector)
 }
 for(const width of [390,768,1440]){
   await p.setViewportSize({width,height:900})
   await p.goto(url)
   // Programmatic focus after pointer input can reveal the link without :focus-visible.
   await p.mouse.click(3,3)
   await p.locator('.skip').focus()
   assert.deepEqual(await p.locator('.skip').evaluate(el=>{
     const style=getComputedStyle(el)
     return [el.getBoundingClientRect().left,style.outlineStyle,style.outlineWidth]
   }),[8,'solid','2px'])
   await p.reload()
   await p.keyboard.press('Tab')
   await assertFocus('.skip')
   await p.keyboard.press('Enter')
   await assertFocus('main')
   const tile=p.locator('.tile').first()
   await tile.hover()
   const arrow=tile.locator('.legend svg')
   assert.equal(await arrow.evaluate(el=>getComputedStyle(el).transform),'none')
   await p.emulateMedia({reducedMotion:'no-preference'})
   await p.waitForFunction(()=>getComputedStyle(document.querySelector('.legend svg')).transform!=='none')
   await p.emulateMedia({reducedMotion:'reduce'})
   await p.mouse.move(0,0)
   await tile.press('Enter')
   await p.waitForURL(url+'#type')
   await p.locator('#type-scale').waitFor()
   await assertFocus('main')
   await p.keyboard.press('Control+k')
   const search=p.getByRole('searchbox',{name:'Search the guide',exact:true})
   const status=await p.locator('#results [role=status]').elementHandle()
   assert.equal(await status.innerText(),'Suggested')
   await search.fill('no-such-page')
   assert.equal(await status.innerText(),'No matches. Try “buttons” or “colour”.')
   assert.equal(await p.locator('#results a').count(),0)
   await search.press('Enter')
   await assertFocus('#query')
   for(const [term,route] of [['buttons','controls'],['button','controls'],['colour','colour']]){
     await search.fill(term)
     assert.match(await status.innerText(),/matching page/)
     assert(await p.locator('#results a[href="#'+route+'"]').count())
   }
   await search.fill('')
   assert.equal(await status.innerText(),'Suggested')
   assert.equal(await p.locator('#results a').count(),5)
   await search.fill('typography')
   await assertFocus('#query')
   await p.keyboard.press('Escape')
   if(width===1440){
     await p.locator('nav a[href="#type/type-scale"]').press('Enter')
     await assertFocus('#type-scale h2')
   }
   for(const theme of ['light','dark']){
     if(theme==='dark')await p.getByRole('button',{name:'Use dark theme'}).click()
     for(const k of routes){
       await p.goto(url+'#'+k)
       await p.waitForFunction(k=>current===k,k)
       await inspect(p,k)
       if(k==='home'){
         assert.equal(await p.locator('#page :is(os-listen,os-slideshow,os-top-nav,.media-tile)').count(),0)
         assert.equal(await p.locator('a[href="#dials"],a[href="#media"]').count(),0)
       }
       if(k==='layout'){
         for(const [label,w] of Object.entries({S:390,M:820,L:1440,XL:1920})){
           const size=p.locator('#preview .os-segment button[value="'+label+'"]')
           await size.click()
           assert.equal(await size.getAttribute('aria-checked'),'true')
           assert.equal(await p.locator('#width').inputValue(),String(w))
           await inspect(p,'Window '+label)
         }
         await p.getByRole('radio',{name:'XL',exact:true}).press('ArrowRight')
         assert.equal(await p.locator('#width').inputValue(),'390')
         await p.locator('#width').fill('1024')
         await p.locator('#width').press('ArrowLeft')
         assert.equal(await p.locator('.os-segment button[aria-checked=true]').innerText(),'M')
         assert.match(await p.locator('#measure').innerText(),/1023 px/)
         await inspect(p,'Window keyboard')
       }
       if(k==='controls'){
         assert.equal(await p.locator('.media-samples :is([data-artwork],img)').count(),0)
         const increase=p.getByRole('switch',{name:'Increase contrast'})
         await increase.click()
         await inspect(p,'higher contrast')
         await increase.click()
         await p.locator('#sampleWidth').press('ArrowRight')
         assert.equal(await p.locator('#fill output').innerText(),'39%')
         await inspect(p,'Fill keyboard')
         await p.goto(url+'#controls/media')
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
         if(!small)assert((await find('.os-pop').first().boundingBox()).width>=260)
         await inspect(p,'nav preview')
         await shot('pop')
         await p.keyboard.press('Escape')
         await p.mouse.move(0,0)
         await find('.os-trigger').click()
         await p.waitForFunction(()=>document.querySelector('os-listen').audio.currentTime>0.1)
         const wave=find('os-listen .os-rate path').first()
         assert.equal(await wave.evaluate(el=>getComputedStyle(el).animationName),'none')
         await p.emulateMedia({reducedMotion:'no-preference'})
         assert.equal(await wave.evaluate(el=>getComputedStyle(el).animationName),'os-audio')
         await p.emulateMedia({reducedMotion:'reduce'})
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
         assert.equal(await find('os-slideshow>span[aria-hidden=true]:not([hidden])').count(),1)
         assert.equal(await find('.os-slide-count').innerText(),'2 / 6')
         await p.keyboard.press('ArrowLeft')
         assert.equal(await find('.os-slide-count').innerText(),'1 / 6')
         await find('.os-arrows button').first().click()
         assert.equal(await find('.os-slide-count').innerText(),'6 / 6')
         await find('.os-pages button').nth(2).click()
         assert.equal(await find('.os-slide-count').innerText(),'3 / 6')
         await p.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight))
         await p.waitForSelector('os-listen[docked]')
         const box=await find('.os-player').boundingBox()
         assert(Math.abs(box.y+box.height-880)<2&&box.x>=0&&box.x+box.width<=width,'Dock location '+JSON.stringify(box))
         await inspect(p,'docked')
         await shot('dock')
         const media=await p.context().newCDPSession(p)
         const surfaces=['.os-nav-strip','.os-menu-toggle','os-top-nav>a:last-of-type','.os-pop','os-listen[docked] .os-player','.os-arrows button']
         for(const value of ['no-preference','reduce','no-preference']){
           await media.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-transparency',value}]})
           assert(await p.evaluate(v=>matchMedia('(prefers-reduced-transparency:'+v+')').matches,value))
           for(const selector of surfaces){
             const styles=await find(selector).evaluateAll(nodes=>nodes.map(el=>{
               const s=getComputedStyle(el)
               return [s.backdropFilter,s.backgroundColor]
             }))
             assert(styles.length,selector)
             for(const [blur,fill] of styles){
               assert.equal(blur,value==='reduce'?'none':selector==='.os-arrows button'?'blur(6px)':'blur(20px)',selector)
               if(value==='reduce')assert.match(fill,/^rgb\(\d+, \d+, \d+\)$/,selector+' '+fill)
             }
           }
         }
         await media.detach()
         await find('.os-transport').click()
         await p.waitForFunction(()=>document.querySelector('os-listen').audio.currentTime>12.1)
         await p.evaluate(()=>scrollTo(0,0))
         await p.waitForSelector('os-listen[playing]:not([docked])')
         await find('.os-player input').fill('41.9')
         await find('.os-trigger').waitFor()
         await p.evaluate(()=>scrollTo(0,0))
       }
       if(k==='agents'){
         const editor=p.frameLocator('#orbit')
         await editor.locator('ellipse').first().waitFor({state:'attached'})
         await editor.getByRole('radio',{name:theme==='dark'?'Dark':'Light'}).click()
         const check=p.locator('#checkType'), report=p.locator('#report')
         await check.click()
         await report.filter({hasText:'Guide and Orbit passed'}).waitFor()
         const selected=editor.locator('.os-segment button[aria-checked=true]')
         await selected.evaluate(b=>b.style.boxShadow='inset 0 -2px currentColor')
         await check.click()
         await report.filter({hasText:/Orbit .*unexpected decoration/}).waitFor()
         await selected.evaluate(b=>b.style.removeProperty('box-shadow'))
         await check.click()
         await report.filter({hasText:'Guide and Orbit passed'}).waitFor()
       }
       if(process.env.SNAP&&['controls','layout','home'].includes(k)&&theme==='light'){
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
     if(file==='example.html'){
       assert.equal(await p.getByRole('heading').count(),1)
       assert.equal(await p.getByRole('radiogroup',{name:'Appearance'}).getByRole('radio').count(),2)
       assert.equal(await p.locator('p.os-h2').count(),1)
     }
     await p.keyboard.press('Tab')
     await assertFocus('.os-segment [aria-checked=true]')
     const darkButton=p.getByRole('radio',{name:'Dark'})
     await darkButton.hover()
     await inspect(p,file+' hover')
     await darkButton.click()
     await inspect(p,file)
     assert.equal(await p.locator('.os-segment [tabindex="0"]').count(),1)
     if(file==='tool.html'){
       await p.keyboard.press('Tab')
       assert.equal(await p.locator('.os-segment :focus').count(),0)
       await p.keyboard.press('Shift+Tab')
       await assertFocus('.os-segment [aria-checked=true]')
     }
     for(const [key,value] of [['ArrowRight','Light'],['ArrowDown','Dark'],['Home','Light'],['ArrowUp','Dark'],['ArrowLeft','Light'],['End','Dark'],['Space','Dark']]){
       await p.keyboard.press(key)
       assert.equal(await p.getByRole('radio',{checked:true}).innerText(),value)
       assert.equal(await p.locator('.os-segment [tabindex="0"]:focus').innerText(),value)
       assert.equal(await p.locator('html.dark').count(),Number(value==='Dark'))
     }
     await inspect(p,file+' focus')
     assert.equal(await p.locator('.os-segment :focus-visible').evaluate(b=>getComputedStyle(b).outlineWidth),'2px')
     if(process.env.SNAP&&file==='tool.html')await p.screenshot({path:process.env.SNAP+'tool'+width+'.png'})
     if(file==='tool.html'){
       await p.locator('#rings').fill('12')
       assert.equal(await p.locator('ellipse').count(),12)
       await p.getByRole('button',{name:'Reset'}).click()
       await p.waitForFunction(()=>document.querySelectorAll('ellipse').length===48)
       const [file]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Export SVG'}).click()])
       assert.equal(file.suggestedFilename(),'Orbit.svg')
       assert.equal(await file.failure(),null)
       assert.equal(await readFile(await file.path(),'utf8'),await p.locator('svg[data-artwork]').evaluate(svg=>new XMLSerializer().serializeToString(svg)))
       const status=p.locator('#export-status[role=status]')
       assert.equal(await status.innerText(),'Orbit.svg download requested.')
       await p.getByRole('button',{name:'Reset'}).click()
       assert.equal(await status.textContent(),'')
       await p.evaluate(()=>{URL.createObjectURL=()=>{throw Error('simulated export error')}})
       await p.getByRole('button',{name:'Export SVG'}).click()
       assert.match(await status.innerText(),/Could not start/)
       await inspect(p,'export error')
     }
   }
 }
 // Exercise touch through Chrome's input pipeline, including native range dragging.
 const phone=await browser.newPage({viewport:{width:320,height:740},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 phone.setDefaultTimeout(5000)
 await phone.goto(url+'#home')
 await phone.emulateMedia({reducedMotion:'no-preference'})
 await phone.locator('.tile').first().hover()
 assert(await phone.evaluate(()=>matchMedia('(pointer:coarse)').matches))
 assert.equal(await phone.locator('.legend svg').first().evaluate(el=>getComputedStyle(el).transform),'none')
 assert.equal(await phone.locator('.legend').first().evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)')
 await phone.emulateMedia({reducedMotion:'reduce'})
 await phone.goto(url+'#controls/fill')
 const session=await phone.context().newCDPSession(phone)
 const touch=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
 await inspect(phone,'narrow controls')
 {
   const control=phone.locator('#sampleWidth')
   assert((await control.boundingBox()).height>=32,'Fill needs a full-height touch target')
   await control.scrollIntoViewIfNeeded()
   const b=await control.boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2
   await touch('touchStart',x,y)
   for(let j=1;j<=5;j++)await touch('touchMove',x+j*5,y)
   await touch('touchEnd')
   assert(Number(await control.inputValue())>38,'Touch failed on Fill')
   await phone.goto(url+'#media')
   await phone.waitForURL(url+'#controls/media')
   await phone.goto(url+'#dials')
   await phone.waitForURL(url+'#controls/fill')
   await phone.goto(url+'#layout')
   await inspect(phone,'narrow layout')
   await phone.emulateMedia({contrast:'more'})
   await inspect(phone,'increased contrast')
   await phone.emulateMedia({forcedColors:'active'})
   await inspect(phone,'forced colours')
 }
 await phone.close()
 const visual=await p.evaluate(()=>{
   const el=document.querySelector('.os-segment [aria-checked=true]')
   const checks=['box-shadow:inset 0 -2px currentColor','text-decoration:underline','border-bottom:2px solid','border-radius:10px','background-color:red','padding:10px','color:red']
   const failures=[]
   for(const css of checks){
     el.style.cssText=css
     if(!auditInterface().some(m=>m.startsWith('Control ')))failures.push(css)
     el.removeAttribute('style')
   }
   const sheet=document.createElement('style')
   sheet.textContent='.os-segment button::after{content:"";height:2px}'
   document.head.append(sheet)
   if(!auditInterface().some(m=>m.includes('extra layer')))failures.push('pseudo-element')
   sheet.remove()
   el.setAttribute('aria-checked','false')
   if(!auditInterface().some(m=>m.includes('exactly one')))failures.push('missing selection')
   el.setAttribute('aria-checked','true')
   el.setAttribute('role','button')
   if(!auditInterface().some(m=>m.includes('invalid radio state')))failures.push('wrong control role')
   el.setAttribute('role','radio')
   el.tabIndex=-1
   if(!auditInterface().some(m=>m.includes('incorrect tab order')))failures.push('wrong tab order')
   el.tabIndex=0
   return failures
 })
 assert.deepEqual(visual,[],'A deliberate component regression escaped detection')
 const detected=await p.evaluate(()=>{
  const el=document.querySelector('h1')
  return ['font-size:17px','font-weight:700','font-family:Georgia','letter-spacing:1px','line-height:2','font-style:italic','text-transform:uppercase'].map(css=>{
    el.style.cssText=css
    return auditInterface().some(message=>message.startsWith('H1 '))
  })
 })
 assert(detected.every(Boolean),'A deliberate typography regression escaped detection')
 if(failures.size)throw Error([...failures].join('\n'))
 console.log('11 guide views and both examples passed in two themes at 390, 768 and 1440 px. Detected seven type and eleven control regressions, including the underline in embedded Orbit.')
}finally{await browser.close()}
