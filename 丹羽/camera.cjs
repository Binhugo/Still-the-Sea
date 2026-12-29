module.exports=x=>{
function change(a,b,s){const i=x.indexOf(a),j=x.indexOf(b,i);if(i<0||j<0)throw Error(a);x=x.slice(0,i)+s+x.slice(j)}
change('onblur=', 'const clamp=',`
const canvas=r.domElement
let look=null,az=0,el=0,zoom=1
function resetLook(){az=el=0;zoom=1}
function stopInput(){keys={};drag=look=null;canvas.style.cursor='grab'}
stopInput()
onblur=()=>{stopInput();if(flying&&!paused)pause()}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.ondblclick=resetLook
canvas.onwheel=e=>{
 if(first)return
 e.preventDefault()
 zoom=min(2.4,max(.63,zoom*Math.exp(e.deltaY*(e.deltaMode? .035:.001))))
}
canvas.onpointerdown=e=>{
 if(look||drag)return
 let mouse=e.pointerType==='mouse'
 if(mouse&&e.button===0){
  look={id:e.pointerId,x:e.clientX,y:e.clientY}
  canvas.style.cursor='grabbing'
 }else if(!paused&&(!mouse||e.button===2)){
  if(!flying)play()
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:0,b:0}
 }else return
 canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
 if(look?.id===e.pointerId){
  let k=PI/max(320,innerHeight*.85)
  az-=(e.clientX-look.x)*k
  el=min(first?1.55:1.04,max(first?-1.29:-1.58,el-(e.clientY-look.y)*k))
  look.x=e.clientX;look.y=e.clientY
 }else if(drag?.id===e.pointerId){
  drag.a=(e.clientX-drag.x)/85;drag.b=(drag.y-e.clientY)/85
 }
}
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{
 if(look?.id===e.pointerId){look=null;canvas.style.cursor='grab'}
 if(drag?.id===e.pointerId)drag=null
}
`)
change(' let back=first',' state.textContent',`
 updateCamera(dt)
`)
x=x.replace('function frame(now)',`
function updateCamera(dt){
 orbit+=((keys.KeyC&&!first?1:0)-orbit)*(1-exp(-4*dt))
 let angle=yaw+az+(first?0:orbit*1.38)
 if(first){
  cam.position.copy(pos).add(V(-.91*sin(yaw),.5,-.91*cos(yaw)))
  cam.rotation.set(min(1.52,max(-1.52,el-.19+tilt*.38)),angle,-bank*.31,'YXZ')
 }else{
  let radius=max(9.6,6.9/cam.aspect)*(1-.29*orbit)*zoom*Math.hypot(1,.336)
  let elevation=max(Math.asin(max(-.99,(1.38-pos.y)/radius)),Math.atan(.336)-el)
  let back=radius*cos(elevation)
  cam.position.copy(pos).add(V(sin(angle)*back,radius*sin(elevation),cos(angle)*back))
  cam.rotation.set(-elevation+.112+tilt*.38*(1-orbit)*cos(az),angle,-bank*.095,'YXZ')
 }
}
function frame(now)`).replace('last=now;if(paused)return','last=now;if(paused){updateCamera(dt);r.render(scene,cam);return}')
return x.replace('function view(){','function view(){resetLook();').replace('paused=true;center','paused=true;stopInput();center').replace("if(e.code==='KeyV')view()", "if(e.code==='KeyV')view();if(e.code==='KeyR')resetLook()").replace('W 升　S 降　A D 转向　Shift 振翅　空格 投石　C 侧看　H 隐藏','左键环视　滚轮缩放　双击回正　WASD 飞行　Shift 振翅　空格投石　H 隐藏').replace('#hint{bottom:5%', '#hint{font-size:clamp(11px,1.19vw,16px);bottom:5%').replace('canvas{position','header,footer,#hint,#msg{pointer-events:none}canvas{position')
}
