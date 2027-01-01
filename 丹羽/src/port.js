// Shared by the island preview, the real shore and the flight clearance sampler.
const portDraft={tab:'',station:null,confirm:'',detail:false}
const stationSkin=s=>'lodge-'+s.style+'-'+s.add
// A newly grown ridge or stream can cut through yesterday's dry ground.
// Keep the chosen bearing, and only nudge the foundation when the old site becomes unsafe.
function stationPlot(land,station){
 const [ax,az,k]=station.anchor,foot=structures.lodge.r
 const exact=lotAt(land,8,station)
 const dry=p=>{
  const r=foot*p.scale,d=Math.hypot(p.x,p.z)
  if(p.y<1.18||d<r+turnRoom||d+r>coastRadius(land,Math.atan2(p.x,p.z))*.87||overWater(land,p.x,p.z,.54*r))return false
  if(land.lots.some(l=>metersTo(p,l)<r+l.r+.25))return false
  if(land.tidal&&springFooting(land,p,.8*r,8))return false
  for(let j=0;j<8;j++){
   const y=landY(land,land.x+p.x+.8*r*sin(j*PI/4),land.z+p.z+.8*r*cos(j*PI/4))-p.y
   if(y>.38*p.scale||y<-.66*p.scale)return false
  }
  return true
 }
 if(dry(exact))return exact
 let nearest=Infinity,chosen=null
 const angle=Math.atan2(ax,az)
 for(const radius of [Math.hypot(ax,az),.52,.42,.61,.34,.24])for(let j=0;j<48;j++){
  const a=angle+PI/24*Math.ceil(j/2)*(j%2?1:-1)
  const x=sin(a)*radius,z=cos(a)*radius,d=Math.hypot(x-ax,z-az)
  if(d>=nearest)continue
  const p=lotAt(land,8,{anchor:[x,z,k]})
  if(dry(p)){nearest=d;chosen=p}
 }
 return chosen||exact
}
function planPorts(land){
 const i=land.portID??shoreIndex(land)
 if(i<0)return
 const station=land.previewStation||hearth.stations[i]
 if(station){
  const p=stationPlot(land,station),spec=structures.lodge
  land.lots.push({...p,...station,slot:8,key:'lodge',skin:stationSkin(station),h:p.y+spec.h*p.scale,r:spec.r*p.scale})
 }
 if(i!==hearth.home&&!legacyStation(i))return
 // Tie to a little float beside bare rocks. It leaves room to take off even at one stone.
 const key=i===hearth.home?'redKnot':'oldKnot'
 const small=tideCore(land)<3,scale=small?.58:min(1,reefSize(tideCore(land))/10)
 let best=-Infinity,pick
 for(let j=0;j<32;j++){
  const a=(j+13)*shoreStep,d=small?max(3.5,coastRadius(land,a)+1.1):coastRadius(land,a)*.695
  const x=sin(a)*d,z=cos(a)*d,r=.81*scale
  const y=small?max(.32,1.27*tideFactor(land.x+x,land.z+z)):landY(land,land.x+x,land.z+z)
  let score=small?4:min(d-r-turnRoom,y-.66)
  if(!small&&overWater(land,x,z,r))score-=4
  for(const l of land.lots)score=min(score,Math.hypot(l.x-x,l.z-z)-l.r-r)
  if(score>best){pick={x,y,z,key,h:y+3.29*scale,scale,turn:9,slot:9,r};best=score}
  if(best>.42)break
 }
 land.lots.push(pick)
}
function resetPortDraft(tab=''){
 Object.assign(portDraft,{tab,station:null,confirm:'',detail:false})
}
function selectPort(tab){
 if(!tab){yardStart();drawPack();return}
 resetPortDraft(tab)
 const land=yard.land
 if(tab==='lodge'){
  const old=hearth.stations[shoreIndex(land)]
  portDraft.station=old?{...old,anchor:[...old.anchor]}:{turn:0,style:0,add:0,anchor:findHarbour(land)||[.55,0,1]}
  portDraft.detail=!land||land.n<8
 }
 yard.moving=false;yard.detail=false
 packState.key=tab
 drawPack()
}
function portTabs(){
 const island=yard.land
 const here=namedHome()===island
 const list=[['','岛上'],['knot',hearth.home<0?'安家':here?'家岛':'迁居'],['lodge','驿站'],['display','陈列']]
 for(const [k,label] of list){
  const b=smallButton(label,()=>selectPort(k),tabBar)
  b.dataset.port=k;b.setAttribute('aria-pressed',k===portDraft.tab)
 }
}
function portPick(title,info,icon,on,action,lit=false){
 const b=smallButton('',action,picks,'pick')
 b.setAttribute('aria-pressed',on)
 b.innerHTML=icon+'<span><b></b><small></small></span><i></i>'
 b.querySelector('b').textContent=title;b.querySelector('small').textContent=info
 b.classList.toggle('activePick',!!lit)
 return b
}
function portUse(text,click,enabled=true,active=true){
 const b=smallButton(text,click,$('applyRow'),active?'trade':'wear')
 b.disabled=!enabled
 return b
}
function portModel(key){
 yard.display=structureModel(key)
 showModel(yard.display,'structure')
}
function portResult(problem,ok){
 if(!problem)selectPort(portDraft.tab)
 $('packNote').textContent=problem||ok
}
function threadIcon(faded){
 const shades=faded?['#c69176','#8e6861','#dbb18e']:['#e54733','#942b26','#ff8452']
 return '<svg class="paperMark" viewBox="0 0 70 64"><path fill="'+shades[1]+'" d="M34 28L22 59L31 53L35 40L44 58L40 29Z"/><path fill="'+shades[0]+'" d="M5 11L35 25L64 8L59 35L35 29L12 38Z"/><path fill="'+shades[2]+'" d="M5 11L24 19L12 38ZM35 25L64 8L51 25Z"/><path fill="#ffdd91" d="M31 22L40 21L41 30L32 32Z"/></svg>'
}
function gatherKnot(){
 const model=yard.display,view=studio
 if(!model||view?.object!==model||reduceRoll.matches)return
 let tie
 model.traverse(o=>{if(o.userData.knot)tie=o})
 if(!tie)return
 const begin=performance.now()
 function unfold(now){
  if(pack.hidden||view.object!==model||yard.display!==model)return
  const f=min(1,max(0,(now-begin)/1120)),u=ease01(f)
  tie.scale.set(.075+.925*ease01(f*1.65),.12+.88*u,.8+.2*u)
  tie.rotation.y=1.2*(1-u)
  tie.rotation.z=.26*sin(2*PI*f)*(1-u)
  view.draw()
  if(f<1)requestAnimationFrame(unfold)
 }
 unfold(begin)
}
function drawPort(){
 const land=yard.land,i=shoreIndex(land)
 if(portDraft.tab==='display')return displayPort(land,i)
 if(portDraft.tab==='lodge')return stationEditor(land,i)
 const home=namedHome(),here=i===hearth.home&&i>=0,was=legacyStation(i)
 const ready=ropeValue()>=8000,confirm=portDraft.confirm==='move'
 const id=v=>v.name?siteName(v)+'〔'+(shoreIndex(v)+1)+'〕':siteName(v)
 portPick(land?siteName(land):'系结',here?'现在的家':was?'褪色的结':'此岛',threadIcon(was),true,()=>{},here)
 if(home&&!here)portPick(siteName(home),'现在的家',threadIcon(false),false,()=>{openMap();$('homeMap').click()},true)
 const rank=stationRank()
 $('rank').textContent='灯芯 '+wicks()+'　·　驿站 '+houseCount()+' / '+rank.limit
 $('itemName').textContent=here?'结在这里':home?'带上红线':'把家系在岛上'
 $('itemText').textContent=here?'飞远后，打开海图，点「家」再选「归航」。顺着风痕飞，靠岸时风会慢下来。':
 home?'从 '+id(home)+' 迁往 '+(land?id(land):'新岛')+'。旧家留下褪色的结，保留风路，自动连到新家。':
 '第一枚结由你亲手系下。哪怕只有一块石头，往后也有风送你回来。'
 const now=Math.floor(ropeValue()/80)
 $('benefit').textContent=home?'红线 '+now+'%　·　'+(ready?'已成一束':'还需飞 '+distanceText(8000-ropeValue())):'第一次系结免费'
 if(home){
  const meter=document.createElement('progress')
  meter.max=8000;meter.value=ropeValue();meter.setAttribute('aria-label','红线')
  $('benefit').append(meter)
 }
 $('packNote').textContent=home?'飞行八公里成一束，特殊奇遇最多抵一半。每次迁居用一束。':'系结后，海图会一直标出这里。另设航标也不会改变家。'
 if(confirm){
  $('itemName').textContent='确认迁居'
  $('benefit').textContent='用去一束红线　·　岛上的营造都保留'
  portUse('取消',()=>selectPort('knot'),true,false)
 }
 if(here)portUse('在海图看家',()=>{openMap();$('homeMap').click()})
 else portUse(confirm?'确认迁居':home?'迁居':'系下红结',()=>{
  if(land!==coast.reef||!settled()||!land||namedHome()!==home)return
  if(home&&!confirm){portDraft.confirm='move';drawPack();return}
  if(home&&portDraft.confirm!=='move')return
  const problem=commitHearth(h=>newResidence(h,i))
  portResult(problem,home?'新旧家之间已有了风路。':'红结系好了。往后，这里就是家。')
  if(!problem)gatherKnot()
 },!!land&&(!home||ready))
 portModel(was&&!confirm?'oldKnot':'redKnot')
}
function findHarbour(land,prior=null){
 if(!land||land.n<8)return null
 for(const k of [1,.75])for(const d of [.52,.43,.61,.34,.67,.26])for(let j=0;j<48;j++){
  const a=(j+16)*PI/24,x=d*sin(a),z=d*cos(a)
  const anchor=[Math.round(x*10000)/10000,Math.round(z*10000)/10000,k]
  if(prior&&Math.hypot(x-prior[0],z-prior[1])*reefSize(tideCore(land))<2)continue
  if(!canPlace(land,8,'lodge',anchor))return anchor
 }
 return null
}
function stationAnchor(anchor){
 const land=yard.land,s=portDraft.station
 if(!land||!s)return
 if(!anchor){$('packNote').textContent='暂时找不到另一处空地。可添石扩岛，或挪动附近物件。';return}
 const error=canPlace(land,8,'lodge',anchor)
 if(error){$('packNote').textContent=error;return}
 s.anchor=anchor;portDraft.detail=false;portDraft.confirm=''
 drawPack()
 $('packNote').textContent='新址已预选，确认后生效。'
}
function stationError(land,i,s){
 if(!land||land!==coast.reef||i<0||!settled())return '请先在这座岛上栖息'
 if(land.n<8)return '再添 '+(8-land.n)+' 石可建站'
 const old=hearth.stations[i]
 if(!old){
  if(houseCount()>=stationRank().limit)return '名额已满，继续营造新岛可提升上限'
  if(!wicks())return '首送一条新航线，得一枚灯芯'
 }
 if(old&&old.anchor.every((x,n)=>s.anchor[n]===x))return ''
 return canPlace(land,8,'lodge',s.anchor)
}
function saveStation(land,s,remove=false){
 const i=shoreIndex(land)
 return commitHearth(h=>{
  if(!land||i<0||land!==coast.reef)return '请回到要营造的岛'
  if(remove){
   if(!h.stations[i])return '已收回'
   delete h.stations[i]
  }else{
   const error=stationError(land,i,s)
   if(error)return error
   h.stations[i]={...s,anchor:[...s.anchor]}
  }
 })
}
function stationEditor(land,i){
 const s=portDraft.station,old=hearth.stations[i],basic=legacyStation(i)&&!old
 const rank=stationRank(),confirm=portDraft.confirm==='store'
 const block=stationError(land,i,s),detail=portDraft.detail
 const tune=fn=>{fn();portDraft.confirm='';drawPack()}
 const art=projectMark('pier')
 portPick('檐纸',['黛青','朱砂','月白'][s.style],art,true,()=>tune(()=>s.style=(s.style+1)%3))
 for(const [bit,title,icon] of [[1,'挑檐挂灯','lamp'],[2,'添栖杆','nest'],[4,'悬风幡','vane']]){
  portPick(title,s.add&bit?'已选用':'可加装',projectMark(icon),false,()=>tune(()=>s.add^=bit),s.add&bit)
 }
 $('itemName').textContent=confirm?'收回驿站':basic?'旧家升驿站':'折纸驿站'
 $('rank').textContent='灯芯 '+wicks()+'　·　驿站 '+houseCount()+' / '+rank.limit
 $('itemText').textContent=confirm?'收回后退一枚灯芯。'+(mooring(i)&&legacyStation(i)?'旧家的结和原来的风路留下。':i===hearth.home?'家岛的红结和风路留下。':'风路先歇下，在这里重建便能恢复。'):
  (basic?'褪色结保留。升为正式驿站后能开辟新风路。':old?'换檐纸、挂灯、添栖杆或移动驿站，均不再消耗灯芯。':'每条航线首送得一枚灯芯。两端是家或驿站时，传过的灯会连成风路。')
 $('benefit').textContent=block||(confirm?'退还一枚灯芯':old?'改建免费':'用一枚灯芯　·　独立选址')
 $('packNote').textContent='已有 '+rank.grown+' 座八石岛。'+(rank.next?'达到 '+rank.next+' 座时增加名额。':'已达八站上限。')+'点岛面选址，拖动旋转。'
 if(confirm){
  portUse('取消',()=>tune(()=>{}),true,false)
  portUse('确认收回',()=>{if(portDraft.confirm==='store')portResult(saveStation(land,s,true),'已收回驿站，灯芯归还。')})
 }else{
  if(old)portUse('收回',()=>{portDraft.confirm='store';drawPack()},true,false)
  portUse(old?'保存改建':basic?'确认升级':'建驿站',()=>{
   if(portDraft.station!==s)return
   portResult(saveStation(land,s),old?'改建已保存。':'驿站已落成。到海图选择相连的岛，便能乘风。')
  },!block)
 }
 if(land&&land.n>=8&&!confirm){
  const bar=$('plotTools')
  smallButton('转向',()=>tune(()=>s.turn=(s.turn+1)%8),bar)
  smallButton('寻址',()=>stationAnchor(findHarbour(land,s.anchor)),bar,'suggestLot')
  smallButton(detail?'看全岛':'看驿站',()=>tune(()=>portDraft.detail=!detail),bar)
 }
 if(detail||!land)return portModel(stationSkin(s))
 const copy={n:land.n,tidal:land.tidal,previewCore:tideCore(land),offsetX:land.x,offsetZ:land.z,x:0,z:0,seed:land.seed,rim:land.rim,decor:land.decor,portID:i,previewStation:s}
 yard.display=reefMesh(copy,true)
 showModel(yard.display,'island')
 if(studio?.object!==yard.display)return
 const site=copy.lots.find(o=>o.key==='lodge')
 const pin=document.createElement('span')
 pin.className='roofPin'
 pin.setAttribute('aria-hidden','true')
 $('art').append(pin)
 const p=V()
 studio.locate=camera=>{
  p.set(site.x,site.h,site.z).project(camera)
  pin.style.left=(50+p.x*50)+'%'
  pin.style.top=(50-p.y*50)+'%'
 }
 studio.locate(studio.camera)
}
