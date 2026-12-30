// This display case has its own camera, lighting and time. A fitting cannot
// change the flight camera, the current weather, or the paused game clock.
let studio=null
function newStudio(){
 const render=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
 const world=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.15,600)
 const ambient=new T.HemisphereLight(0xf6fbff,0xcbd5e7,2.02)
 const key=new T.DirectionalLight(0xffecd2,2.05),rim=new T.DirectionalLight(0xb5dff6,1.25)
 key.position.set(4,7,-5);rim.position.set(-5,4,5)
 world.add(ambient,key,rim)
 const surface=render.domElement
 surface.id='modelView'
 surface.tabIndex=0
 surface.setAttribute('aria-label','拖动旋转模型，滚轮缩放，双击回正')
 const tmp=V()
 const card={render,world,camera,surface,object:null,kind:'',pointer:null,at:0,width:0,height:0,
  yaw:0,pitch:0,zoom:1,clock:0,baseZoom:1}
 function defaults(){
  const bird=card.kind==='bird'||card.kind==='friend'
  card.yaw=bird?2.32:card.kind==='island'?0:.53
  card.pitch=bird?.53:card.kind==='island'?1.06:.37
  card.zoom=1
  if(card.flip)card.flip.textContent='看背面'
 }
 const draw=(animate=false)=>{
  if(!surface.isConnected||!card.object||pack.hidden)return
  const w=surface.clientWidth,h=surface.clientHeight
  if(!w||!h)return
  if(card.width!==w||card.height!==h){
   render.setPixelRatio(min(devicePixelRatio||1,1.6));render.setSize(w,h,false)
   card.width=w;card.height=h
  }
  const aspect=w/h,angle=card.yaw,pitch=card.pitch
  camera.position.set(160*sin(angle)*cos(pitch),160*sin(pitch),160*cos(angle)*cos(pitch))
  camera.lookAt(0,0,0)
  camera.updateMatrixWorld()
  world.updateMatrixWorld()
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity
  // Fit the projected, visible silhouette, including bent tails. Bounding
  // box corners leave too much padding on long, diagonal wings.
  card.object.traverseVisible(node=>{
   if(!node.isMesh)return
   const p=node.geometry.attributes.position
   for(let k=0;k<p.count;k++){
    tmp.fromBufferAttribute(p,k).applyMatrix4(node.matrixWorld).applyMatrix4(camera.matrixWorldInverse)
    minX=min(tmp.x,minX);minY=min(tmp.y,minY);maxX=max(tmp.x,maxX);maxY=max(tmp.y,maxY)
   }
  })
  let r=(card.kind==='island'?.63:.56)*max(maxY-minY,(maxX-minX)/aspect,.5)/card.zoom
  let centerX=(maxX+minX)*.5,centerY=(maxY+minY)*.5
  if(!Number.isFinite(r+centerX+centerY))return
  // Fit a pose on demand. Do not zoom in and out on every wingbeat.
  if(animate===true&&card.framing){
   r=max(r,card.framing.r)
   centerX=card.framing.x;centerY=card.framing.y
   r=max(r,max(centerY-minY,maxY-centerY,(centerX-minX)/aspect,(maxX-centerX)/aspect)/card.zoom)
  }
  card.framing={r,x:centerX,y:centerY}
  camera.left=centerX-r*aspect;camera.right=centerX+r*aspect
  camera.bottom=centerY-r;camera.top=centerY+r
  camera.updateProjectionMatrix()
  render.render(world,camera)
  if(card.locate)card.locate(camera)
 }
 function rotate(dx,dy){
  card.yaw-=dx*.012
  card.pitch=min(1.51,max(card.kind==='island'?.21:-1.2,card.pitch+dy*.009))
  draw()
 }
 surface.onpointerdown=e=>{
  if(e.button!==0)return
  e.stopPropagation();e.preventDefault()
  card.pointer={x:e.clientX,y:e.clientY,id:e.pointerId,travel:0}
  surface.setPointerCapture(e.pointerId)
 }
 surface.onpointermove=e=>{
  const p=card.pointer
  if(!p||p.id!==e.pointerId)return
  p.travel+=Math.hypot(e.clientX-p.x,e.clientY-p.y)
  rotate(e.clientX-p.x,e.clientY-p.y)
  p.x=e.clientX;p.y=e.clientY
 }
 surface.onpointercancel=surface.onlostpointercapture=()=>card.pointer=null
 surface.onpointerup=e=>{
  const was=card.pointer
  card.pointer=null
  if(was&&was.travel<5&&card.kind==='island')plantAnchor(e.clientX,e.clientY)
 }
 surface.onwheel=e=>{
  e.preventDefault();e.stopPropagation()
  card.zoom=min(card.kind==='island'?1.55:2.5,max(.68,card.zoom*Math.exp(-e.deltaY*.0011)))
  draw()
 }
 surface.ondblclick=()=>{defaults();draw()}
 surface.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return
  e.preventDefault();e.stopPropagation()
  if(e.key==='Home'){defaults();draw();return}
  rotate((e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0)*18,(e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0)*18)
 }
 card.draw=draw
 card.show=(object,kind)=>{
  if(card.object)world.remove(card.object)
  if(card.kind!==kind){card.kind=kind;defaults()}
  card.object=object
  card.pointer=null
  world.add(object)
  const disk=document.createElement('i')
  $('art').replaceChildren(disk,surface)
  card.flip=null
  if(kind==='bird'||kind==='friend'){
   card.flip=smallButton('看背面',()=>{
    if(card.flip.textContent==='看正面')defaults()
    else{
     card.yaw=0;card.pitch=1.09;card.zoom=1
     card.flip.textContent='看正面'
    }
    draw()
   },$('art'),'flipModel')
   if(Math.abs(card.yaw)<PI/2)card.flip.textContent='看正面'
  }
  draw()
 }
 window.addEventListener('resize',draw)
 return card
}
function showModel(object,kind){
 try{
  if(!studio)studio=newStudio()
  studio.show(object,kind)
 }catch{
  $('art').textContent='此设备暂时无法预览模型'
 }
}
// Fitting-room models never share transforms with an airborne partner.
const studyBirds={}
function showFriend(key){
 const actor=studyBirds[key]||(studyBirds[key]=littleBird(key,new T.Group()))
 actor.bird.visible=true
 flapCompanion(actor,.1,.35)
 showModel(actor.bird,'friend')
}
function previewFrame(now){
 if(!studio||pack.hidden||!studio.surface.isConnected||(studio.kind!=='bird'&&studio.kind!=='friend'))return
 if(now-studio.at<48||studio.pointer)return
 studio.at=now
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
 const time=now*.001
 if(studio.kind==='friend'){
  const key=packState.key
  flapCompanion(studyBirds[key],time*(key==='fisher'?6.2:key==='swift'?5:3.5),.26)
  studio.draw(true)
  return
 }
 for(const {wing,s} of portrait.rows)wing.rotation.z=s*(.14+sin(time*2.32)*.054)
 moveTrims(portrait,time,0,0)
 studio.draw(true)
}
