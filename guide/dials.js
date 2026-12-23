// Design studies only. Do not include these prototypes in the shared controls.
const dialNames=['Arc','Index','Disc','Line','Ruler','Fill']
const dialParams=[
 ['Rings',3,120,48,''],['Width',10,95,38,'%'],['Rotation',1,180,180,'°']
]
const dialNo=i=>'0'+(i+1)
function dialFace(i,compare){
 const radial=content=>`<svg aria-hidden="true" viewBox="-60 -60 120 120" fill="none" stroke="currentColor">${content}</svg>`
 const ticks=(n,r,step)=>Array.from({length:n+1},(_,j)=>
   `<path transform="rotate(${-135+270*j/n})" d="M0 -${r}v${j%step?5:10}"/>`).join('')
 const arc='<path d="M-32.527 32.527A46 46 0 1 1 32.527 32.527" pathLength="1"'
 if(i===0)return radial(`<g stroke-width="3" stroke-linecap="round">${arc} class="study-base"/>${arc} class="study-arc" stroke-dasharray="1 1"/></g>
   <g class="study-turn"><circle cy="-46" r="6" fill="currentColor" stroke="none"/></g>`)+(compare?'':'<output class="study-number"></output>')
 if(i===1)return radial(`<g stroke-width="1.5" class="study-ticks">${ticks(48,52,6)}</g>
   <g class="study-turn"><path stroke-width="2" d="M0 0V-37"/><circle r="4" fill="currentColor"/></g>`)
 if(i===2)return radial(`<g stroke-width="1.5">${ticks(8,54,4)}</g><circle r="38" fill="currentColor"/>
   <path class="study-turn" stroke="var(--os-one)" stroke-width="3" stroke-linecap="round" d="M0 -30V-15"/>`)
 const marks=i===4?Array.from({length:41},(_,n)=>`<i style="height:${n%5?12:24}px"></i>`).join(''):''
 return `<span class="study-track">${marks}<span class="study-progress"></span><span class="study-handle"></span></span>`
}
function dialItem(i,param,compare){
 const [name,min,max,initial,unit]=dialParams[param]
 const label=compare?dialNames[i]:name
 return `<div class="study-item ${compare?'os-frame':''}" data-design="${i}" data-param="${param}">
   <div class="study-face ${i<3?'round-face':'long-face'}">
     <div class="study-mark" aria-hidden="true">${dialFace(i,compare)}</div>
     <input type="range" min="${min}" max="${max}" value="${initial}" aria-label="${compare?label+' width':name}">
   </div>
   <div class="study-label"><span>${compare?'<span class="os-badge os-muted">'+dialNo(i)+'</span>':''}${label}</span>${i===0&&!compare?'':'<output>'+initial+unit+'</output>'}</div>
 </div>`
}
function dials(){
 return `<div id="compare">
   <div class="os-setting"><span>Width <span class="os-muted">· 10–95%</span></span>
     <div class="os-row">${button('Reset','','id="resetWidth"')}<a class="os-btn" href="#dials/orbit"><span>Try in Orbit</span>${icon('ChevronDown',14)}</a></div>
   </div>
   <div class="study-grid">${dialNames.map((_,i)=>dialItem(i,1,true)).join('')}</div>
   <p class="note">Drag a round dial up or down. Move a slider left or right. Use the arrow keys for single steps.</p>
 </div>`+section('orbit','Orbit','Switch designs to compare the controls while keeping your drawing.',
  `<div class="study-bar os-setting">${seg('Dial design',dialNames.map((_,i)=>dialNo(i)))}<span class="os-body" id="studyName"></span></div>
   <div class="study-work os-frame">
     <div class="os-stage"><svg data-artwork role="img" aria-label="Orbit preview" viewBox="-300 -300 600 600" stroke="currentColor" stroke-width="1.1" fill="none"></svg></div>
     <div class="study-inspector"><div id="studySettings"></div><div class="os-setting">${button('Reset','','id="resetStudy"')}<a class="os-btn os-ghost" href="#dials/compare">Compare all</a></div></div>
   </div>`)
}
function mountDials(){
 const values=dialParams.map(p=>p[3])
 const art=$('.study-work svg'),area=$('#studySettings')
 let chosen=0
 function update(){
   for(const item of $$('.study-item')){
     const i=+item.dataset.design,k=+item.dataset.param
     const [,min,max,,unit]=dialParams[k],v=values[k],ratio=(v-min)/(max-min)
     const input=item.querySelector('input')
     input.value=v
     input.setAttribute('aria-valuetext',v+unit)
     item.querySelector('output').value=v+unit
     item.style.setProperty('--travel',ratio*100+'%')
     item.style.setProperty('--turn',(ratio*270-135)+'deg')
     if(i===0){
       item.querySelector('.study-arc').setAttribute('stroke-dashoffset',1-ratio)
     }
     if(i===1)item.querySelectorAll('.study-ticks path').forEach((p,j)=>p.classList.toggle('study-base',j>ratio*48))
   }
   const [count,width,angle]=values
   art.innerHTML=Array.from({length:count},(_,i)=>`<ellipse rx="246" ry="${246*width/100}" transform="rotate(${i*angle/count})"/>`).join('')
 }
 function choose(i){
   chosen=i
   $('#studyName').textContent=dialNames[i]
   area.classList.toggle('study-row',i<3)
   area.innerHTML=dialParams.map((_,k)=>dialItem(i,k,false)).join('')
   $$('.study-bar button').forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
 }
 function change(el,value){
   const item=el.closest('.study-item'),k=+item.dataset.param
   const [,min,max]=dialParams[k]
   values[k]=Math.max(min,Math.min(max,Math.round(value)))
   if(item.closest('#compare')&&chosen!==+item.dataset.design)choose(+item.dataset.design)
   update()
 }
 for(const panel of [$('#compare'),area]){
   panel.oninput=e=>change(e.target,e.target.valueAsNumber)
   panel.onpointerdown=e=>{
     const el=e.target
     if(!el.matches('.round-face input')||e.button!==0||!e.isPrimary)return
     e.preventDefault()
     el.focus({preventScroll:true})
     el.setPointerCapture(e.pointerId)
     const x=e.clientX,y=e.clientY,start=el.valueAsNumber
     let axis
     el.onpointermove=event=>{
       if(!el.hasPointerCapture(event.pointerId))return
       const dx=event.clientX-x,dy=y-event.clientY
       if(!axis && Math.max(Math.abs(dx),Math.abs(dy))>1)axis=Math.abs(dx)>Math.abs(dy)?'x':'y'
       const delta=axis==='x'?dx:dy
       change(el,start+delta*(el.max-el.min)/(event.shiftKey?640:160))
     }
     el.onlostpointercapture=()=>{el.onpointermove=null}
   }
 }
 $('.study-bar').addEventListener('os-change',e=>{choose(Number(e.detail.value)-1);update()})
 $('#resetWidth').onclick=()=>{values[1]=dialParams[1][3];update()}
 $('#resetStudy').onclick=()=>{dialParams.forEach((p,k)=>values[k]=p[3]);update()}
 choose(0)
 update()
}
