// Local free-flight progress. Never overwrite a save just for viewing the title.
const legacyKey='danyu.reef.1',saveKey='danyu.reef.7',olderKeys=['danyu.reef.6','danyu.reef.5','danyu.reef.3',legacyKey]
const validSaveSize=s=>s.length<=2000000&&(s.length<=660000||new TextEncoder().encode(s).length<=2000000)
let saved=null,maySave=true
function readVoyage(raw){
 if(!raw||!validSaveSize(raw))return null
 try{
  const v=JSON.parse(raw)
  if((!Number.isInteger(v?.version)||v.version<1||v.version>voyageFormat)||!Array.isArray(v.reefs)||(v.version===1&&!v.reefs.length)||v.reefs.length>12000)return null
  if(!Number.isSafeInteger(v.last)||v.last<(v.reefs.length?0:-1)||v.last>=v.reefs.length)return null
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
  const rim={}
  for(const [key,row] of Object.entries(v.rim||{})){
   if(!/^\d+$/.test(key)||+key>=v.reefs.length||!Array.isArray(row)||row.length!==8||!row.every(k=>Number.isInteger(k)&&k>=0&&k<=1e8))return null
   rim[key]=row
  }
  if(v.version>=2&&(!v.book||typeof v.book!=='object'||Array.isArray(v.book)))return null
  const book=cleanBook(v.version>=2?v.book:null,v.reefs.reduce((sum,row)=>sum+row[2],0))
  if(book.stay&&book.stay.id>=v.reefs.length)book.stay=null
 const visits=Array.isArray(v.visits)?v.visits.filter(i=>Number.isInteger(i)&&i>=0&&i<v.reefs.length):[]
  return {version:voyageFormat,ocean:oceanRecord(v),hearth:readHearth(v),timeOfDay:Number.isFinite(v.timeOfDay)&&v.timeOfDay>=0&&v.timeOfDay<720?v.timeOfDay:96,book,visits,...readShelves(v),...readAtlas(v),places:readDecor(v),reefs:v.reefs,last:v.last,distance:v.distance,rim,boost:[1,2,3,4,5].includes(v.boost)?v.boost:0}
 }catch{return null}
}
let lastWritten=null
function loadSea(){
 try{
  lastWritten=localStorage.getItem(saveKey)
  if(lastWritten===null){
   const sources=olderKeys.map(k=>localStorage.getItem(k)).filter(Boolean)
   // Never treat a newer format in the most recent slot as a missing save.
   if(sources.length){
    try{if(JSON.parse(sources[0])?.version>voyageFormat){maySave=false;return null}}catch{}
   }
   const original=sources.find(raw=>readVoyage(raw))
   if(sources.length&&!original)maySave=false
   if(original&&readVoyage(original)){
    // Keep the original untouched for the previous client. A migration cannot discard it.
    try{localStorage.setItem(saveKey,original);lastWritten=original}
    catch{maySave=false;return readVoyage(original)}
   }
  }
  const data=readVoyage(lastWritten)
  if(lastWritten&&!data)maySave=false
  return data
 }catch{maySave=false;return null}
}
function saveIslands(){
 // When saving between the five impacts of a paid scatter, include the
 // outstanding stones exactly once. Their destination was fixed at launch.
 const pending=new Map()
 for(const f of falls){
  if(f.source==='tide'&&f.reef&&f.left>1e-10)pending.set(f.reef,(pending.get(f.reef)||0)+f.amount)
 }
 return isles.map(i=>[i.x,i.z,i.n+(pending.get(i)||0),i.seed])
}
function voyageText(){
 if(saved&&!flying)return JSON.stringify({...saved,book:journal})
 return JSON.stringify({
  version:voyageFormat,ocean:oceanData(),hearth,timeOfDay:almanac,...packShoals(),links:routes,names:chartNames(),places:packPlaces(isles),book:journal,visits:isles.flatMap((v,i)=>v.visited?[i]:[]),boost:coast.boost,rim:Object.fromEntries(isles.flatMap((v,i)=>v.rim?[[i,v.rim]]:[])),reefs:saveIslands(),last:isles.indexOf(goal),distance:Math.floor(keptDistance+tripDistance)
 })
}
function saveSea(){
 collectStamps()
 collectLeaves()
 if(!maySave||((!flying||(!isles.length&&!oceanPlayed()))&&!journalDirty))return false
 try{
  if(localStorage.getItem(saveKey)!==lastWritten){
   maySave=false
   showLine('另一窗口已更新进度。本次可从海图单独导出。',6)
   return
  }
  let next=voyageText()
  const changed=next!==lastWritten
  if(changed&&flying){
   hearth.written=Date.now()
   next=voyageText()
   if(!validSaveSize(next))throw Error('Storage limit')
  }
  if(changed)localStorage.setItem(saveKey,next)
  lastWritten=next; journalDirty=false
  if(changed&&document.documentElement.hasAttribute('data-taptap'))window.dispatchEvent(new Event('sea-saved'))
  return true
 }catch{
  maySave=false
  showLine('此窗口无法自动保存，可从海图导出进度',5)
 }
}
function restoreSea(){
 if(!saved)return
 hearth=saved.hearth
 previousFinds()
 wakeOcean(saved)
 if(!saved.reefs.length){loadShoals(saved);keptDistance=saved.distance;lostAtSea();saved=null;return}
 routes=saved.links
 connectPorts(hearth)
 const visited=new Set(saved.visits)
 for(const [x,z,n,seed] of saved.reefs){
  isles.push({x,z,n,seed,time:-10,name:saved.names[isles.length]||'',decor:(saved.places[isles.length]||[]).map(decodeLot),rim:saved.rim[isles.length],visited:visited.has(isles.length)});count+=n
 }
 loadShoals(saved)
 keptDistance=Number.isFinite(saved.distance)?max(0,saved.distance):0
 goal=isles[saved.last]||isles[isles.length-1]
 guide=false
 // Approach the most recent reef from open water, with room to see it.
 coast.boost=saved.boost
 pos.set(goal.x,10,goal.z+max(85,reefSize(goal.n)+60))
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
function reefChanged(reef,was=reef.n-1,amount=1,source='player'){
 earnImpact(reef,was,amount,source)
 if(journal.throws===1&&source==='player')showLine(isTouch()?'第一处礁石　·　靠近后轻触「栖息」':'第一处礁石　·　F 栖息　 Q 绕岛　 G 寻回',5)
 else if(was<3&&reef.n>=3)showLine('积石成滩　·　择一处栖息',3.2)
 else if(was<5&&reef.n>=5)showLine('海上，第一抹青',4)
 else if(was<8&&reef.n>=8)showLine('松立潮间',4)
 else if(reef.n===2)showLine('礁石渐长　·　再投一石成滩')
 else if(source==='friend')showLine('白翎鸥捎来三石',1.65)
 saveSea()
}
function toggleGuide(){
 if(seaMoment.way&&!guide){seaMoment.way=null;showLine('航标已收起',1.4);return}
 if(windTrip.to){endBreeze();showLine('已离开风路',1.5);return}
 if(mail){
  mail.direct=!mail.direct
  showLine(mail.direct?'径直前往'+siteName(mail.to):'沿途拾灯',1.9)
  return
 }
 if(!flying||pending)return
 if(!goal){showLine(isTouch()?'轻触「投石」，投下第一颗石':'先按空格，投下一颗石');return}
 guide=!guide
 $('guideBtn').textContent=guide?'收起航标':'寻礁'
 if(guide)showLine('循白菱返航　·　靠近岛岸后可在任意高度补石',4.4)
 else showLine('已收起航标',1.6)
}
// Predict a drop with the same muzzle height, lift and horizontal speed as flight.
const forecast=V(),projected=V(),beacon=$('beacon')
function inRange(){
 if(!pebble.visible||!goal)return false
 pebble.getWorldPosition(forecast)
 const seconds=castStone(forecast,launchVelocity)
 projected.copy(forecast).addScaledVector(launchVelocity,seconds)
 return stoneTarget(forecast,projected)===goal
}
function plotGoal(){
 const sea=bearingSea(),target=sea||goal
 const hidden=!flying||paused||pending||!target||!guide&&!sea||mail&&mail.active>=0&&!mail.direct||lens.held||!!lens.home||groundMode()||coast.mode==="circle"
 beacon.hidden=hidden
 if(hidden)return
 const d=metersTo(pos,target)
 cam.updateMatrixWorld()
 projected.set(target.x,sea?2:reefHeight(goal.n)+1.35,target.z).applyMatrix4(cam.matrixWorldInverse)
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
 const aim=!sea&&inRange()
 beacon.classList.toggle('in-range',aim)
 const info=aim?'可投石':(sea?sea.name:reefName(goal.n))+' · '+(d>999?(d/1000).toFixed(1)+' km':Math.round(d)+' m')
 if($('range').textContent!==info)$('range').textContent=info
}
function hud(){
 coastHud()
 journalHud()
 encounterHud()
 mailHud()
 plotGoal()
 if(t>lineEnd)$('line').classList.remove('show')
 const status=pebble.visible?(notice>t?'已衔石':'衔石'):(falls.length?'投石中':(low>0?'衔石 '+Math.floor(100*low)+'%':'贴海或近岸'))
 function label(id,value){
  const node=$(id)
  if(node.textContent!==value)node.textContent=value
 }
 const carried=seaMoment.move?'移石　·　'+Math.round(shelf.range)+' m':shelf.mode?'筑堤 '+Math.round(shelf.range)+' m　'+carryCount()+' 石':supplyMeter()?'可打水漂':capacity()>1?'石篓 '+carryCount()+' / '+capacity():status
 label('carry',carried+(coast.boost>0?'　蓄势 ×'+coast.boost:''))
 label('total','已筑 '+count+' 石')
 label('height',String(Math.round(pos.y)))
 const velocity=settled()?stride.velocity:coast.mode==='circle'?min(speed,coast.radius*1.18):groundMode()?speed:travelSpeed()
 label('velocity',String(Math.round(velocity)))
 $('stoneHUD').classList.toggle('empty',!pebble.visible)
 $('hint').classList.toggle('faded',flying&&t>hintUntil)
 $('guideBtn').hidden=(!goal&&!windTrip.to&&!seaMoment.way)||!flying
 label('guideBtn',seaMoment.way?'收起航标':windTrip.to?'离风':mail?(mail.direct?'拾灯':'直达'):guide?'收起航标':'寻礁')
}
saved=loadSea()
if(saved)journal=saved.book
if(saved&&!saved.reefs.length&&saved.ocean?.known.length)msg.textContent='沿上次的潮痕继续飞行'
if(saved?.reefs.length)msg.textContent='从上次筑起的礁石附近出发'
refreshFriend()
window.addEventListener('pagehide',saveSea)
