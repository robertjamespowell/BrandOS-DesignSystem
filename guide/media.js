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
 const groups=[['Foundations',[['Typography','type'],['Colour','colour'],['Icons','icons']]],['Controls',[['Buttons','controls/buttons'],['Fill','controls/fill'],['Media','controls/media']]],['Layout',[['Preview','layout'],['Panels','panels']]]]
 const nav=`<os-top-nav aria-label="Example navigation"><a href="#home">Index</a>
 <div class="os-nav-strip">${groups.map(([name,links],i)=>`<details><summary ${i===1?'aria-current="page"':''}>${name}</summary><div class="os-pop"><div>${links.map(([label,url])=>`<a href="#${url}">${label}</a>`).join('')}</div></div></details>`).join('')}</div>
 <a href="#files">Files</a></os-top-nav>`
 const listen='<os-listen src="reading.mp3" duration="42"><blockquote>Your transcript</blockquote></os-listen>'
 const slides='<os-slideshow aria-label="Gallery"><img src="first.jpg" alt="First view"><img src="second.jpg" alt="Second view"></os-slideshow>'
 return section('media','Media controls','',`<div class="media-samples">
   <div id="navigation">${nav}</div>
   <div id="listen"><os-listen duration="42" src="data:audio/mpeg;base64,${DATA.recording}"><blockquote>${verse}</blockquote></os-listen></div>
   <os-slideshow id="slideshow" aria-label="Slideshow controls">${'<span aria-hidden="true"></span>'.repeat(6)}</os-slideshow>
 </div>
 <p class="note">Play the recording and scroll down to dock the player.</p>
 <details><summary>Code and credits</summary>
 <div class="stack">${[['Top navigation',nav],['Listen',listen],['Slideshow',slides]].map(([title,code])=>`<div><div class="pair">${title}${copy(code,'Copy HTML')}</div><pre class="os-code">${esc(code.replaceAll('><','>\n<'))}</pre></div>`).join('')}</div>
 <p class="note">Inspired by <a href="https://mouthwash.studio/research/geometric-behaviors/">Mouthwash Studio</a>.</p>
 <p class="note"><a href="https://commons.wikimedia.org/wiki/File:Percy_Shellys_Ozymandias.ogg">Ozymandias read by Neil Carmichael</a>, via Wikimedia Commons. Original MP3 under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p></details>`)
}
