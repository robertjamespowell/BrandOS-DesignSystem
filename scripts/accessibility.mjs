import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {createRequire} from 'node:module'

const axe=createRequire(import.meta.url).resolve('axe-core/axe.min.js')
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
const routes=['home','type','colour','space','icons','motion','controls','layout','panels','files','agents']
const tags=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']
const findings=new Set()
let checks=0
try{
  const page=await browser.newPage({reducedMotion:'reduce'})
  page.on('pageerror',e=>findings.add(e.message))
  async function scan(name){
    await page.evaluate(()=>document.fonts.ready)
    const problems=await page.evaluate(async values=>{
      const {violations}=await axe.run(document,{runOnly:{type:'tag',values}})
      return violations.flatMap(v=>v.nodes.map(n=>v.id+' '+n.target.join(' ')+' '+n.failureSummary))
    },tags)
    for(const problem of problems)findings.add(name+' '+problem)
    checks++
  }
  for(const width of [1440,390]){
    await page.setViewportSize({width,height:950})
    for(const file of ['index.html','tool.html','example.html']){
      const guide=file==='index.html',url=pathToFileURL(file).href
      await page.goto(url)
      await page.addScriptTag({path:axe})
      for(const theme of ['light','dark']){
        if(theme==='dark')await page.getByRole(guide?'button':'radio',{name:guide?'Use dark theme':'Dark',exact:true}).click()
        for(const key of guide?routes:[file]){
          if(guide){
            await page.goto(url+'#'+key)
            await page.waitForFunction(k=>current===k,key)
          }
          if(key==='agents')await page.frameLocator('#orbit').locator('ellipse').first().waitFor({state:'attached'})
          const name=[key,theme,width].join(' ')
          await scan(name)
          if(key==='controls'){
            await page.locator('.os-trigger').click()
            await page.locator('.os-transport').click()
            await page.locator('.os-read').click()
            await scan(name+' player')
            await page.getByRole('switch',{name:'Increase contrast'}).click()
            await scan(name+' higher contrast')
            await page.getByRole('switch',{name:'Increase contrast'}).click()
          }
        }
      }
    }
  }
  if(findings.size)throw Error([...findings].join('\n'))
  console.log(checks+' automated accessibility scans passed. Check focus, zoom and screen reader behaviour manually.')
}finally{await browser.close()}
