// Run from 丹羽. Only the static web root may be uploaded to TapTap.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const root=path.resolve(__dirname,'..')
const read=file=>fs.readFileSync(path.join(root,file),'utf8')
const preview=process.argv.includes('--preview')
const ids={}
if(!preview){
 const exported=read('.taptap/constants.js')
 for(const {display_id,icon_file} of require('./achievements.json').achievements){
  if(!/^[a-z0-9_]+$/.test(display_id)||!new RegExp('["\x27]'+display_id+'["\x27]').test(exported))throw Error('TapTap 未导出 '+display_id)
  ids[path.basename(icon_file,'.png')]=display_id
 }
}
const bridge=read('tap/bridge.js').replace('/* @achievements */{}',()=>JSON.stringify(ids))
new vm.Script(bridge)
const src=read('../海未平.html')
const end=src.lastIndexOf('</script></html>')
if(end<0||src.includes('<script src='))throw Error('请先构建单文件游戏')
const html=src.slice(0,end).replace('<html ','<html data-taptap ').replace('<head>','<head><link rel="icon" href="data:,">').replace('</style>',()=>read('tap/bridge.css')+'\n</style>')+'\n;'+bridge+'\n'+src.slice(end)
const out=path.join(root,'.taptap',preview?'web-preview':'h5')
fs.mkdirSync(out,{recursive:true})
if(fs.readdirSync(out).some(n=>n!=='index.html'))throw Error('请检查发行目录中的额外文件')
fs.writeFileSync(path.join(out,'index.html'),html)
console.log(out,Buffer.byteLength(html),'bytes',preview?'本地预览，成就尚未绑定':'已校验五项成就')
