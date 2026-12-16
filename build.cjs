const {readFileSync:read, writeFileSync:write, readdirSync:ls} = require('node:fs')
const txt = f=>read(f,'utf8')
const letter=txt('letter.txt').replaceAll('\r\n','\n').replace(/\n+$/, '')
const ps=letter.split('\n\n')
if(!letter)throw new Error('The letter is empty')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const html=ps.map((p,i)=>'<p'+(i===0?' tabindex="-1" id="hello"':'')+'>'+esc(p)+'</p>').join('\n\n')
const fonts={nunito:'200 1000',caveat:'400 700',lora:'400 700',pacifico:'400'}
const style=txt('style.css')
let licenses='',fontsCSS=''
for(const [font,weights] of Object.entries(fonts)){
  if(!style.includes(font))continue
  const dir='fonts/'+ls('fonts').find(f=>f.endsWith('-'+font))
  const fn=ls(dir+'/files').find(f=>f.endsWith('-latin-'+(weights.includes(' ')?'wght':'400')+'-normal.woff2'))
  fontsCSS+='@font-face{font-family:'+font+';font-style:normal;font-weight:'+weights+';font-display:swap;src:url(data:font/woff2;base64,'+read(dir+'/files/'+fn).toString('base64')+') format("woff2")}\n'
  licenses+='\n'+font+'\n'+txt(dir+'/LICENSE')+'\n'
}
let page=txt('page.html').replace('%%LETTER%%',()=>html)
  .replace('%%CSS%%',()=>fontsCSS+style).replace('%%JS%%',()=>txt('scene.js')).replace('%%LICENSE%%',()=>licenses.replaceAll('--','—'))
  .replace(/@@(\w+)@@/g,(_,name)=>'data:image/webp;base64,'+read('assets/'+name+'.webp').toString('base64'))
if(page.includes("%%")) throw new Error("Marker left over")
write('index.html',page)
console.log(Buffer.byteLength(page)+' bytes')
