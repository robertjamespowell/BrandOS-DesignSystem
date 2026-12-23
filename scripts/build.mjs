import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
const read=name=>fs.readFileSync(new URL('../'+name,import.meta.url),'utf8')
export function build(){
 const icons=Object.fromEntries(fs.readdirSync(new URL('../icons/',import.meta.url)).filter(n=>n.endsWith('.svg')).sort().map(n=>[n.slice(0,-4),read('icons/'+n).trim().replace(/^<svg[^>]*>|<\/svg>$/g,'')]))
 const data={recording:fs.readFileSync(new URL('../guide/reading.mp3',import.meta.url)).toString('base64'),icons,tokens:JSON.parse(read('tokens.json')),sheet:read('brandos.css'),scriptText:read('brandos.js'),rules:read('AGENTS.md'),audit:read('audit.js'),tool:read('tool.html'),example:read('example.html')}
 const js=[data.scriptText,data.audit,read('guide/agents.js'),read('guide/media.js'),read('guide/dials.js'),read('guide/app.js')].join('\n')
 new Function(js)
 return read('guide/page.html').replace('/*CSS*/',()=>data.sheet+read('guide/layout.css')+read('guide/dials.css')).replace('/*DATA*/',()=> 'const DATA='+JSON.stringify(data).replaceAll('<','\\u003c')+';').replace('/*JS*/',()=>js)
}
if(process.argv[1]===fileURLToPath(import.meta.url))fs.writeFileSync(new URL('../index.html',import.meta.url),build())
