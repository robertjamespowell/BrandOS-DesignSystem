/* Run after document.fonts.ready, for each visible state. Returns printable findings. */
function auditInterface(root = document.querySelector('.os-ui')) {
  if (!root) return ['Missing .os-ui root']
  const styles = {
    h1:[52,1.2,-1.3], h2:[36,1.2,-0.54], h3:[22,1.2,-0.22],
    body:[18,1.4,0], caption:[15,1.4,0], badge:[12,1.2,1]
  }
  const findings = []
  const view=root.ownerDocument.defaultView
  const getStyle=(el,part)=>view.getComputedStyle(el,part)
  const near=(a,b)=>Math.abs(a-b)<0.05
  for (const el of [root,...root.querySelectorAll('*')]) {
    if (!el.getClientRects().length || el.closest('[data-artwork],svg[aria-hidden=true]')) continue
    if(el.matches('.os-segment,.os-segment button,.os-btn,.os-chip,.os-icon,.os-compact,.os-switch,.os-tag')){
      const s=getStyle(el), bad=[]
      const isGroup=el.matches('.os-segment'), segment=el.matches('.os-segment button')
      const radius=el.matches('.os-switch')?20:el.matches('.os-icon,.os-chip,.os-segment')?8:4
      if(s.borderRadius!==radius+'px')bad.push('corner radius')
      if(!segment&&!isGroup){
        const height=el.matches('.os-switch')?28:el.matches('.os-tag,.os-compact')?24:32
        if(s.height!==height+'px')bad.push('control height')
      }
      if(s.boxShadow!=='none'||s.textShadow!=='none'||s.textDecorationLine!=='none'||s.backgroundImage!=='none')bad.push('unexpected decoration')
      if(isGroup||segment){
        if(['::before','::after'].some(part=>!['none','normal'].includes(getStyle(el,part).content)))bad.push('extra layer')
        if(isGroup){
          if(s.padding!=='2px'||s.borderWidth!=='1px')bad.push('group inset or border')
          if(!el.matches('[role=radiogroup]:is([aria-label],[aria-labelledby])'))bad.push('missing named radio group')
          if(el.querySelectorAll(':scope > button[aria-checked=true]').length!==1)bad.push('select exactly one option')
        }else{
          const checked=el.getAttribute('aria-checked')
          if(!el.matches('[role=radio]')||el.hasAttribute('aria-pressed')||!['true','false'].includes(checked))bad.push('invalid radio state')
          if(el.tabIndex!==(checked==='true'?0:-1))bad.push('incorrect tab order')
          if(s.padding!=='6px 12px'||s.borderWidth!=='0px')bad.push('option padding or border')
          const dark=el.ownerDocument.documentElement.classList.contains('dark')
          const grey=v=>'rgb('+[v,v,v].join(', ')+')'
          const selected=checked==='true', hover=el.matches(':hover')
          const strong=selected&&(el.ownerDocument.documentElement.classList.contains('contrast')||view.matchMedia('(prefers-contrast: more)').matches)
          const fill=strong?grey(dark?240:20):selected?grey(dark?30:245):hover?grey(dark?22:250):'rgba(0, 0, 0, 0)'
          const ink=strong?grey(dark?18:255):selected||hover?grey(dark?240:20):grey(dark?152:95)
          if(!view.matchMedia('(forced-colors: active)').matches&&!el.disabled&&!el.getAnimations().some(a=>a.transitionProperty)){
            if(s.backgroundColor!==fill)bad.push('selection fill')
            if(s.color!==ink)bad.push('label colour')
          }
        }
      }
      if(bad.length)findings.push('Control '+(el.ariaLabel||el.textContent.trim().slice(0,24))+' | '+bad.join(', '))
    }
    if(el.matches('input[type=range]')&&!el.closest('os-listen')){
      const s=getStyle(el)
      const fraction=(el.valueAsNumber-Number(el.min))/(Number(el.max||100)-Number(el.min))
      if(!el.matches('.os-fill')||s.height!=='32px'||s.borderRadius!=='4px'||!near(parseFloat(s.getPropertyValue('--fill')),fraction*100))findings.push('Range '+el.id+' | expected Fill')
      if(!el.labels.length&&!el.ariaLabel&&!el.hasAttribute('aria-labelledby'))findings.push('Range '+el.id+' | missing label')
    }
    const visibleText=[...el.childNodes].some(n=>n.nodeType===3 && n.textContent.trim())
    if (!visibleText && !el.matches('input:not([type=range]),select,textarea')) continue
    const control=el.closest('.os-btn,.os-icon,.os-chip,.os-tag,.os-compact,.os-segment button,.os-nav,th')
    const role=el.closest(Object.keys(styles).map(k=>'.os-'+k).join(','))
    const key=control ? (control.matches('.os-tag,.os-compact,th')?'badge':'caption') :
      Object.keys(styles).find(k=>role?.classList.contains('os-'+k)) || 'caption'
    const [size,line,track]=styles[key], s=getStyle(el), issues=[]
    const face=key==='badge'?'Unica 77 Mono LL':'Unica 77 LL'
    if (s.fontFamily.split(',')[0].replace(/["']/g,'').trim()!==face) issues.push('family '+s.fontFamily)
    if (!near(parseFloat(s.fontSize),size)) issues.push('size '+s.fontSize)
    if (s.fontWeight!=='400') issues.push('weight '+s.fontWeight)
    if (s.fontStyle!=='normal') issues.push('style '+s.fontStyle)
    if (s.textTransform!==(key==='badge'?'uppercase':'none')) issues.push('case '+s.textTransform)
    if (!near(parseFloat(s.letterSpacing)||0,track)) issues.push('tracking '+s.letterSpacing)
    const leading=control?.matches('.os-nav')?1.7:control?.matches('.os-segment button')?1.5:control&&!control.matches('th')?1:line
    if (!near(parseFloat(s.lineHeight),size*leading)) issues.push('line height '+s.lineHeight)
    if (el.matches('h1,h2,h3,h4,h5,h6')&&!el.matches('.os-h1,.os-h2,.os-h3,.os-body,.os-caption')) issues.push('missing heading class')
    if (issues.length) findings.push(el.tagName+' '+(el.id||el.className||el.textContent.trim().slice(0,24))+' expected os-'+key+' | '+issues.join(', '))
  }
  return findings
}
