/* Standalone interface controls. Load once. The host owns persistence and actions. */
// Keep the selected radio as the group's single tab stop, including after a programmatic change.
function selectSegment(group,value){
  for(const button of group.querySelectorAll(':scope > button')){
    const selected=button.value===value
    button.setAttribute('aria-checked',String(selected))
    button.tabIndex=selected?0:-1
  }
}
document.addEventListener('keydown',event=>{
  const radio=event.target.closest('.os-ui .os-segment > button[role=radio]')
  if(!radio||event.altKey||event.ctrlKey||event.metaKey)return
  const options=[...radio.parentElement.querySelectorAll(':scope > button[role=radio]:enabled')]
  const index=options.indexOf(radio)
  let next
  switch(event.key){
    case 'ArrowRight':case 'ArrowDown':next=(index+1)%options.length;break
    case 'ArrowLeft':case 'ArrowUp':next=(index+options.length-1)%options.length;break
    case 'Home':next=0;break
    case 'End':next=options.length-1;break
    default:return
  }
  event.preventDefault()
  options[next].focus()
  options[next].click()
})
document.addEventListener('click',event=>{
  const el=event.target.closest('.os-ui button')
  if(!el||el.disabled)return
  if(el.matches('.os-switch')) el.setAttribute('aria-checked',String(el.getAttribute('aria-checked')!=='true'))
  else if(el.parentElement.matches('.os-segment'))selectSegment(el.parentElement,el.value)
  else if(el.parentElement.matches('[data-os-choice]')){
    for(const b of el.parentElement.querySelectorAll(':scope > button'))b.setAttribute('aria-pressed',String(b===el))
  }else if(el.matches('.os-chip[aria-pressed]'))el.setAttribute('aria-pressed',String(el.getAttribute('aria-pressed')!=='true'))
  else return
  el.dispatchEvent(new CustomEvent('os-change',{bubbles:true,detail:{value:el.value,selected:el.matches('[aria-pressed=true],[aria-checked=true]')}}))
})

/* Editorial controls. Load with defer. Content and resources come from the host. */
;(()=>{
 const art={
   prev:'<path d="m15 5-7 7 7 7"/>', next:'<path d="m9 5 7 7-7 7"/>',
   menu:'<path d="M5 9h14M5 15h14"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',
   read:'<path d="M2 9h7l1 1h4l1-1h7v3a4 4 0 0 1-8 0v-2m-4 0v2a4 4 0 0 1-8 0Z"/>',
   play:'<path fill="currentColor" stroke="none" d="M7 4v16l13-8Z"/>',
   pause:'<path stroke-width="3.5" d="M8 6v12M16 6v12"/>',
   wave:[3,8,15,7,12,4].map((h,i)=>`<path d="M${2+4*i} ${12-h/2}v${h}"/>`).join('')
 }
 const glyph=n=>`<svg class="os-mark-${n}" width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${art[n]}</svg>`
 class Component extends HTMLElement{
   connectedCallback(){
     this.events=new AbortController()
     this.on=(el,key,fn)=>el.addEventListener(key,fn,{signal:this.events.signal})
     if(!this.saved)this.saved=this.innerHTML
     this.innerHTML=this.saved
     this.init()
   }
   disconnectedCallback(){this.events.abort();this.stop?.()}
 }
 class Menu extends Component{
   init(){
     const groups=[...this.querySelectorAll('details')]
     this.setAttribute('role','navigation')
     this.insertAdjacentHTML('beforeend',`<button type="button" class="os-menu-toggle os-glass" aria-label="Open menu" aria-expanded="false">${glyph('menu')}</button>`)
     const toggle=this.lastElementChild
     const small=()=>this.clientWidth<620
     let timer
     const close=()=>{
       clearTimeout(timer)
       groups.forEach(g=>g.open=false)
       this.removeAttribute('data-open')
       toggle.setAttribute('aria-expanded','false')
       toggle.ariaLabel='Open menu'
       toggle.innerHTML=glyph('menu')
     }
     this.on(toggle,'click',e=>{
       if(this.hasAttribute('data-open'))return close()
       this.setAttribute('data-open','')
       toggle.setAttribute('aria-expanded','true')
       toggle.ariaLabel='Close menu'
       toggle.innerHTML=glyph('close')
       if(!e.detail)groups[0]?.querySelector('summary')?.focus()
     })
     for(const g of groups){
       const trigger=g.querySelector('summary')
       const open=()=>{clearTimeout(timer);groups.forEach(other=>other.open=other===g)}
       this.on(trigger,'pointerenter',e=>{if(e.pointerType==='mouse'&&!small())open()})
       this.on(trigger,'click',e=>{
         e.preventDefault()
         if(g.open&&(small()||e.detail===0))g.open=false
         else open()
       })
       this.on(g,'pointerenter',()=>clearTimeout(timer))
       this.on(g,'pointerleave',()=>{if(!small())timer=setTimeout(close,190)})
       this.on(g,'click',e=>{if(e.target.closest('a'))close()})
     }
     this.on(document,'pointerdown',e=>{if(!this.contains(e.target))close()})
     this.on(document,'focusin',e=>{if(!this.contains(e.target))close()})
     this.on(document,'keydown',e=>{
       if(e.key!=='Escape')return
       const target=small()?toggle:this.querySelector('details[open] summary')
       if(this.hasAttribute('data-open')||this.querySelector('details[open]')){close();target?.focus()}
     })
     let narrow=small()
     const observer=new ResizeObserver(()=>{if(narrow!==small()){narrow=small();close()}})
     observer.observe(this)
     this.stop=()=>{clearTimeout(timer);observer.disconnect()}
   }
 }
 class Slides extends Component{
   init(){
     const slides=[...this.children]
     if(!slides.length)return
     this.setAttribute('role','region')
     this.setAttribute('aria-roledescription','carousel')
     this.tabIndex=0
     this.insertAdjacentHTML('beforeend',`<div class="os-arrows"><button type="button" class="os-glass" aria-label="Previous slide">${glyph('prev')}</button><button type="button" class="os-glass" aria-label="Next slide">${glyph('next')}</button></div><div class="os-pages"></div><span class="os-slide-count" aria-live="polite"></span>`)
     const pages=this.querySelector('.os-pages'),arrows=this.querySelector('.os-arrows')
     let i=0,x,y
     const go=n=>{
       i=(n+slides.length)%slides.length
       slides.forEach((s,j)=>{
         s.toggleAttribute('hidden',i!==j)
         pages.children[j].setAttribute('aria-pressed',String(i===j))
       })
       this.lastElementChild.textContent=(i+1)+' / '+slides.length
     }
     slides.forEach((s,j)=>{
       const b=document.createElement('button')
       b.type='button';b.ariaLabel='Show slide '+(j+1)
       this.on(b,'click',()=>go(j));pages.append(b)
     })
     this.on(arrows.firstElementChild,'click',()=>go(i-1))
     this.on(arrows.lastElementChild,'click',()=>go(i+1))
     this.on(this,'keydown',e=>{
       if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(i+(e.key==='ArrowLeft'?-1:1))}
     })
     this.on(this,'touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY})
     this.on(this,'touchend',e=>{
       const dx=e.changedTouches[0].clientX-x
       if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y))go(i+Math.sign(-dx))
     })
     if(slides.length<2)pages.hidden=arrows.hidden=this.lastElementChild.hidden=true
     go(0)
   }
 }
 const clock=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0')
 class Listen extends Component{
   init(){
     const transcript=this.querySelector('blockquote')
     if(transcript)transcript.hidden=true
     const audio=new Audio()
     this.audio=audio
     audio.preload='metadata'
     this.insertAdjacentHTML('afterbegin',`<div class="os-player">
       <button type="button" class="os-trigger" aria-label="Listen"><span class="os-glass">${glyph('wave')}</span><span>Listen</span></button>
       <button type="button" class="os-glass os-transport" aria-label="Play">${glyph('play')}</button>
       <span class="os-elapsed">0:00</span>
       <input type="range" min="0" max="1" step="0.1" value="0" aria-label="Seek">
       <button type="button" class="os-duration" aria-label="Show remaining time">0:00</button>
       <button type="button" class="os-rate" aria-label="Change playback speed" title="Playback speed">${glyph('wave')}<span>1×</span></button>
       <button type="button" class="os-read" aria-expanded="false">${glyph('read')} Read</button>
       </div><span class="os-play-error" role="status"></span>`)
     const bar=this.firstElementChild, find=s=>bar.querySelector(s)
     const start=find('.os-trigger'),toggle=find('.os-transport'),slider=find('input'),time=find('.os-duration'),read=find('.os-read'),rate=find('.os-rate'),error=bar.nextElementSibling
     let remaining=false, speed=0, duration=Number(this.getAttribute('duration'))||0
     const rates=[1,1.25,1.5,2,.75]
     const update=()=>{
       if(Number.isFinite(audio.duration))duration=audio.duration
       const t=audio.currentTime
       slider.max=duration||1
       slider.value=t
       slider.style.setProperty('--progress',100*t/(duration||1)+'%')
       slider.setAttribute('aria-valuetext',clock(t)+' of '+clock(duration))
       find('.os-elapsed').textContent=clock(t)
       time.textContent=(remaining?'−':'')+clock(remaining?Math.max(0,duration-t):duration)
       time.ariaLabel=time.textContent+(time.disabled?' duration':remaining?' remaining. Show total time':' total. Show remaining time')
     }
     const dock=()=>{
       const top=parseFloat(getComputedStyle(this).getPropertyValue('--dock-top'))||0
       const pinned=this.hasAttribute('active')&&this.getBoundingClientRect().top+32<top
       this.toggleAttribute('docked',pinned)
     }
     const state=playing=>{
       toggle.innerHTML=glyph(playing?'pause':'play')
       toggle.ariaLabel=playing?'Pause':'Play'
       this.toggleAttribute('playing',playing)
       update()
     }
     const activate=()=>{
       this.setAttribute('active','')
       time.disabled=false
       dock()
     }
     const play=async()=>{
       activate()
       error.textContent=''
       if(audio.ended)audio.currentTime=0
       try{await audio.play()}catch(e){if(e.name!=='AbortError'){state(false);error.textContent=transcript?'Audio unavailable. Open Read for the transcript.':'Audio unavailable.'}}
     }
     this.on(start,'click',()=>{play();toggle.focus({preventScroll:true})})
     this.on(toggle,'click',()=>audio.paused?play():audio.pause())
     this.on(audio,'play',()=>state(true))
     this.on(audio,'pause',()=>state(false))
     this.on(audio,'ended',()=>{state(false);this.removeAttribute('active');time.disabled=true;remaining=false;audio.currentTime=0;update();dock()})
     for(const evt of ['loadedmetadata','timeupdate','durationchange'])this.on(audio,evt,update)
     this.on(slider,'input',()=>{if(audio.readyState){audio.currentTime=Number(slider.value);update()}})
     this.on(time,'click',()=>{remaining=!remaining;update()})
     this.on(rate,'click',()=>{
       speed=(speed+1)%rates.length
       audio.playbackRate=rates[speed]
       rate.lastElementChild.textContent=rates[speed]+'×'
       rate.ariaLabel='Playback speed '+rates[speed]+'×. Change speed'
       rate.classList.toggle('adjusted',speed!==0)
     })
     read.hidden=!transcript
     this.on(read,'click',()=>{
       transcript.hidden=!transcript.hidden
       read.setAttribute('aria-expanded',String(!transcript.hidden))
       if(!transcript.hidden&&this.hasAttribute('docked'))this.scrollIntoView({block:'start'})
     })
     this.on(window,'scroll',dock)
     this.on(window,'resize',dock)
     this.stop=()=>{audio.pause();audio.removeAttribute('src');audio.load()}
     time.disabled=true
     audio.src=this.getAttribute('src')
     this.activate=activate
     this.reset=()=>{audio.pause();audio.currentTime=0;remaining=false;speed=0;rate.ariaLabel='Change playback speed';error.textContent='';audio.playbackRate=1;rate.classList.remove('adjusted');rate.lastElementChild.textContent='1×';time.disabled=true;this.removeAttribute('active');if(transcript)transcript.hidden=true;read.setAttribute('aria-expanded','false');state(false);dock()}
     update()
   }
 }
 for(const [name,cls] of [['os-top-nav',Menu],['os-slideshow',Slides],['os-listen',Listen]])if(!customElements.get(name))customElements.define(name,cls)
})()

// Call after rendering new ranges or setting a range value programmatically.
function syncFills(root=document){
 const inputs=root.matches?.('input.os-fill')?[root]:root.querySelectorAll('input.os-fill')
 for(const el of inputs){
   const min=Number(el.min),max=el.max===''?100:Number(el.max)
   const value=el.valueAsNumber,ratio=max>min?(value-min)/(max-min):0
   el.dataset.ready=''
   el.style.setProperty('--fill',ratio*100+'%')
   const unit=el.dataset.unit||''
   if(unit)el.setAttribute('aria-valuetext',el.value+unit)
   const output=el.closest('[data-range]')?.querySelector('output')
   if(output)output.value=el.value+unit
 }
}
document.addEventListener('input',e=>{if(e.target.matches('input.os-fill'))syncFills(e.target)},true)
document.addEventListener('reset',e=>requestAnimationFrame(()=>syncFills(e.target)))
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>syncFills())
else syncFills()
