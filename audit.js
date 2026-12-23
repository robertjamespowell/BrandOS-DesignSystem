/* Run after document.fonts.ready, for each visible state. Returns printable findings. */
function auditInterface(root = document.querySelector('.os-ui')) {
  if (!root) return ['Missing .os-ui root']
  const styles = {
    h1:[52,1.2,-1.3], h2:[36,1.2,-0.54], h3:[22,1.2,-0.22],
    body:[18,1.4,0], caption:[15,1.4,0], badge:[10,1.2,1]
  }
  const findings = []
  const near=(a,b)=>Math.abs(a-b)<0.05
  for (const el of [root,...root.querySelectorAll('*')]) {
    if (!el.getClientRects().length || el.closest('[data-artwork],svg[aria-hidden=true]')) continue
    const visibleText=[...el.childNodes].some(n=>n.nodeType===3 && n.textContent.trim())
    if (!visibleText && !el.matches('input:not([type=range]),select,textarea')) continue
    const control=el.closest('.os-btn,.os-icon,.os-chip,.os-tag,.os-compact,.os-segment button,.os-nav,th')
    const role=el.closest(Object.keys(styles).map(k=>'.os-'+k).join(','))
    const key=control ? (control.matches('.os-tag,.os-compact,th')?'badge':'caption') :
      Object.keys(styles).find(k=>role?.classList.contains('os-'+k)) || 'caption'
    const [size,line,track]=styles[key], s=getComputedStyle(el), issues=[]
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
