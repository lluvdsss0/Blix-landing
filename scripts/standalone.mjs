import {readFileSync, readdirSync, writeFileSync, mkdirSync} from 'node:fs'
import {join, extname, dirname} from 'node:path'
import {build} from 'esbuild'

const pages = process.argv[2] === '--pages'
const output = pages ? 'index.html' : process.argv[2] || 'Blix.html'
const types={'.mp4':'video/mp4','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'}
const media={}
// The masked exports are kept in the source archive, but the page only
// needs the clean originals and the new procedural dot pattern.
const sourceOnly=/^(?:friends[0-3]|deck-mask|sky|light|last-light|last-mask|blue|ink|lime)\.svg$/
for(const name of readdirSync('public/assets')){
  const type=types[extname(name)]
  if(!type||sourceOnly.test(name))continue
  media[name]=pages?'./public/assets/'+name:'data:'+type+';base64,'+readFileSync(join('public/assets',name)).toString('base64')
}
const cssFiles=readdirSync('dist/client/assets').filter(name=>name.endsWith('.css'))
if(cssFiles.length!==1)throw Error('Сначала выполни npm run build')
const css=readFileSync(join('dist/client/assets',cssFiles[0]),'utf8')
  .replace(/url\(["']?\/assets\/([^)"']+)["']?\)/g,(_,name)=>'url("'+media[name]+'")')

const result=await build({
  entryPoints:['src/main.jsx'],bundle:true,format:'iife',jsx:'automatic',write:false,platform:'browser',minify:true,
  target:['chrome99','safari15.4','firefox115'],loader:{'.css':'empty','.svg':'dataurl'},define:{'process.env.NODE_ENV':'"production"'},
  plugins:[{name:'embed',setup(b){
    b.onLoad({filter:/common\.jsx$/},args=>{
      const code=readFileSync(args.path,'utf8').replace("file => './assets/' + file","file => globalThis.blixFiles[file]")
      return {contents:code,loader:'jsx'}
    })
  }}]
})
const js=result.outputFiles[0].text
if(!js.includes('blixFiles['))throw Error('Не найдена функция подключения медиа')
for(const name of Object.keys(media)){
  if(name.endsWith('.woff2')||name==='blix-mark.svg')delete media[name]
}
const icon=readFileSync('public/assets/blix-mark.svg','base64')
const header=readFileSync('index.html','utf8').split('<link rel="icon"')[0]
const html=header+'<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,'+icon+'">'+
  '<title>Blix — Играй и разбирайся в сложном материале</title><style>'+css+'</style></head>\n'+
  '<body data-blix-release><div id="root"></div>\n<script>globalThis.blixFiles='+JSON.stringify(media)+';\n'+
  js.replace(/<\/script/gi,'<\\/script')+'</script></body></html>'
mkdirSync(dirname(output),{recursive:true})
writeFileSync(output,html)
console.log(output,Buffer.byteLength(html),'bytes')
