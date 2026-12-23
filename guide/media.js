// Original line studies. Each image is a discrete still with a shared coordinate system.
function study(n){
 const titles=['Wind over a ridge','Folded fan','Dune field','Column','Interference','Aperture']
 let paths=''
 for(let i=0;i<88;i++){
   const t=i/87,a=t*Math.PI
   let d=''
   if(n===0){
     const y=196+t*125
     d=`M 0 ${y-42} C 150 ${y+80}, 226 ${-95+370*t}, 420 ${y-65+90*Math.sin(a*1.4)} S 700 ${210-225*t}, 840 ${y-26}`
   }else if(n===1){
     d=`M ${210+420*t} 329 Q 90 ${45+280*t} ${430+148*Math.cos(2*a)} ${182-141*Math.sin(2*a)} T ${630-420*t} 40`
   }else if(n===2){
     for(let j=0;j<=128;j++){
       const u=j/128,x=840*u,y=170+147*t+42*Math.sin(8*u+t*3)-122*Math.exp(-20*(u-.45)**2)*Math.cos(t*3.8-1+5*u)
       d+=(j?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)
     }
   }else if(n===3){
     const rx=148+45*Math.cos(a*2),y=40+t*280
     d=`M ${420-rx} ${y} a ${rx} 28 0 1 0 ${2*rx} 0 a ${rx} 28 0 1 0 ${-2*rx} 0`
   }else if(n===4){
     d=`M 0 ${20+320*t} C 275 ${336-282*t}, 275 ${336-282*t}, 420 ${20+320*t} S 572 ${336-282*t}, 840 ${20+320*t}`
   }else{
     paths+=`<ellipse cx="420" cy="180" rx="${164+110*Math.sin(a*2)}" ry="${48+50*t}" transform="rotate(${t*90-29} 420 180)"/>`
     continue
   }
   paths+=`<path d="${d}"/>`
 }
 return `<svg role="img" aria-label="${titles[n]}" data-artwork viewBox="0 0 840 360" fill="none" stroke="currentColor" stroke-width="1.05">${paths}</svg>`
}
const verse=`I met a traveller from an antique land,
Who said—“Two vast and trunkless legs of stone
Stand in the desert. . . . Near them, on the sand,
Half sunk a shattered visage lies, whose frown,
And wrinkled lip, and sneer of cold command,
Tell that its sculptor well those passions read
Which yet survive, stamped on these lifeless things,
The hand that mocked them, and the heart that fed;
And on the pedestal, these words appear:
My name is Ozymandias, King of Kings;
Look on my Works, ye Mighty, and despair!
Nothing beside remains. Round the decay
Of that colossal Wreck, boundless and bare
The lone and level sands stretch far away.”`
function media(){
 const groups=[['Library',[['Overview','home'],['Icons','icons'],['Files','files']]],['System',[['Typography','type'],['Colour','colour'],['Motion','motion']]],['Studies',[['Top navigation','media/navigation'],['Listen','media/listen'],['Slideshow','media/slideshow']]]]
 const nav=`<os-top-nav aria-label="Example navigation"><a class="os-h3" href="#home">Index</a>
 <div class="os-nav-strip">${groups.map(([name,links],i)=>`<details><summary ${i===2?'aria-current="page"':''}>${name}</summary><div class="os-pop"><div>${links.map(([label,url])=>`<a class="os-body" href="#${url}">${label}</a>`).join('')}</div>${study([3,5,0][i])}</div></details>`).join('')}</div>
 <a href="#agents">For agents</a></os-top-nav>`
 const navSource=nav.replace(/<svg.*?<\/svg>/g,'<img src="preview.jpg" alt="">').replaceAll('#media/','#')
 const listenSource='<os-listen src="reading.mp3" duration="42"><blockquote>Your transcript</blockquote></os-listen>'
 const showSource='<os-slideshow aria-label="Studies"><img src="ridge.jpg" alt="Wind over a ridge"><img src="fan.jpg" alt="Folded fan"></os-slideshow>'
 return `<div class="edition">
 <div id="navigation">${nav}</div>
 <div class="edition-title"><h2 class="os-h2">Ozymandias</h2><p class="os-h3">Percy Bysshe Shelley</p></div>
 <div id="listen"><os-listen duration="42" src="data:audio/mpeg;base64,${DATA.recording}"><blockquote>${verse}</blockquote></os-listen></div>
 <os-slideshow id="slideshow" aria-label="Line studies">${[0,1,2,3,4,5].map(study).join('')}</os-slideshow>
 </div>
 <div class="media-caption"><span>${pair('Line studies','Six drawings and a reading')}</span>${button('Reset','','id="resetMedia"')}</div>
 <div class="os-row modes" role="group" aria-label="Listen examples">${['Empty','Active','Playing','Docked'].map((t,i)=>`<button type="button" class="os-chip" aria-pressed="${i===0}" data-state="${i}"><span>${t}</span></button>`).join('')}</div>
 <p class="note">Choose a state or press Listen above. Scroll past the player to keep the controls at the bottom.</p>`+
 section('header-style','Top navigation','Keep the main choices centred. Hover or select a section to preview its links. On small screens, the menu opens as a single column.',
 table(['Element','Size'],[['Navigation group','40 px high, 4 px inset'],['Selected item','32 px high, 8 px corners'],['Compact menu','Below 620 px of available width']])+snippet(navSource))+
 section('player-style','Listen','Start with a waveform, label and duration. Expand in place so the surrounding layout stays still.',
 table(['State','Behaviour'],[['Empty','Listen opens the player and starts the recording.'],['Active','Play resumes at the saved position. Drag the line to seek.'],['Playing','Pause holds your place. Select the time to switch to remaining time.'],['Docked','The same player stays 20 px above the bottom edge. Scroll back to return it inline.']])+
 note('Select the wave beside Read to cycle playback speed. Read opens the poem. The player returns to its empty state when the recording ends.')+snippet(listenSource))+
 section('gallery-style','Slideshow buttons','Use one 32 px chevron on each side of the artwork. On narrow screens, keep both arrows together at the lower left.',
 note('Move between slides with the arrows, dots, a horizontal swipe or the left and right keys. The last slide wraps to the first. Slides stay still until you choose another.')+snippet(showSource))+
 section('use','Use these styles','Load the shared stylesheet and script with defer. Place the elements on a dark surface inside .os-ui. Replace the sample links, recording, transcript and artwork.',
 `<div class="os-row">${dl('css','Stylesheet')}${dl('js','Components')}</div>
 <p class="note">Interaction reference · <a href="https://mouthwash.studio/research/geometric-behaviors/" target="_blank" rel="noreferrer">Geometric Behaviors by Mouthwash Studio</a></p>
 <p class="note">Audio · <a href="https://commons.wikimedia.org/wiki/File:Percy_Shellys_Ozymandias.ogg" target="_blank" rel="noreferrer">Ozymandias read by Neil Carmichael</a>, via Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>. The MP3 is unchanged.</p>`)
}
function mountMedia(){
 const player=$('os-listen'),chips=$$('.modes button')
 const sync=()=>{
   const index=player.hasAttribute('docked')?3:player.hasAttribute('playing')?2:player.hasAttribute('active')?1:0
   chips.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)))
 }
 const observer=new MutationObserver(sync)
 observer.observe(player,{attributes:true})
 player.events.signal.addEventListener('abort',()=>observer.disconnect())
 function target(i){
   if(!i)player.reset()
   else {
     player.activate()
     if(i===1)player.audio.pause()
     if(i===2&&player.audio.paused)player.querySelector('.os-transport').click()
   }
   if(i===3)$('#header-style').scrollIntoView()
   else player.scrollIntoView({block:'center'})
   requestAnimationFrame(sync)
 }
 chips.forEach((b,i)=>b.onclick=()=>target(i))
 $('#resetMedia').onclick=()=>{target(0);$('.os-pages button').click()}
}
