const fs=require('fs'),read=n=>fs.readFileSync(n,'utf8')
const flight=read('flight.html').replace('<script src="../three.min.js"></script>','<script src="../three.min.js"></script>')
.replace('<nav>','<div id="ribbon"></div><nav>')
.replace('</style>',`#courses{margin:0 auto 12px;display:flex;gap:6px;justify-content:center}
#courses[hidden]{display:none}
#courses button{padding:6px 13px;margin:0;font:15px KaiTi;letter-spacing:.04em;background:#16344399}
#courses button.active{color:#ffdf92;border-color:#ffdf92;background:#163443de}
@media(max-width:450px){#courses button{font-size:13px;padding:7px}}
#ribbon{position:fixed;left:50%;top:15%;transform:translateX(-50%);white-space:nowrap;background:#163443a6;padding:9px 17px;border-radius:24px;color:#ffedc5;font-size:16px}
@media(max-width:720px){#ribbon{font-size:13px;top:16%}header{display:none}#center{white-space:normal;width:90%}nav{top:4%}}
</style>`)
.replace('let last=performance.now()',()=>read('challenge.js')+'\nlet last=performance.now()')
.replace('if(flying)fly(dt);','if(flying)fly(dt);challenge(dt);')
.replace('onkeydown=e=>{','onkeydown=e=>{if(won&&paused)return;')
.replace('if(!flying||paused)return play()','if(!flying||paused)return play()')
fs.writeFileSync('index.html',flight)
const html=flight.replace('<script src="../three.min.js"></script>',()=>'<script>'+read('../three.min.js')+'</script>')
fs.writeFileSync('../丹羽飞行-挑战版.html',html+'\n<!--'+read('../three.LICENSE')+'-->')
