// The editable source is src/ + bird.js. Build locally, without network access.
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm')
function read(name){return fs.readFileSync(path.join(__dirname,name),'utf8').replace(/^\uFEFF/,'')}
const film=['ink','fledgling','liner','crane','ocean','girl','fold','dive','seaeye','breach','film']
const sections=['world','model','game','input','flight','pose','camera','shore','coast','lanterns','places','dye','journal','skip','water','companions','atlas','hearth','ocean','ridge','migration','voyage','logbook','weather','air','music','chart','archive','pack','papersea','encounters','relay','studio','plumage','yard','trails','soar','shoals','foot','garden','climate','wonders','craft','habitat','story','horizon','prologue','tideland','sandwalk','seascape','stonework','seachart','crosswind','passage','inlet','baylife','silver','reedbed','bend','watchbird','echoes','pool','deep','frame']
sections.splice(sections.indexOf('frame'),0,'guide','geeseflight','learnwind','flyway','port','return','greeting','keeps','shorestory')
const code=sections.map(name=>'// '+name+'\n'+read('src/'+name+'.js')).join('\n').replace('// @bird',()=>read('bird.js'))
 .replace('// @film',()=>film.map(n=>read('src/prologue/'+n+'.js')).join('\n'))
 .replace('@foley-mp3',()=>fs.readFileSync(path.join(__dirname,'src/prologue/foley.mp3')).toString('base64'))
 .replace('@tide-mp3',()=>fs.readFileSync(path.join(__dirname,'src/tide.mp3')).toString('base64'))
new vm.Script(code,{filename:'海未平.js'})
const tag='<script src="../three.min.js"></script>'
const styles=['style','pack','encounters','studio','yard','atlas','log','touch','chart','guide','port'].map(name=>read('src/'+name+'.css')).join('\n')
const doc=read('src/page.html').replace('/* @styles */',()=>styles)+'\n'+tag+'\n<script>\n'+code+'\n</script></html>\n'
fs.writeFileSync(path.join(__dirname,'index.html'),doc)
module.exports={doc,tag,read}
