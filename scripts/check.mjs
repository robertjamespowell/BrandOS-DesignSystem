import {build} from './build.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(p,'utf8')
const css=read('brandos.css'),t=JSON.parse(read('tokens.json'))
assert.equal(read('index.html')===build(),true,'Guide is stale. Run node scripts/build.mjs')
const roles=['h1','h2','h3','body','caption','badge']
assert.deepEqual(Object.keys(t.type),roles)
for (const [i,key] of roles.entries()){
 const size=[52,36,22,18,15,10][i]+'px', leading=[120,120,120,140,140,120][i]+'%',tracking=['-0.025em','-0.015em','-0.01em','normal','normal','1px'][i],face=i===5?'mono':'sans',transform=i===5?'uppercase':'none'
 assert.deepEqual(t.type[key],{size,leading,tracking,face,weight:400,case:transform})
 assert.equal(t.properties['text-'+key],size)
 assert(css.includes(`--os-text-${key}: ${size};`))
 assert(css.includes(`.os-${key} { font: 400 var(--os-text-${key})/${leading} var(--os-font-${face}); letter-spacing: ${tracking}; text-transform: ${transform}; }`))
}
for(const [mode,steps] of Object.entries(t.colours))for(const [key,value] of Object.entries(steps))assert(css.includes(`--os--${mode}--${key}: ${value};`))
for(const f of ['guide/layout.css','guide/dials.css','guide/dials.js','guide/app.js','guide/media.js','guide/agents.js','tool.html','example.html']){
 const src=read(f).replace(/\.art\.type\{[^}]*\}/g,'').replace(/<div class="os-stage" data-artwork>.*?<\/div>/g,'')
 assert.doesNotMatch(src,/(?:font(?:-size|-weight|-family|-style)?|letter-spacing|--os-text-[\w-]+)\s*:(?!inherit\b)/i,'Custom interface type in '+f)
}
// Applications may arrange controls but must not override the shared definitions.
for (const file of ['tool.html','example.html','guide/dials.css','guide/layout.css']){
 const source=read(file)
 const local=file.endsWith('.css')?source:[...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join('\n')
 assert.doesNotMatch(local,/\.os-segment\b|--os-[\w-]+\s*:/,'Local segmented control override or token definition in '+file)
}
assert.doesNotMatch(css,/font(?:-size)?\s*:[^;{}]*\d(?:px|rem|em|vw)/i)
assert.doesNotMatch(read('index.html'),/file:\/\/|\/Users\/|data:font|PRIVATE KEY/)
console.log('Verified the six type roles, theme values, examples and generated guide.')
