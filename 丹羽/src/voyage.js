// Local free-flight progress. Never overwrite a save just for viewing the title.
const saveKey='danyu.reef.1'
let saved=null,maySave=true
function readVoyage(raw){
 if(!raw||raw.length>2000000)return null
 try{
  const v=JSON.parse(raw)
  if(v?.version!==1||!Array.isArray(v.reefs)||!v.reefs.length||v.reefs.length>12000)return null
  if(!Number.isSafeInteger(v.last)||v.last<0||v.last>=v.reefs.length)return null
  if(!Number.isSafeInteger(v.distance)||v.distance<0)return null
  const cells=new Map()
  for(const row of v.reefs){
   if(!Array.isArray(row)||row.length!==4||!row.every(Number.isFinite))return null
   const [x,z,n,seed]=row
   if(Math.abs(x)>1e9||Math.abs(z)>1e9||n<1||n>1e8||!Number.isInteger(n)||seed!==(seed|0))return null
   // Reject physically impossible clusters before creating any meshes.
   const key=Math.floor(x/16)+','+Math.floor(z/16)
   if(cells.has(key))return null
   cells.set(key,true)
  }
  return {version:1,reefs:v.reefs,last:v.last,distance:v.distance}
 }catch{return null}
}
let lastWritten=null
function loadSea(){
 try{
  lastWritten=localStorage.getItem(saveKey)
  return readVoyage(lastWritten)
 }catch{return null}
}
function voyageText(){
 return JSON.stringify({
  version:1,reefs:isles.map(i=>[i.x,i.z,i.n,i.seed]),last:isles.indexOf(goal),distance:Math.floor(keptDistance+tripDistance)
 })
}
function saveSea(){
 if(!maySave||!isles.length)return
 try{
  if(localStorage.getItem(saveKey)!==lastWritten){
   maySave=false
   showLine('另一窗口已更新进度。本次可从海图单独导出。',6)
   return
  }
  const next=voyageText()
  if(next!==lastWritten)localStorage.setItem(saveKey,next)
  lastWritten=next
 }catch{
  maySave=false
  showLine('此窗口无法自动保存，可从海图导出进度',5)
 }
}
function restoreSea(){
 if(!saved)return
 for(const [x,z,n,seed] of saved.reefs){
  isles.push({x,z,n,seed,time:-10});count+=n
 }
 keptDistance=Number.isFinite(saved.distance)?max(0,saved.distance):0
 goal=isles[saved.last]||isles[isles.length-1]
 guide=false
 // Approach the most recent reef from open water, with room to see it.
 pos.set(goal.x,10,goal.z+85)
 yaw=tilt=0
 arrangeReefs(0)
 saved=null
}
function showLine(text,duration=3.4){
 $('line').textContent=text
 $('line').classList.add('show')
 lineEnd=t+duration
}
let lineEnd=0
function reefChanged(reef){
 if(count===1)showLine(isTouch()?'第一颗石落入东海　·　轻触「寻礁」':'第一颗石落入东海　·　按 G 寻回',5)
 else if(reef.n===3)showLine('积石成滩　·　再投两石，静候新芽',4)
 else if(reef.n===5)showLine('海上，第一抹青',4)
 else if(reef.n===8)showLine('松立潮间',4)
 else if(reef.n===2)showLine('礁石渐长　·　再投一石成滩')
 else if(reef.n>2)showLine(reefName(reef.n)+'　·　'+reef.n+' 石',1.8)
 saveSea()
}
function toggleGuide(){
 if(!flying||pending)return
 if(!goal){showLine(isTouch()?'轻触「投石」，投下第一颗石':'先按空格，投下一颗石');return}
 guide=!guide
 $('guideBtn').textContent=guide?'收起航标':'寻礁'
 if(guide)showLine('循白菱返航　·　落在礁石周围 24 米内可筑岛',4.4)
 else showLine('已收起航标',1.6)
}
// Predict a drop with the same muzzle height, lift and horizontal speed as flight.
const forecast=V(),projected=V(),beacon=$('beacon')
function inRange(){
 if(!pebble.visible||!goal)return false
 pebble.getWorldPosition(forecast)
 const seconds=castStone(forecast,launchVelocity)
 forecast.addScaledVector(launchVelocity,seconds)
 const distance=metersTo(goal,forecast)
 if(distance>=growRadius)return false
 // Overlapping target circles award a stone to the closest reef.
 for(const reef of isles)if(reef!==goal&&metersTo(reef,forecast)<distance)return false
 return true
}
function plotGoal(){
 const hidden=!flying||paused||pending||!goal||!guide||lens.held||!!lens.home
 beacon.hidden=hidden
 if(hidden)return
 const d=metersTo(pos,goal)
 cam.updateMatrixWorld()
 projected.set(goal.x,reefHeight(goal.n)+1.35,goal.z).applyMatrix4(cam.matrixWorldInverse)
 const z=-projected.z
 let px=projected.x*cam.projectionMatrix.elements[0],py=-projected.y*cam.projectionMatrix.elements[5]
 const limitX=min(.86,1-138/innerWidth),limitY=.63
 const behind=z<=0
 if(behind){
  px=px<0?-1:1;py=0
 }
 const edge=max(Math.abs(px)/limitX,Math.abs(py)/limitY)
 const scale=max(edge,z,.00001)
 const outside=behind||edge>z
 beacon.style.left=(50+50*px/scale)+'%'
 let top=50+50*py/scale
 if(!first&&!outside&&Math.abs(px/scale)<.29&&top>48&&top<81)top=47
 beacon.style.top=top+'%'
 beacon.classList.toggle('edge',outside)
 beacon.style.setProperty('--angle',Math.atan2(py,px*cam.aspect)+'rad')
 const aim=inRange()
 beacon.classList.toggle('in-range',aim)
 const info=aim?'可投石':reefName(goal.n)+' · '+(d>999?(d/1000).toFixed(1)+' km':Math.round(d)+' m')
 if($('range').textContent!==info)$('range').textContent=info
}
function hud(){
 plotGoal()
 if(t>lineEnd)$('line').classList.remove('show')
 const status=pebble.visible?(notice>t?'已衔石':'衔石'):(falls.length?'投石中':(low>0?'衔石 '+Math.floor(100*low/.65)+'%':'贴海衔石'))
 function label(id,value){
  const node=$(id)
  if(node.textContent!==value)node.textContent=value
 }
 label('carry',status)
 label('total','已投 '+count+' 石')
 label('height',String(Math.round(pos.y)))
 label('velocity',String(Math.round(speed)))
 $('stoneHUD').classList.toggle('empty',!pebble.visible)
 $('hint').classList.toggle('faded',flying&&t>hintUntil)
 $('guideBtn').hidden=!goal||!flying
 label('guideBtn',guide?'收起航标':'寻礁')
}
saved=loadSea()
if(saved)msg.textContent='从上次筑起的礁石附近出发'
window.addEventListener('pagehide',saveSea)
