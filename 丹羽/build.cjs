const {doc,tag,read}=require('./make.cjs')
const standalone=doc.replace(tag,()=>'<script>\n'+read('../three.min.js')+'\n</script>')+'\n<!--\n'+read('../three.LICENSE')+'\n-->\n'
require('node:fs').writeFileSync(require('node:path').join(__dirname,'精卫填海-丹羽.html'),standalone)
