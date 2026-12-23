const repository='https://github.com/robertjamespowell/BrandOS-DesignSystem'
const brief=`Use Interface Design System from ${repository}. Read AGENTS.md before writing UI. Start from tool.html for a generative tool or example.html for a simple screen. Use the shared CSS and controls unchanged. Match each state to its documented example. Keep proposals separate until approved. Map every label to one of the six type roles. Keep custom styling inside the creative output. Run auditInterface() from audit.js in every screen and theme. Show the checks, remaining gaps and any proposed additions before calling the work complete.`
function agents(){
 return section('start','Start a project','Give your agent the project brief and this instruction.',
 `<div class="os-panel"><p>${brief}</p><div class="os-row push">${button('Copy instruction','os-solid','data-copy="'+esc(brief)+'"','Copy')}${dl('rules','Save AGENTS.md')}</div></div>`+
 `<div class="os-row push"><a class="os-btn" href="${repository}" target="_blank" rel="noreferrer">GitHub repository</a><a class="os-btn" href="${repository}/archive/refs/heads/main.zip">Download project</a></div>`)+
 section('roles','Type roles','Choose by purpose. The class sets size, line height, tracking and weight together.',
 table(['Use','Class','Size'],Object.entries(tokens.type).map(([k,v],i)=>[['Page title','Introduction','Tool or section title','Reading text','Controls and help','Short status'][i],'os-'+k,v.size]))+
 note('All text uses Regular. Keep custom type inside the artwork. On narrow screens, switch the title to the next role or let it wrap.'))+
 section('starter','Generative tool','Orbit uses the shared controls for a working SVG editor. The drawing has its own styling.',
 `<iframe title="Orbit sample editor" id="orbit" style="display:block;border:1px solid var(--os-line);width:100%;border-radius:8px;height:780px"></iframe>`+
 note('Download the project to use tool.html with the shared CSS and controls. The export contains the drawing alone.')+'<div class="os-row push"><a class="os-btn" href="#dials">Compare six dial studies</a></div>')+
 section('checks','Check the interface','Check typography, control sizes, corners and added decoration in this page and the embedded editor. The check also verifies the fill and text colour of each segmented choice.',
 `<div class="os-row">${button('Check this page','os-solid','id="checkType"')}${dl('audit','Save audit.js')}</div><p id="report" role="status" class="note"></p>`+
 note('For your project, load audit.js and run auditInterface() after fonts load. Review layout, contrast, focus and the choice of each role separately. The check sees the declared family, so confirm that Unica is installed.'))+
 section('instructions','Full instructions','',`<pre class="os-code">${esc(DATA.rules)}</pre>`)
}
function mountAgents(){
 const frame=$('#orbit')
 frame.srcdoc=DATA.tool.replace('<link rel="stylesheet" href="brandos.css">',()=>'<style>'+sheet+'</style>').replace('<script defer src="brandos.js"><\/script>',()=>'<script>'+scriptText+'<\/script>')
 frame.onload=()=>{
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
