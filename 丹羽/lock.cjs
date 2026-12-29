module.exports=x=>{
 function cut(a,b,s){let i=x.indexOf(a),j=x.indexOf(b,i);if(i<0||j<0)throw Error(a);x=x.slice(0,i)+s+x.slice(j)}
 cut('let mx=', 'const clamp=',`
let look=null,az=0,el=0,zoom=1,rollInput=0,locked=false
const mouseMode=()=>matchMedia('(any-pointer:fine)').matches
function resetLook(){az=el=0;zoom=1}
function stopInput(){keys={};drag=look=null;rollInput=0}
const fallback=$('fallback'),normalHint=$('hint').textContent
let manual=false,pending=false,attempt=0,rollVelocity=0,tailBank=0,posePitch=0,wingLoad=.18
let previewBlocked=false,touchInput=false,usesPromise=false
document.addEventListener('pointerdown',e=>{touchInput=e.pointerType==='touch'},true)
document.addEventListener('keydown',()=>{touchInput=false},true)
function previewNotice(){
 start.hidden=true
 fallback.hidden=false
 fallback.textContent='预览中拖动飞行'
 msg.textContent='预览限制了鼠标锁定，请从文件夹用 Edge 或 Chrome 打开游戏'
}
fallback.onclick=()=>{manual=true;play()}
function lockFailed(error){
 if(!pending||document.pointerLockElement===canvas)return
 pending=false
 if(paused)return
 console.warn('Pointer lock unavailable',error)
 pause()
 const detail=String(error?.message||'')
 previewBlocked=/allow-pointer-lock|sandboxed/i.test(detail)
 if(previewBlocked)return previewNotice()
 if(/immediately after|cooldown/i.test(detail))msg.textContent='刚刚解锁，请稍等两秒再点重试'
 else if(error?.name==='NotSupportedError')msg.textContent='此窗口不支持鼠标锁定，请用独立浏览器打开'
 else if(window!==window.top)msg.textContent='嵌入窗口未能锁定，请从文件夹用浏览器打开游戏'
 else if(!document.hasFocus())msg.textContent='请切回游戏窗口，点击重试锁定'
 else msg.textContent='锁定失败（'+(error?.name||'pointerlockerror')+'），请点击重试'
 msg.title=detail
 start.textContent='重试锁定'
 fallback.hidden=false
}
function lock(){
 fallback.hidden=true
 $('hint').textContent=manual?normalHint.replace('鼠标瞄准','左键拖动').replace('Esc 解锁','Esc 暂停'):normalHint
 if(manual||touchInput||document.pointerLockElement===canvas||pending)return
 if(previewBlocked){pause();previewNotice();return}
 usesPromise=false
 pending=true
 const id=++attempt
 if(!canvas.requestPointerLock)return lockFailed({name:'NotSupportedError'})
 try{
  const result=canvas.requestPointerLock()
  usesPromise=typeof result?.catch==='function'
  if(usesPromise)result.catch(e=>{if(id===attempt)lockFailed(e)})
 }catch(e){lockFailed(e)}
}
document.addEventListener('pointerlockchange',()=>{
 let was=locked;locked=document.pointerLockElement===canvas
 if(locked){pending=false;if(paused||manual)document.exitPointerLock()}
 if(was&&!locked&&!paused&&!manual)pause()
})
document.addEventListener('pointerlockerror',e=>{if(!usesPromise)lockFailed(e)})
const sensitivity=.00185
function turn(dx,dy){
 yaw-=dx*sensitivity
 tilt=max(-.97,min(.97,tilt-dy*sensitivity))
 rollInput+=dx
}
document.addEventListener('mousemove',e=>{
 if(flying&&!paused&&document.pointerLockElement===canvas)turn(e.movementX,e.movementY)
})
onblur=()=>{stopInput();if(flying&&!paused&&!pending)pause()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&flying&&!paused)pause()})
document.addEventListener('contextmenu',e=>e.preventDefault())
document.addEventListener('mousedown',e=>{
 if(e.button!==2)return
 e.preventDefault()
 if(flying&&!pending)pause()
})
canvas.onwheel=e=>{
 if(first)return
 e.preventDefault()
 zoom=min(2.4,max(.63,zoom*Math.exp(e.deltaY*(e.deltaMode? .035:.001))))
}
canvas.onpointerdown=e=>{
 if(e.button===2)return
 if(!flying){play();return}
 if(!paused&&!manual&&e.pointerType==='mouse'){if(!locked&&!pending)lock();return}
 look={id:e.pointerId,x:e.clientX,y:e.clientY}
 canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
 if(look?.id!==e.pointerId)return
 const dx=e.clientX-look.x,dy=e.clientY-look.y
 if(paused){az-=dx*.005;el=min(1.1,max(-1.3,el-dy*.005))}
 else {const scale=e.pointerType==='mouse'?1:2.65;turn(dx*scale,dy*scale)}
 look.x=e.clientX;look.y=e.clientY
}
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>look=null
`)
 cut(' let steer=', ' speed=min',`
 let steer=+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0)
 let lift=+(keys.ArrowUp||0)-(keys.ArrowDown||0)
 yaw-=steer*1.18*dt
 tilt=max(-.97,min(.97,tilt+lift*dt))
 // Banking is cosmetic. Only fresh input can rotate the flight vector.
 const rate=steer*1.18+rollInput*sensitivity/max(.005,dt)
 const target=Math.tanh(rate*.87)
 // Analytical spring response keeps the roll continuous across short mouse bursts.
 const omega=target*bank<0||Math.abs(target)>Math.abs(bank)?14:8.5
 const offset=bank-target, velocity=rollVelocity+omega*offset, decay=exp(-omega*dt)
 bank=target+(offset+velocity*dt)*decay
 rollVelocity=(rollVelocity-omega*velocity*dt)*decay
 tailBank+=(bank-tailBank)*(1-exp(-8*dt))
 posePitch+=(tilt-posePitch)*(1-exp(-13*dt))
 rollInput=0
`)
 cut(' pos.x-=sin(yaw)', ' if(pos.y<2.7',`
 const travel=speed*dt
 pos.x-=sin(yaw)*cos(tilt)*travel;pos.z-=cos(yaw)*cos(tilt)*travel
 pos.y=min(64,max(1.55,pos.y+sin(tilt)*travel))
 if((pos.y===1.55&&tilt<0)||(pos.y===64&&tilt>0))tilt=0
`)
 cut('function updateCamera(dt)', 'function frame(now)',`
function updateCamera(dt){
 orbit+=((keys.KeyC&&!first?1:0)-orbit)*(1-exp(-5*dt))
 let angle=yaw+az+(first?0:orbit*1.38)
 if(first){
  cam.position.copy(pos).add(V(-.91*sin(yaw)*cos(tilt),.5+.91*sin(tilt),-.91*cos(yaw)*cos(tilt)))
  cam.position.y=max(1.32,cam.position.y)
  cam.rotation.set(max(-1.52,min(1.52,tilt+el)),angle,-bank*.12,'YXZ')
 }else{
  let radius=max(9.6,6.9/cam.aspect)*(1-.29*orbit)*zoom
  let pitch=flying?tilt*(1-orbit)*cos(az):-.212
  let elevation=min(1.45,max(Math.asin(max(-.99,(1.38-pos.y)/radius)),.135-pitch-el))
  let back=radius*cos(elevation)
  cam.position.copy(pos).add(V(sin(angle)*back,radius*sin(elevation),cos(angle)*back))
  cam.rotation.set(.135-elevation,angle,-bank*.075,'YXZ')
 }
}
`)
 x=x.replace('展翅</button>','展翅</button><button id="fallback" hidden>拖动飞行</button>')
 .replace('</style>', '#center{max-width:92vw;white-space:normal}#msg{overflow-wrap:anywhere}#center button{padding:8px 22px}#fallback[hidden]{display:none}</style>')
 .replace('start.onclick=play;', "start.onclick=()=>{manual=false;play()};")
 .replace("start.textContent='继续'", "start.textContent=manual?'继续拖动':'继续';fallback.hidden=!manual;if(manual){start.textContent='重试锁定';fallback.textContent='继续拖动'};if(previewBlocked){start.hidden=true;fallback.hidden=false;fallback.textContent='继续拖动'}")

 .replace('if(paused){updateCamera','if(paused||pending){updateCamera')
 .replace('let urge=boost||tilt>.11?1:.055+.87*Math.pow(max(0,cos(t*1.09-2.45)),2)', 'let urge=max(boost?1:0,min(1,max(0,tilt*3.5)),.055+.84*Math.pow(max(0,cos(t*1.09-2.45)),2),.38*Math.abs(bank))')
 .replace('beat+=dt*(6.12+effort*2.95)','wingLoad+=(effort-wingLoad)*(1-exp(-9*dt));beat+=dt*(5.65+wingLoad*2.84)')
 .replace('tilt*.86+.045*effort*cos(phase),-.085*bank,-bank*.89','posePitch*.91+.034*wingLoad*cos(phase),.082*tailBank,-bank*.85')
 .replace("'ZXY'","'XZY'")
 .replace('-.123*effort*sin(phase-.47)','-.098*wingLoad*sin(phase-.47)')
 .replace('-.38*tilt','-.38*posePitch')
 .replace('s*bank*.11','s*bank*.072')
 .replace('.41*effort*sin(phase-1.18)', '.41*wingLoad*sin(phase-1.05)')
 .replace('tail.rotation.y=bank*.31','tail.rotation.z=s*.025-.14*(bank-tailBank);tail.rotation.y=tailBank*.31')
 return x.replace("function play(){","function play(){az=el=0;look=null;").replace("textContent='暂停'}","textContent='暂停';lock()}").replace("paused=true;$","paused=true;pending=false;attempt++;if(document.pointerLockElement===canvas)document.exitPointerLock();$").replace("if(e.code==='Escape'||e.code==='KeyP')pause()","if(e.code==='KeyP'||(e.code==='Escape'&&flying&&!paused))pause()").replace('鼠标控向　W 加速　S 减速　空格投石　右键暂停　左键环视　H 隐藏','鼠标瞄准　W 加速　S 减速　空格投石　右键暂停　V 视角　Esc 解锁').replace('长夜将尽，海仍无涯','点击展翅锁定鼠标 · Esc 释放').replace('width:6vmin;height:6vmin','width:14px;height:14px').replace("+' 石';start", "+' 石　·　拖动环视';start")
}
