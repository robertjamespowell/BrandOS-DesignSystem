const repository='https://github.com/robertjamespowell/BrandOS-DesignSystem'
const brief=`Use Interface Design System from ${repository}. Read AGENTS.md before writing UI. Start from tool.html for a generative tool or example.html for a simple screen. Use the shared CSS and controls unchanged. Match each state to its documented example. Keep proposals separate until approved. Map every label to one of the six type roles. Keep custom styling inside the creative output. Run auditInterface() from audit.js in every screen and theme. Show the checks, remaining gaps and any proposed additions before calling the work complete.`
function agents(){
 return section('start','Start a project','',`<div class="os-row">${button('Copy instruction','os-solid','data-copy="'+esc(brief)+'"','Copy')}${dl('rules','Save AGENTS.md')}</div>
 <details><summary>Read instruction</summary><p>${brief}</p></details>
 <details id="instructions"><summary>Full instructions</summary><pre class="os-code">${esc(DATA.rules)}</pre></details>`)+
 section('starter','Generative tool','',`<iframe title="Orbit sample editor" id="orbit" style="display:block;border:1px solid var(--os-line);width:100%;border-radius:8px;height:780px"></iframe>`)+
 section('checks','Check the interface','Check the visible text and controls in this guide and Orbit.',
 `<div class="os-row">${button('Check this page','os-solid','id="checkType"')}${dl('audit','Save audit.js')}</div><p id="report" role="status" class="note"></p>`+
 note('Review keyboard focus, contrast and layout separately.'))
}
function mountAgents(){
 const frame=$('#orbit')
 frame.srcdoc=DATA.tool.replace('<link rel="stylesheet" href="brandos.css">',()=>'<style>'+sheet+'</style>').replace('<script defer src="brandos.js"><\/script>',()=>'<script>'+scriptText+'<\/script>')
 frame.onload=()=>{
   frame.contentDocument.documentElement.classList.toggle('contrast',document.documentElement.classList.contains('contrast'))
   if(dark)frame.contentDocument.querySelector('button[value=dark]').click()
   const resize=()=>frame.style.height=frame.contentDocument.querySelector('main').offsetHeight+4+'px'
   new ResizeObserver(resize).observe(frame.contentDocument.querySelector('main'))
   resize()
 }
 $('#checkType').onclick=async()=>{
   await document.fonts.ready
   const doc=frame.contentDocument
   if(!doc?.querySelector('.os-ui')){$('#report').textContent='Orbit is loading. Check again when it appears.';return}
   await doc.fonts.ready
   await Promise.allSettled([document,doc].flatMap(d=>d.getAnimations().filter(a=>a.transitionProperty).map(a=>a.finished)))
   const issues=[...auditInterface(),...auditInterface(doc.querySelector('.os-ui')).map(s=>'Orbit · '+s)]
   $('#report').textContent=issues.length?issues.join(' · '):'Guide and Orbit passed the type and control checks for their current states.'
 }
}
