const {doc,tag,read}=require('./make.cjs')
const standalone=doc.replace(tag,()=>'<script>\n'+read('../three.min.js')+'\n</script>')+'\n<!--\n'+read('../three.LICENSE')+'\n-->\n'
const fs=require('node:fs'),path=require('node:path')
// The old entry stays playable so browser saves and pinned shortcuts keep working.
for(const entry of ['../海未平.html','精卫填海-丹羽.html']){
 fs.writeFileSync(path.resolve(__dirname,entry),standalone)
}
