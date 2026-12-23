const {tokens,icons,sheet,scriptText}=DATA, $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=(n,size=18)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[n]}</svg>`
const ib=(action,i,label)=>`<button class="os-icon" data-do="${action}" aria-label="${label}" title="${label}">${icon(i)}</button>`
const button=(label,cl='',attrs='',i='')=>`<button type="button" class="os-btn ${cl}" ${attrs}>${i?icon(i,14):''}<span>${label}</span></button>`
const compact=(label,i,attrs,cl='')=>`<button type="button" class="os-compact ${cl}" ${attrs}>${icon(i,14)}<span>${label}</span></button>`
const seg=(name,opts,j=0)=>`<div class="os-segment" role="group" aria-label="${name}">${opts.map((o,i)=>`<button type="button" value="${o}" aria-pressed="${j===i}">${o}</button>`).join('')}</div>`
const toggle=(name,on=true)=>`<button type="button" class="os-switch" role="switch" aria-label="${name}" aria-checked="${on}"></button>`
const copy=(v,label='Copy')=>compact(label,'Copy',`data-copy="${esc(v)}"`,'os-ghost')
const dl=(key,label='Download',cl='')=>button(label,cl,`data-file="${key}"`,'Download')
const row=(left,right)=>`<div class="pair rule"><div>${left}</div>${right}</div>`
const note=s=>`<p class="note">${s}</p>`
const pair=(t,d)=>`<div>${t}<p class="os-muted">${d}</p></div>`
const section=(id,t,d,x)=>`<section id="${id}"><header><h2 class="os-h3">${t}</h2>${d?`<p class="os-body os-muted">${d}</p>`:''}</header>${x}</section>`
const snippet=(x,source='')=>`<details><summary>View code</summary>${source?`<p class="os-muted">Original · ${source}</p>`:''}<pre class="os-code">${esc(x.replaceAll('><','>\n<'))}</pre>${copy(x,'Copy HTML')}</details>`
const example=(x,src)=>`<div class="specimen">${x}</div>${snippet(x,src)}`
const table=(heads,rows)=>`<div class="os-frame"><table class="os-table"><thead><tr>${heads.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
const routes={
 home:['Overview','Home','A shared foundation for tools and applications',[]],
 type:['Typography','Type','One weight, six styles. Size and spacing give the page its structure.',['Type scale','Page header']],
 colour:['Colour','Droplet','Six greys in each theme. Keep client colours inside the work on display.',['Light','Dark','Roles','Contrast']],
 space:['Spacing & shape','Grid','Choose the space inside a component by its purpose and size.',['Spacing','Insets','Corners']],
 icons:['Icons','Compass','Draw on a 24 px grid with a 1.5 px stroke and rounded ends.',['Library','Sizes']],
 motion:['Motion','Signal','Give each change a clear end. Keep the interface still while people read.',['Transitions','Timing']],
 media:['Media controls','Image','Top navigation, a listening bar and slideshow controls in one working example.',['Navigation','Listen','Slideshow','Use']],
 controls:['Controls','Spark','Use one main action. Keep filters, settings and status labels distinct.',['Buttons','Filters','Status','Settings','Copy']],
 dials:['Dial studies','Target','Drag any of the six proposals to compare the same width in Orbit.',['Compare','Orbit']],
 panels:['Panels & tables','Layers','Group a single idea, show a piece of work or help someone choose a file.',['Text panels','Specimen','Search result','Asset table']],
 layout:['Page layout','SidebarPanel','The reading column stays the same width as the side panels open and close.',['Preview','Breakpoints','Navigation','Search panel']],
 agents:['For agents','File','Build a new interface with the same type, controls and layout rules.',['Start','Roles','Starter','Checks','Instructions']],
 files:['Files','Download','Use the styles, design values and examples in a new interface.',['Downloads','Getting started','Source notes']]
}
const groups={type:'Foundations',media:'Components',agents:'Resources'}
const idFor=s=>s.toLowerCase().replaceAll(' ','-')
let current='home',collapsed=false,asking=false,menu=false,dark=false,timer,manualClose=false
const mobile=matchMedia('(max-width:1023.98px)')
function renderShell(){
 const brand='<a class="brand" href="#home">Interface Design System</a>',search=ib('search','Search','Search the guide (⌘ K)'),theme=ib('theme',dark?'Sun':'Moon','Use '+(dark?'light':'dark')+' theme')
 $('#mobile').innerHTML=brand+'<div class="os-row">'+theme+search+ib('menu',menu||asking?'Close':'Menu',menu||asking?'Close panel':'Open menu')+'</div>'
 $('#utilities').innerHTML=theme+search
 $('#rail').innerHTML=`<div class="railTop">${brand}${ib('collapse','SidebarPanel',collapsed?'Expand navigation':'Collapse navigation')}</div><nav aria-label="Design system">${Object.entries(routes).map(([k,[t,i,d,items]])=>{
 const active=k===current,open=active&&!manualClose
 return (groups[k]?`<p class="group os-muted">${groups[k]}</p>`:'')+
 `<a aria-label="${t}" class="os-nav" href="#${k}" ${active?'aria-current="page"':''}>${icon(i)}<span class="name">${t}</span>${items.length?`<span class="end" style="transform:rotate(${open?180:0}deg)">${icon('ChevronDown',14)}</span>`:''}</a>`+
 (open&&items.length?`<div class="sub">${items.map(s=>`<a href="#${k}/${idFor(s)}">${s}</a>`).join('')}</div>`:'')
 }).join('')}</nav><div class="railBottom"><span class="os-badge os-muted">BUILT BY ROBERT JAMES POWELL</span></div>`
 const narrow=collapsed&&!mobile.matches
 $('#rail').classList.toggle('os-collapsed',narrow)
 $('#rail').hidden=mobile.matches&&!menu
 $('#ask').hidden=!asking
 $('main').classList.toggle('os-icons-only',narrow)
 $('main').classList.toggle('os-asking',asking)
 $('#utilities').hidden=asking
 document.body.classList.toggle('overlay',mobile.matches&&(asking||menu))
 $('main').inert=mobile.matches&&(asking||menu)
 $('#tip')?.remove()
 const nav=$('nav'),active=$('nav [aria-current]')
 if(active&&active.offsetTop>nav.clientHeight-50)nav.scrollTop=active.offsetTop-125
 if(narrow)$$('nav a').forEach(a=>{
 function show(){hide();let e=document.createElement('div');e.id='tip';e.className='os-enter';e.textContent=a.ariaLabel;e.style.top=a.getBoundingClientRect().top+'px';document.body.append(e)}
 function hide(){$('#tip')?.remove()}
 a.onmouseenter=a.onfocus=show;a.onmouseleave=a.onblur=hide
 })
}
function result(k){
 let [t,i,d]=routes[k]
 return `<a class="os-result" href="#${k}"><div class="os-page-icon">${icon(i,24)}</div>${pair(t,d)}</a>`
}
const keywords={dials:'dials sliders range rotation parameters knobs experiments generative tool Orbit',media:'navigation top nav audio listen slideshow gallery playing paused docked media controls',agents:'agent instructions audit generative tool orbit starter AGENTS.md',type:'unica 77 mono face font body caption size title weight characters tracking',colour:'color grey palette contrast hex theme neutral background grey gray dark mode light text',space:'gaps padding inset radius grid shape margin corners',icons:Object.keys(icons).join(' ')+' svg stroke',motion:'ease duration easing speed hover reveal animation',controls:'button primary secondary outline ghost chips switch toggle segmented copy clipboard disabled focus pressed',panels:'table bento assets card results specimen',layout:'responsive phone tablet mobile desktop sidebar column rails margins search header grid',files:'token json css code developer download source'}
function results(){
 const q=$('#query').value.toLowerCase().trim()
 const keys=Object.keys(keywords).filter(k=>q.split(/\s+/).every(w=>(routes[k].join(' ')+' '+keywords[k]).toLowerCase().includes(w)))
 $('#results').innerHTML=q?`<p class="os-muted" role="status">${keys.length?keys.length+' matching '+(keys.length===1?'page':'pages'):'No matches. Try “buttons” or “colour”.'}</p>${keys.map(result).join('')}`:
 '<p class="os-muted">Suggested</p>'+['type','colour','controls','layout','files'].map(k=>`<a class="asklink" href="#${k}">${routes[k][0]}${icon('ArrowRight',14)}</a>`).join('')
}
function search(){
 asking=true;menu=false;renderShell()
 $('#ask').innerHTML=`<div class="searchbar">${icon('Search')}<input type="search" id="query" placeholder="Search the guide" aria-label="Search the guide">${ib('close','Close','Close search')}</div><div id="results"></div>`
 $('#query').oninput=results;results();$('#query').focus()
 $('#query').onkeydown=e=>{if(e.key==='Enter')$('#results a')?.click()}
}
function atlas(){
 const art={
 type:'Aa',
 colour:Object.keys(tokens.colours.light).map(k=>`<i class="stripe" style="background:var(--os-${k})"></i>`).join(''),
 icons:['Compass','Layers','Droplet','Target','Grid','Spark','Image','Pen','Sun','Link','Search','Download'].map(k=>icon(k,26)).join(''),
 controls:'<span class="os-btn os-solid"><span>Download</span></span><span class="os-btn"><span>Cancel</span></span><span class="os-icon">'+icon('Copy')+'</span>',
 screen:screenArt(),
 motion:curve(),
 spacing:[4,8,16].map(r=>`<i style="border-radius:${r}px"></i>`).join(''),
 cards:'<span class="paper"><i></i><i></i><i></i></span>'.repeat(2)
 }
 return `<a class="media-tile" href="#media"><span><span class="os-h3">Media controls</span><br><span class="os-muted">Navigation, Listen and slideshow</span></span>${study(0)}</a><div class="atlas" style="margin-top:16px">`+[['type','type','Unica 77 LL & Mono'],['colour','colour','Light & dark'],['icons','icons',Object.keys(icons).length+' symbols'],['controls','controls','Actions, filters & settings'],['layout','screen','Navigation & grids'],['motion','motion','Timing & easing'],['space','spacing','Insets & corners'],['panels','cards','Content & assets']].map(([k,cl,d])=>`<a class="tile" href="#${k}"><div aria-hidden="true" class="art ${cl}" ${cl==="type"?"data-artwork":""}>${art[cl]}</div><div class="legend">${pair(routes[k][0],d)}${icon('ArrowRight')}</div></a>`).join('')+'</div>'+section('resources','Design files','',fileTable())
}
function curve(){return `<svg viewBox="0 0 320 160" fill="none" aria-hidden="true"><g stroke="currentColor"><path opacity=".3" stroke-dasharray="2 4" d="M24 136H296V24H24Z M24 136L296 24"/><path stroke-width="1.5" d="M24 136C78.4 136 24 24 296 24"/><path opacity=".6" d="M24 136H78.4 M296 24H24"/></g>${[[24,136],[78.4,136],[24,24],[296,24]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="currentColor"/>`).join('')}</svg>`}
function screenArt(){return `<svg viewBox="0 0 320 160" aria-hidden="true"><rect x="22" y="8" width="276" height="144" rx="6" fill="var(--os-one)" stroke="var(--os-four)"/><g fill="var(--os-three)"><rect x="28" y="14" width="60" height="132" rx="4"/><rect x="226" y="14" width="66" height="132" rx="4"/></g><g fill="currentColor"><rect x="100" y="28" width="64" height="9"/><rect x="100" y="43" width="106" height="3"/><rect x="100" y="50" width="88" height="3"/>${[0,1,2,3,4,5].map(i=>`<rect x="${100+i*19}" y="65" width="16" height="68" opacity=".15"/><rect x="36" y="${28+i*11}" width="${i%2?27:36}" height="3" opacity="${i?'.4':'1'}"/>`).join('')}<rect x="234" y="28" width="38" height="3"/><rect x="234" y="39" width="30" height="3" opacity=".4"/></g></svg>`}
const roles=['Page and side panels','Hover and code','Selected row and divider','Decorative details','Secondary text','Primary text and actions']
function contrast(hex,base){
 const l=c=>{let x=parseInt(c.slice(1,3),16)/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}
 return ((Math.max(l(hex),l(base))+.05)/(Math.min(l(hex),l(base))+.05)).toFixed(2)+'∶1'
}
function colours(){
 return Object.entries(tokens.colours).map(([mode,p])=>section(mode,mode==='light'?'Light':'Dark','Select a swatch to copy its hex value.',`<div class="swatches">${Object.entries(p).map(([k,v],i)=>`<div><button aria-label="Copy ${mode} ${k} ${v}" class="swatch" data-copy="${v}" style="background:${v};color:${parseInt(v.slice(1,3),16)>122?'#141414':'#ffffff'}"><span class="mono">${v.toUpperCase()}</span>${icon('Copy',14)}</button><div class="colourName">${pair(k[0].toUpperCase()+k.slice(1),roles[i])}</div></div>`).join('')}</div>`)).join('')+
 section('roles','Roles','Copy a role to keep the same purpose across both themes.',Object.keys(tokens.colours.light).map((k,i)=>row(pair(roles[i],`<code>--os-${k}</code>`),copy('var(--os-'+k+')'))).join('')+note('Sidebar uses one. Hover and code use two. Lines use three.'))+
 section('contrast','Contrast','Text against the page background in each theme.',table(['Step','Light','Dark'],['four','five','six'].map(k=>[k,...Object.values(tokens.colours).map(p=>contrast(p[k],p.one))]))+note('Step four is too faint for essential text in either theme. Use five or six for instructions and labels. Keep four for secondary marks that repeat other information.'))
}
const names=['Page title','Introduction','Section title','Body','Caption','Badge']
function typography(){
 const header='<header class="os-header"><h1 class="os-h1">Typography</h1><h2 class="os-h2">How to set a page title</h2></header>'
 return section('type-scale','Type scale','Unica 77 LL Regular for reading. Unica 77 Mono LL Regular for badges.',`<label for="tester" class="os-caption">Try your own words</label><input id="tester" class="textfield" placeholder="Interface" maxlength="100"><div>${Object.entries(tokens.type).map(([k,v],i)=>`<div class="typeRow"><div class="pair">${pair(names[i],v.size+' / '+v.leading+' · '+(v.tracking==='normal'?'0':v.tracking)+' tracking')}${copy('os-'+k,'Class')}</div><div class="os-${k} sample">Interface</div></div>`).join('')}</div>`+note('The first number sets the type size. The percentage sets the line height. Tracking adjusts the space between letters.'))+
 section('page-header','Page header','Pair a 52 px title with a 36 px introduction. Leave 4 px between them and omit the final full stop.',header+snippet(header,'PageHeader.tsx'))
}
function spacing(){
 return section('spacing','Spacing','Keep related lines close. Add space when the subject changes.',[['Caption pair',0],['Heading and introduction',4],['Icon to title',16],['Paragraphs',20],['Introduction to content',32],['Between sections',100]].map(([t,v])=>`<div class="dimension"><span class="meter"><i style="display:block;width:${v}%"></i></span><b>${v} px</b>${t}</div>`).join(''))+
 section('insets','Insets','An inset is the space from the edge of a panel to its content.',`<div class="os-grid">${['s','m','l','xl'].map((k,i)=>`<div><div class="shape" style="padding:var(--os-inset-${k});height:156px;border-radius:8px"><div>${tokens.properties['inset-'+k]}</div></div>${row(['Search results','Caption panels','Body panels','Page panels'][i],copy('var(--os-inset-'+k+')'))}</div>`).join('')}</div>`+note('A page panel can extend into the margin. Limit its inset to the available page padding so the text still lines up.'))+
 section('corners','Corners','Use the largest radius only on floating side panels and sheets.',`<div class="os-grid">${['s','m','l'].map((k,i)=>`<div><div class="specimen"><div class="round" style="border-radius:var(--os-radius-${k})"></div></div>${row(pair(tokens.properties['radius-'+k],['Buttons and inputs','Cards, chips and icon buttons','Side panels and sheets'][i]),copy('var(--os-radius-'+k+')'))}</div>`).join('')}</div>`)
}
function library(){
 return section('library','Library','Select an icon to copy its SVG drawing.',`<div class="stack"><input type="search" class="textfield" aria-label="Filter icons" placeholder="Find an icon" id="iconFilter"><div class="glyphs">${Object.keys(icons).map(k=>`<button class="glyph" aria-label="Copy ${k} SVG" data-copy="${esc(icon(k,24))}">${icon(k,24)}<span>${k}</span></button>`).join('')}</div><p id="noIcons" hidden>No icons found. Try “search” or “grid”.</p></div>`)+
 section('sizes','Sizes','Keep the drawing smaller than the button that contains it.',table(['Use','Drawing','Button'],[['Navigation and Ask','18 px','32 px'],['Copy and inline actions','14 px','24 px'],['Page preview','24 px','Inside card']])+note('Give each icon button a name that describes the action. Hide the drawing from screen readers when that name is already present.'))
}
function motion(){
 return section('transitions','Transitions','Play each example once. Reduced motion follows the device setting.',`<div class="stack">${[['Page entry','200 ms','Fade in without moving.'],['Section reveal','720 ms','Rise 10 px and fade in on first view.'],['Navigation','200 ms','Turn the arrow as the section opens.']].map(([t,v,d],i)=>`<div class="os-frame"><div class="os-stage"><div class="os-h3 demo">${i===2?icon('ChevronDown',28):'Interface'}</div></div><div class="os-caption-strip pair">${pair(t+' · '+v,d)}${button('Play','','data-play="'+i+'"')}</div></div>`).join('')}</div>`)+
 section('timing','Timing','Use the same easing curve for buttons, panels and page changes.',`<div class="art motion" style="display:grid;place-items:center;border-radius:8px;padding:24px">${curve()}</div>`+row('<code>'+tokens.extensions.ease+'</code>',copy(tokens.extensions.ease))+table(['Change','Duration'],[['Page edge fade','80 ms'],['Anchor link','120 ms'],['Navigation list opacity','160 ms'],['Controls and page entry','200 ms'],['Section reveal','720 ms']]))
}
function controls(){
 let buttons=button('Save','os-solid','data-demo="Saved"')+button('Preview','','data-demo="Preview opened"')+button('Cancel','os-ghost','data-demo="Cancelled"')+ib('demo','Download','Download design values')
 let chips=`<div class="os-row" data-os-choice role="group" aria-label="Asset type">${['All','Logos','Fonts'].map((k,i)=>`<button type="button" class="os-chip" value="${k}" aria-pressed="${!i}"><span>${k}</span></button>`).join('')}</div>`
 let statuses=['os-solid','','os-quiet','os-dashed'].map((c,i)=>`<span class="os-tag ${c}"><span>${['Approved','In review','Draft','Retired'][i]}</span></span>`).join('')
 let settings=`<div class="stack"><div class="os-setting">${pair('Appearance','Change the theme of this guide.')}${seg('Appearance',['Light','Dark'],dark?1:0)}</div><div class="os-setting">${pair('Layout guides','Show columns over the example below.')}${toggle('Layout guides',false)}</div></div>`
 return section('buttons','Buttons','Use a filled button for the main task, an outline for a second action and quiet text for the least important option.',example(buttons,'os-controls.ts')+note('Save, Preview and Cancel demonstrate feedback only. Download saves the design values.')+table(['State','Primary','Outline and quiet'],[['Default','Fill six, text one','Text six or five'],['Hover','Fill five, text one','Fill two, text six'],['Keyboard focus','2 px outline','2 px outline'],['Disabled','No action','No action']])+`<div class="os-row push">${button('Unavailable','','disabled')}<span class="os-muted">Disabled example</span></div>`+note('Text buttons are 32 px high with 12 px side padding and 4 px corners. Icon buttons are 32 px square with 8 px corners.'))+
 section('filters','Filters','Use a filled chip to show the active filter.',example(chips,'osChipClass')+'<p id="matches" aria-live="polite">3 assets · Symbol, Wordmark, Regular</p>')+
 section('status','Status','Use a 24 px label for a state. Always name the state in words.',example(statuses,'StatusPill.tsx'))+
 section('settings','Settings','Use a group for one choice among several. The selected option uses fill three and text six. Keep each option borderless, with no shadow or underline.',settings+`<div class="os-stage push" style="position:relative;border-radius:8px"><span class="os-h3">Layout preview</span><div hidden id="guides" style="position:absolute;inset:0 16px;background:repeating-linear-gradient(to right,currentColor 0 calc(16.6667% - 8px),transparent calc(16.6667% - 8px) 16.6667%);opacity:.1"></div></div>`+snippet(settings,'SettingRow.tsx · SegmentedControl.tsx · Toggle.tsx')+'<div class="push"><a href="#dials" class="os-btn">Compare six dial studies</a></div>')+
 section('copy','Copy','Use a 24 px action beside a value. Confirm success only after the clipboard updates.',example(['os-ghost','','os-solid'].map(c=>compact('Copy','Copy','data-copy="Interface"',c)).join(''),'CopyButton.tsx'))
}
const fileTable=()=>table(['File','Use','Save'],[['tokens.json','Design values','json'],['brandos.css','Styles','css'],['brandos.js','Controls','js']].map(([f,d,k])=>[f,d,compact('Save','Download',`aria-label="Save ${f}" data-file="${k}"`)]))
function panels(){
 let a=`<article class="os-panel">${icon('Target')}<div style="margin-top:16px">${pair('Clear space','Leave room around the mark.')}</div></article>`
 let b=`<article class="os-panel os-body">${pair('Minimum size','Choose the version that stays legible at the final size.')}</article>`
 let c=`<figure class="os-frame"><div class="os-stage" data-artwork><span style="font:400 84px/1 Georgia,serif;letter-spacing:-.06em">Ag</span></div><figcaption class="os-caption-strip">${pair('Georgia Regular','Example client typeface')}</figcaption></figure>`
 return section('text-panels','Text panels','Use 15 px text with a 24 px inset for a short note. Use 18 px text with a 32 px inset for a longer explanation.',a+snippet(a,'CaptionBento.tsx')+'<div class="push">'+b+snippet(b,'BodyBento.tsx')+'</div>')+
 section('specimen','Specimen','Keep client typography and colour on the stage. Return to Interface type in the caption.',c+snippet(c,'SpecimenCaption.tsx'))+
 section('search-result','Search result','Show a preview, title and short description. A folded corner marks a link to another page.',`<div class="os-grid">${result('type')}${result('colour')}</div>`+snippet(result('type'),'SearchResultCard.tsx'))+
 section('asset-table','Asset table','Align related files by column and keep the action in the same place on every row.',fileTable()+snippet(fileTable(),'OsTable.tsx'))
}
function layout(){
 const nav=`<div id="exampleNav" class="os-panel" style="padding:12px"><button type="button" class="os-nav" aria-expanded="true" aria-controls="children">${icon('Type')}Typography<span style="margin-left:auto">${icon('ChevronDown',14)}</span></button><div id="children" class="sub"><a href="#type/type-scale">Type scale</a><a href="#type/page-header">Page header</a></div><a href="#colour" class="os-nav">${icon('Droplet')}Colour</a></div>`
 return section('preview','Preview','Drag to resize the window. The drawing follows the original page rules.',`<div class="stack"><div class="pair">${seg('Window',['S','M','L','XL'],2)}<output for="width" id="measure" class="os-body"></output></div><input id="width" aria-label="Window width" type="range" min="320" max="2560" value="1440"><div id="liveframe"></div><div class="os-row"><span>Navigation</span>${toggle('Navigation')}<span>Ask</span>${toggle('Ask')}</div><div id="metrics" class="metrics"></div><p id="issue" class="os-muted"></p></div>`)+
 section('breakpoints','Breakpoints','Keep 16 px between columns. On phones and tablets, panels open over the page.',table(['Size','Width','Columns','Margin'],tokens.views.map(v=>[v.label,(v.min||0)+(v.max?'–'+v.max:'+'),v.columns,v.margin+' px']))+note('At 1024 px, navigation takes 300 px and Ask takes 350 px. At 1920 px these become 400 px and 450 px. A collapsed rail stays 58 px wide. Each panel sits 12 px from the edge.')+note('The original specifies a 1040 px maximum. Its desktop styles replace that limit with the width left after both panels. This preview follows the styles. The guide itself uses a wider reading area on laptops so examples stay easy to inspect.'))+
 section('navigation','Navigation','Open one group at a time. Indent the links within it. On desktop, collapsing the panel keeps the icons visible.',nav+snippet(nav,'Sidebar.tsx'))+
 section('search-panel','Search panel','Put search in the right panel. Show suggestions first, then matching pages and a clear empty state.',button('Search this guide','os-solid','data-do="search"','Search')+note('Press ⌘ K or Ctrl K to search. Escape closes the panel. This example searches only the guide.'))
}
function diagram(){
 const w=+$('#width').value,v=tokens.views.filter(x=>x.min<=w).at(-1),s=!v.nav,h=s?Math.min(760,w*1.5):Math.round(w*.55),n=$('[aria-label="Navigation"]')?.getAttribute('aria-checked')==='true',a=$('[aria-label="Ask"]')?.getAttribute('aria-checked')==='true'
 const nav=n?v.nav:58,l=s?0:nav+24,r=s||!a?0:v.ask+24,outer=s?w:w-v.nav-v.ask-48,reading=outer-v.margin*2,x=l+(w-l-r-reading)/2,y=s?97:88
 const rect=(x,y,w,h,fill='six',opacity=1,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--os-${fill})" opacity="${opacity}" rx="${r}"/>`
 let svg=rect(0,0,w,h,'one',1,16)
 function rail(x,b){
 let p=rect(x,12,b,h-24,'three',1,16)
 for(let i=0;i<7;i++)p+=rect(x+18,36+i*43,20,20,'five',.7,4)+(b>58?rect(x+54,42+i*43,(b-66)*(i%2?.66:.46),8,'five',.6,3):'')
 return p
 }
 if(!s)svg+=rail(12,nav)+(a?rail(w-r+12,v.ask):'')
 else svg+=rect(0,0,w,57,'three')+rect(20,20,96,14)+rect(w-40,20,18,14)
 const col=(reading-(v.columns-1)*16)/v.columns
 for(let i=0;i<v.columns;i++)svg+=rect(x+i*(col+16),y,col,h-y-40,'six',.08)
 svg+=rect(x,y,Math.min(reading,244),38)+rect(x,y+58,reading*(v.id==='xl'?.65:.94),18,'five')+rect(x,y+86,reading*.52,18,'five')
 for(let j=0;j<2;j++)svg+=rect(x+j*(reading/2+4),y+165,reading/2-4,Math.min(h-y-210,reading*.38),'six',.13,8)
 if(s&&(a||n))svg+=rect(0,57,w,h-57,'one')+rect(20,86,Math.min(w-40,240),24)+Array.from({length:6},(_,i)=>rect(20,151+42*i,(w-40)*(i%2?.35:.64),12,'five')).join('')
 $('#measure').textContent=v.name+' · '+w+' px'
 $$('[aria-label="Window"] button').forEach(b=>b.setAttribute('aria-pressed',String(b.value===v.label)))
 $('#liveframe').innerHTML=`<svg aria-label="${v.columns} columns at ${w} pixels" role="img" id="diagram" viewBox="0 0 ${w} ${h}" width="100%">${svg}</svg>`
 $('#metrics').innerHTML=[['Reading width',reading+' px'],['Columns',v.columns],['Margin',v.margin+' px'],['Navigation',s?n?'Sheet':'Closed':nav+' px'],['Ask',a?s?'Sheet':v.ask+' px':'Closed']].map(([k,f])=>pair(f,k)).join('')
 $('#issue').textContent=s?'The mobile header is 57 px high. Open one full-height sheet at a time.':outer>1040?'The original styles allow a '+outer+' px column before padding, beyond the stated 1040 px maximum.':reading<470?'Both side panels reserve space even when closed. At this width, stack dense content.':'The pale bars show the page grid. Closing a panel moves the grid without stretching it.'
}
const starter=DATA.example
function files(){
 return section('downloads','Downloads','Save the files in one folder. The example uses the styles and controls.',fileTable()+`<div class="push">${dl('html','Download example','os-solid')}</div>`)+
 section('getting-started','Getting started','Open the example in a browser. Switch between light and dark to check both palettes.',`<pre class="os-code">${esc(starter)}</pre>${copy(starter,'Copy example')}`+note('Component examples use the CSS classes in this kit. Connect save, navigation and download actions to your own content.'))+
 section('source-notes','Source notes','The system grew out of GO Design Lab’s BrandOS interface.',note('Unica 77 LL and Mono LL use licensed local installations. Other devices use the supplied system fallbacks.')+`<div class="os-row push"><a class="os-btn" href="${repository}">View on GitHub</a><a href="#agents" class="os-btn">Agent instructions</a></div>`)
}
function showPage(){
 const [k,id]=location.hash.slice(1).split('/')
 if((current==='media'&&k==='media'&&$('os-listen'))||(current==='dials'&&k==='dials'&&$('#compare'))){
   menu=asking=false;renderShell()
   if(id&&document.getElementById(id))document.getElementById(id).scrollIntoView()
   else window.scrollTo(0,0)
   return
 }
 current=Object.hasOwn(routes,k)?k:'home';menu=asking=manualClose=false
 renderShell()
 const [t,i,d]=routes[current]
 const render={home:atlas,media,dials,agents,type:typography,colour:colours,space:spacing,icons:library,motion,controls,panels,layout,files}[current]
 document.title=t+' · Interface Design System'
 $('#page').innerHTML=`<header><h1 class="os-h1">${current==='home'?'Interface Design System':t}</h1><p class="intro ${current==='home'?'os-h2':'os-h3'}">${d}</p>${current==='home'?'<div class="os-row"><a class="os-btn os-solid" href="#agents"><span>For agents</span></a><a class="os-btn" href="'+repository+'"><span>GitHub</span></a></div>':''}</header>${render()}`
 adjustTitle()
 if(current==='media')mountMedia()
 if(current==='dials')mountDials()
 if(current==='agents')mountAgents()
 if(current==='layout'){
 $('#width').oninput=()=>{if(+$('#width').value<1024)$$('#page .os-switch').forEach(b=>b.setAttribute('aria-checked','false'));diagram()};diagram()
 }
 if(current==='type')$('#tester').oninput=e=>$$('.sample').forEach(a=>a.textContent=e.target.value||'Interface')
 if(current==='icons')$('#iconFilter').oninput=e=>{$$('.glyph').forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(e.target.value.toLowerCase().trim()));$('#noIcons').hidden=!!$('.glyph:not([hidden])')}
 $('main').focus({preventScroll:true})
 if(id&&document.getElementById(id))document.getElementById(id).scrollIntoView()
 else window.scrollTo(0,0)
}
function notice(s){clearTimeout(timer);$('#notice').textContent=s;timer=setTimeout(()=>$('#notice').textContent='',2100)}
async function clipboard(value){
 try{await navigator.clipboard.writeText(value);notice('Copied')}
 catch{const e=document.createElement('textarea');e.value=value;document.body.append(e);e.select();const ok=document.execCommand('copy');e.remove();if(ok)notice('Copied');else prompt('Select and copy',value)}
}
function download(k){
 const [name,data]={rules:['AGENTS.md',DATA.rules],audit:['audit.js',DATA.audit],css:['brandos.css',sheet],js:['brandos.js',scriptText],json:['tokens.json',JSON.stringify(tokens,null,2)],html:['example.html',starter]}[k]
 const el=document.createElement('a');el.download=name;el.href=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}));document.body.append(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(el.href),2000)
}
function theme(on){
 dark=on;document.documentElement.classList.toggle('dark',dark);renderShell()
 $$('[aria-label="Appearance"] button').forEach(b=>b.setAttribute('aria-pressed',String(b.value===(dark?'Dark':'Light'))))
}
function closePanel(){asking=menu=false;renderShell();$(mobile.matches?'#mobile [data-do=menu]':'#utilities [data-do=search]').focus()}
document.addEventListener('os-change',e=>{
 let b=e.target,g=b.parentElement.ariaLabel
 if(g==='Appearance')theme(b.value==='Dark')
 if(g==='Asset type')$('#matches').textContent={All:'3 assets · Symbol, Wordmark, Regular',Logos:'2 logos · Symbol, Wordmark',Fonts:'1 font · Regular'}[b.value]
 if(b.ariaLabel==='Layout guides')$('#guides').hidden=!e.detail.selected
 if(current==='layout'){
 if(g==='Window'){
 $('#width').value={S:390,M:820,L:1440,XL:1920}[b.value]
 $$('#page .os-switch').forEach(x=>x.setAttribute('aria-checked',String(+$('#width').value>=1024)))
 }else if(+$('#width').value<1024&&e.detail.selected)$$('#page .os-switch').filter(x=>x!==b).forEach(x=>x.setAttribute('aria-checked','false'))
 diagram()
 }
})
document.addEventListener('click',e=>{
 let link=e.target.closest('a[href^="#"]')
 if(link&&link.hash===location.hash){
 e.preventDefault()
 if(link.matches('nav .os-nav')&&!mobile.matches&&!collapsed&&routes[current][3].length&&!asking){manualClose=!manualClose;renderShell();$('nav [aria-current]').focus()}else showPage()
 return
 }
 let b=e.target.closest('button')
 if(!b)return
 const {do:action,copy,file,play,demo}=b.dataset
 if(copy)clipboard(copy)
 if(file)download(file)
 if(demo)notice('Example · '+demo)
 if(play!==undefined){
 let el=b.closest('.os-frame').querySelector('.demo')
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){notice('Reduced motion is on');return}
 const frames=[[{opacity:0},{opacity:1}],[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],[{transform:'rotate(0deg)'},{transform:'rotate(180deg)'}]][play]
 el.getAnimations().forEach(x=>x.cancel())
 if(play==='2'){if(el.dataset.flipped==='yes'){frames.reverse();el.dataset.flipped='no'}else el.dataset.flipped='yes'}
 el.animate(frames,{duration:play==='1'?720:200,easing:tokens.extensions.ease,fill:'forwards'})
 }
 if(b.matches('#exampleNav button')){let x=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',String(!x));$('#children').hidden=x;b.lastElementChild.style.transform=x?'':'rotate(180deg)'}
 if(action==='search')search()
 if(action==='demo')download('json')
 if(action==='menu'){if(menu||asking)closePanel();else{menu=true;renderShell();$('nav a').focus()}}
 if(action==='collapse'){collapsed=!collapsed;renderShell();$('[data-do=collapse]').focus()}
 if(action==='close')closePanel()
 if(action==='theme'){theme(!dark);$(mobile.matches?'#mobile [data-do=theme]':'#utilities [data-do=theme]').focus()}
})
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();asking?closePanel():search()}
 if(e.key==='Escape'&&(menu||asking))closePanel()
})
mobile.onchange=()=>{menu=false;renderShell()}
function adjustTitle(){
 const tight=$('main').clientWidth<=570
 $('#page>header h1').className=tight?'os-h2':'os-h1'
 $('#page>header .intro').className='intro '+(current==='home'&&!tight?'os-h2':'os-h3')
}
new ResizeObserver(adjustTitle).observe($('main'))
window.onhashchange=showPage
showPage()
