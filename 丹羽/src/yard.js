const yard={slot:0,turn:0,land:null,display:null,moving:false,detail:false}
function lotSide(slot,anchor){
 return placeNames[anchor?(Math.round(Math.atan2(anchor[0],-anchor[1])*4/PI)+8)%8:slot]+'面'
}
function yardStart(){
 resetPortDraft()
 const land=settled()?coast.reef:null
 yard.moving=false;yard.detail=false
 if(land!==yard.land){yard.land=land;yard.slot=0}
 const from=land?.decor?.find(v=>v.slot===yard.slot)
 yard.turn=from?.turn||0;yard.anchor=from?.anchor||null
 packState.key=from?.key||'vane'
}
function freeDisplay(){
 const mesh=yard.display
 if(!mesh)return
 mesh.removeFromParent()
 mesh.traverse(o=>{if(o.geometry&&!o.userData.shared)o.geometry.dispose()})
 yard.display=null
}
function checkSite(reef,slot,key){
 const spec=structures[key]
 const old=reef?.decor?.find(v=>v.slot===slot)
 const due=spec.price-(old?structures[old.key].price:0)
 const same=old?.key===key
 let block=''
 if(!settled()||coast.reef!==reef)block='靠近岛岸后，先落地栖息'
 else if(spec.min>reef.n)block='再添 '+(spec.min-reef.n)+' 石可安放'
 else if(spec.single&&hasPlace(reef,key)&&!same)block='这座岛已有'+spec.name
 else if(!old&&(reef.decor?.length||0)>=decorLimit(reef.n))block='空位已满，可替换或继续扩岛'
 else if(due>journal.shells)block='还差 '+(due-journal.shells)+' 贝'
 if(!block)block=canPlace(reef,slot,key,slot===yard.slot?yard.anchor:old?.anchor)
 return {block,due,old,same}
}
function saveLayout(land,items){
 land.decor=items.sort((a,b)=>a.slot-b.slot)
 if(!hasPlace(land,'mill'))land.windAge=0
 rebuildLand(land,land.n)
 frozenImage=''
 markJournal()
}
function buildHere(key,slot,turn,remove=false){
 if(!settled()||!placeIDs.includes(key)||!Number.isInteger(slot)||slot<0||slot>7||!Number.isInteger(turn)||turn<0||turn>7)return false
 const land=coast.reef
 const {old,due,block}=checkSite(land,slot,key)
 const items=(land.decor||[]).filter(v=>v.slot!==slot)
 if(remove){
  if(!old||old.key!==key)return false
  journal.shells=min(1e9,journal.shells+structures[old.key].price)
 }else{
  if(block)return false
  journal.shells=min(1e9,journal.shells-due)
  const anchor=slot===yard.slot?yard.anchor:old?.anchor
  items.push(anchor?{key,slot,turn,anchor}:{key,slot,turn})
 }
 saveLayout(land,items)
 return true
}
function moveHere(to){
 const land=yard.land
 if(!settled()||land!==coast.reef||!Number.isInteger(to)||to<0||to>7||to===yard.slot)return false
 if(!land.decor?.some(v=>v.slot===yard.slot))return false
 const source=land.decor.find(v=>v.slot===yard.slot),destination=land.decor.find(v=>v.slot===to)
 const items=land.decor.map(v=>v.slot===yard.slot?{...v,slot:to,anchor:destination?.anchor}:v.slot===to?{...v,slot:yard.slot,anchor:source?.anchor}:v)
 for(const item of items){
  if(item.slot!==yard.slot&&item.slot!==to)continue
  if(canPlace(land,item.slot,item.key,item.anchor,items))return false
 }
 saveLayout(land,items)
 return true
}
function handlePin(i){
 const land=yard.land
 if(!land||!settled())return
 const moving=yard.moving&&i!==yard.slot,edit=moving&&moveHere(i)
 if(moving&&!edit){$('packNote').textContent='这里放不下，换个编号或取消移位后点「寻址」。';return}
 yard.slot=i;yard.moving=false
 const item=land.decor?.find(v=>v.slot===i)
 if(item)packState.key=item.key
 yard.turn=item?.turn||0;yard.anchor=item?.anchor||null
 drawPack()
 if(edit)$('packNote').textContent='已移到'+lotSide(i,yard.anchor)
}
function showPlot(land,key){
 const placing=land.n>=structures[key].min&&!yard.moving&&
  !(structures[key].single&&land.decor?.some(v=>v.slot!==yard.slot&&v.key===key))
 const decor=placing?(land.decor||[]).filter(v=>v.slot!==yard.slot&&(!structures[key].single||v.key!==key)).concat([{key,slot:yard.slot,turn:yard.turn,anchor:yard.anchor}]):land.decor
 const copy={portID:shoreIndex(land),n:land.n,tidal:land.tidal,previewCore:tideCore(land),offsetX:land.x,offsetZ:land.z,x:0,z:0,seed:land.seed,rim:land.rim,decor}
 const model=reefMesh(copy,true)
 yard.display=model
 const pins=[]
 for(let i=0;i<8;i++){
  const {x,y,z}=lotAt(copy,i)
  const placed=land.decor?.find(v=>v.slot===i)
  pins.push({position:V(x,y+.04,z),slot:i,placed})
 }
 showModel(model,'island')
 if(!studio||studio.object!==model)return
 const div=$('art'),ns='http://www.w3.org/2000/svg'
 const wires=document.createElementNS(ns,'svg')
 wires.classList.add('wires');wires.setAttribute('aria-hidden','true')
 div.append(wires)
 for(const pin of pins){
  const line=document.createElementNS(ns,'line')
  pin.wire=line;wires.append(line)
  if(pin.slot===yard.slot)line.classList.add('targeted')
  const {slot:i,placed}=pin
  const name=lotSide(i,placed?.anchor)+'　'+(placed?structures[placed.key].name:'空地')
  const b=smallButton(String(i+1),()=>handlePin(i),div,'pin')
  b.title=name;b.setAttribute('aria-label',name)
  b.dataset.slot=i
  b.setAttribute('aria-pressed',yard.slot===i)
  b.classList.toggle('built',!!placed)
  pin.button=b
 }
 const pair=placing&&pairedLot(copy,key,yard.slot)
 const link=pair&&document.createElementNS(ns,'line')
 if(link){
  link.classList.add(wheelSeconds(copy.lots)===6?'connected':'distant')
  wires.append(link)
 }
 studio.locate=cam=>{
  for(const pin of pins){
   const p=pin.position.clone().project(cam),a=pin.slot*PI/4+studio.yaw
   const b=pin.button
   const x=50+38*sin(a),y=50-39*cos(a)
   b.style.left=x+'%'
   b.style.top=y+'%'
   pin.wire.setAttribute('x1',x+'%')
   pin.wire.setAttribute('y1',y+'%')
   pin.wire.setAttribute('x2',(50+50*p.x)+'%')
   pin.wire.setAttribute('y2',(50-50*p.y)+'%')
   if(link&&(pin.slot===yard.slot||pin.slot===pair.slot)){
    const id=pin.slot===pair.slot?'1':'2'
    link.setAttribute('x'+id,(50+50*p.x)+'%')
    link.setAttribute('y'+id,(50-50*p.y)+'%')
   }
  }
 }
 studio.locate(studio.camera)
}
function projectMark(key){
 const index=placeIDs.indexOf(key)
 const images=[
  ['15,7 17,8 17,60 13,61','18,9 40,12 59,6 52,29 39,34 18,30','18,9 42,13 18,30'],
  ['22,24 49,24 46,48 53,59 17,59 24,47','19,25 50,25 46,42 20,42','6,26 27,17 34,5 46,17 61,26'],
  ['31,60 39,35 55,32 44,31 46,19 35,34 14,24 33,40 26,60','9,29 5,19 20,16 20,28 11,33','34,12 55,5 61,24 46,28'],
  ['23,62 31,29 40,29 46,62','33,32 6,18 19,7 32,30 47,2 58,14','33,32 62,41 51,56 34,36 22,58 12,42'],
  ['15,30 21,30 21,52 50,52 50,30 56,30 56,54 66,61 5,61 15,54','32,31 39,32 40,45 32,45','2,28 22,21 37,4 55,23 67,28 40,33'],
  ['13,61 23,11 47,11 54,61','17,27 51,27 47,38 22,38','6,46 24,36 13,32 29,21 18,17 35,3 56,17 42,21 60,33 46,36 66,46']
 ]
 images.push(['','',''],['13,61 54,61 50,52 18,52','18,52 20,13 31,6 47,13 48,52','30,15 36,15 36,45 30,45'],['8,58 14,58 14,29 8,29','5,39 19,27 41,23 62,35 62,43 40,30 18,33 5,47','56,31 61,31 61,60 56,60'],['12,57 16,57 16,15 51,15 51,57 56,57 56,10 12,10','16,29 54,29 54,35 16,35','16,49 54,49 54,54 16,54'])
 images.push(['11,60 22,50 17,39 53,39 48,50 59,60','8,15 35,2 62,15 35,10','2,25 25,34 35,16 45,34 68,25 51,45 19,45'])
 if(index===6||index>=images.length)images[index]=['9,31 61,31 49,51 20,51','11,30 28,20 57,24 63,32 29,38','24,26 29,14 39,15 46,29 37,35']
 return '<svg class="paperMark" viewBox="0 0 70 64">'+images[index].map((v,i)=>'<polygon points="'+v+'" fill="'+['#a09e96','#edbc76',key==='plum'?'#efe0d7':key==='vane'?'#bd492e':'#70a4a5'][i]+'"/>').join('')+'</svg>'
}
function drawYard(key){
 const land=settled()?coast.reef:null
 const data=structures[key]
 for(const [id,spec] of Object.entries(structures)){
  const placed=land?.decor?.filter(v=>v.key===id).length||0
  let info=placed?'已放 '+placed+' 件':land&&land.n<spec.min?spec.min+' 石可建':spec.price?spec.price+' 海贝':'免费'
  packRow(id,spec.name,info,!!placed,projectMark(id))
 }
 $('itemName').textContent=data.name
 $('itemText').textContent=data.blurb
 const use=$('applyRow'),note=$('packNote'),tell=$('benefit')
 if(!land||land.n<3){
  $('rank').textContent=data.min+' 石可建'
  tell.textContent=(data.price?data.price+' 海贝':'可免费安放')+(data.single?'　·　每岛一座':'')
  smallButton(land?'先添到三石':'先在岛上栖息',()=>{},use,'wear').disabled=true
  note.textContent=land?'起飞后再添 '+(3-land.n)+' 石，成滩后就能安放物件。':isTouch()?'靠岸后轻触「栖息」，再点「营造」。':'飞近一座岛，按 F 栖息，再按 I 营造。'
  yard.display=structureModel(key)
  showModel(yard.display,'structure')
  return
 }
 const slot=yard.slot
 const {block,old,due,same}=checkSite(land,slot,key)
 $('rank').textContent=siteName(land)+'　'+(land.decor?.length||0)+' / '+decorLimit(land.n)
 tell.textContent=(yard.anchor?'自选 ':'')+(slot+1)+' 号 · '+lotSide(slot,yard.anchor)+' · '+(old?structures[old.key].name:'空地')
 note.textContent='选编号，点岛面改址，或用「寻址」找平地。收回全额退贝。'
 const pair=pairedLot(land,key,slot)
 if(pair&&!yard.moving&&land.n>=data.min){
  const gap=metersTo(pair,lotAt(land,slot,{anchor:yard.anchor}))
  const status=document.createElement('strong')
  status.className='wheelGap'
  status.textContent='距'+structures[pair.key].name+' '+(Math.ceil(gap*10)/10)+' 米 · '+(gap<=8?'每六秒两石':'每九秒两石')
  tell.append(status)
 }
 if(yard.moving){
  tell.textContent='点另一处移位，已有物件会互换位置'
  smallButton('取消移位',()=>{yard.moving=false;drawPack()},use,'wear')
 }else if(same){
  smallButton('收回'+(data.price?' +'+data.price+' 贝':''),()=>{
   if(buildHere(key,slot,0,true)){yard.turn=0;yard.anchor=null;drawPack();$('packNote').textContent='已收回'+data.name+(data.price?'，退回 '+data.price+' 海贝':'')}
  },use,'wear')
  smallButton('移位',()=>{yard.moving=true;drawPack()},use,'wear')
  smallButton(block|| (yard.anchor!==(old.anchor||null)?'确认改址':'转向 45°'),()=>{
   if(block){$('packNote').textContent=block;return}
   yard.turn=yard.anchor!==(old.anchor||null)?old.turn:(old.turn+1)%8
   if(buildHere(key,slot,yard.turn))drawPack()
  },use,'trade').disabled=!!block
 }else if(block){
  smallButton(block,()=>{},use,'wear').disabled=true
 }else{
  smallButton('转向 45°',()=>{yard.turn=(yard.turn+1)%8;drawPack()},use,'wear')
  const label=(old?'替换':'安放')+(due>0?'　'+due+' 贝':due<0?'　退回 '+(-due)+' 贝':'')
  smallButton(label,()=>{
   if(buildHere(key,slot,yard.turn)){
    drawPack();$('packNote').textContent='已在'+lotSide(slot,yard.anchor)+'安放'+data.name
   }
  },use,'trade')
 }
 if(yard.detail&&!yard.moving){
  yard.display=structureModel(key)
  yard.display.rotation.y=yard.turn*PI/4
  showModel(yard.display,'structure')
 }else showPlot(land,key)
 if(!yard.detail&&!yard.moving){
  const scale=smallButton('大小 '+Math.round((yard.anchor?.[2]||1)*100)+'%',sizeAnchor,$('plotTools'),'lotScale')
  scale.title='循环切换 75%、100%、120%'
  if(land.n>=data.min&&(!data.single||same||!hasPlace(land,key)))
   smallButton('寻址',suggestLot,$('plotTools'),'suggestLot').title='预选一处平地，优先让采石轮靠近承露台'
 }
 if(!yard.moving)smallButton(yard.detail?'看全岛':'看单件',()=>{yard.detail=!yard.detail;drawPack()},$('plotTools'),'showPiece')
}
