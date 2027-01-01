// There is one mass ledger: reef.n. Marked stones and shelf.edits are
// independent location records within that mass, not extra resources.
const placedStones=o=>o.marks
function seaPoint(p){return {x:p[1]+shelf.root.position.x,z:p[2]+shelf.root.position.z}}
function stoneCoords(point){
 return [Math.round((point.x-shelf.root.position.x)*100)/100,Math.round((point.z-shelf.root.position.z)*100)/100]
}
function nearTidalBed(p){
 const q=shorePatch(p.x,p.z)
 return q&&q.kind!==2&&metersTo(q,p)<67
}
function landBlocked(p){
 return isProtectedSea(p)||obstacleAtSea(p.x,p.z,1.85)
}
function storeLanding(land,point,n,manual,source){
 if(source!=='player'&&source!=='shard')return
 const id=shoreIndex(land),[x,z]=stoneCoords(point),kind=Number(manual)
 const saved=placedStones(ocean).find(m=>m[0]===id&&m[4]===kind&&m[5]===Number(source==='shard')&&(m[1]-x)**2+(m[2]-z)**2<(kind?.001:1.56))
 if(saved)saved[3]+=n
 else if(ocean.marks.length<30000)ocean.marks.push([id,x,z,n,kind,Number(source==='shard')])
 ocean.revision++
}
// Keep the original centre on a narrow spit. Outlying stones form their own
// triangles so an island's notional radius cannot silently seal a channel.
function effectiveCore(reef){
 if(!reef.tidal)return reef.n
 let loose=0
 const x=reef.x-shelf.root.position.x,z=reef.z-shelf.root.position.z
 for(const a of shelf.edits)if(a.id===shoreIndex(reef)&&(a.x-x)**2+(a.z-z)**2>16)loose+=a.n
 return max(1,reef.n-loose)
}
function tideCore(reef){
 if(reef.previewCore)return reef.previewCore
 if(!reef.tidal)return reef.n
 const id=shoreIndex(reef)
 return max(effectiveCore(reef),hearth.stations[id]?8:1,...(reef.decor||[]).map(o=>structures[o.key].min))
}
function markCauseway(point,id,n){
 const [x,z]=stoneCoords(point)
 let dot=nearShoal(point,1.25)
 if(dot&&dot.id===id)dot.n+=n
 else if(shelf.edits.length<21000){dot={x,z,n,id};shelf.edits.push(dot)}
 else return null
 stampShoal(dot);shelf.nextScan=0
 return dot
}
function nearbyMovable(){
 if(!ocean.marks.length||!atEbb()||!flying||paused||pending||seaMoment.move||coast.mode==='circle'||stride.jump||groundMode()&&!settled()||pos.y>36)return null
 let candidate=null,best=settled()?10:25
 const ox=pos.x-shelf.root.position.x,oz=pos.z-shelf.root.position.z
 for(const m of ocean.marks){
  const x=m[1]-ox,z=m[2]-oz
  if(Math.abs(x)>best||Math.abs(z)>best)continue
  const d=Math.hypot(x,z)+max(0,x*sin(yaw)+z*cos(yaw))*.64
  if(d<best){best=d;candidate=m}
 }
 return candidate
}
function stoneGuard(m){
 const [id,,,amount,kind]=m,land=isles[id]
 if(!land||!amount||!ocean.marks.includes(m))return '潮痕已变，请再选一石'
 const p=seaPoint(m),n=land.n-1
 if(kind&&!shelf.edits.some(v=>v.id===id&&v.x===m[1]&&v.z===m[2]&&v.n>0))return '旧岸没有可辨认的落点'
 if(n<1&&(mooring(id)||hearth.former.includes(id)))return '这块石头系着归家的绳结'
 if(n<1&&(routes.some(r=>r[0]===id||r[1]===id)||journal.stay?.id===id||mail||land.name))return '这里还留着航线、岛名或伙伴'
 if(hearth.stations[id]&&n<8)return '驿站至少需要八石'
 if(n===7){
  const rank=stationRank(),next=stationRanks.filter(a=>rank.grown-1>=a[0]).at(-1)?.[1]||0
  if(next<houseCount())return '这座岛维系着驿站名额'
 }
 if(land.decor?.length&&(land.decor.length>decorLimit(n)||land.decor.some(a=>structures[a.key].min>n)))return '石下托着岛上的营造'
 if(land.lots?.some(a=>Math.hypot(land.x+a.x-p.x,land.z+a.z-p.z)<a.r+1.3))return '石下托着岛上的营造'
 if(mooring(id)&&metersTo(p,land)<2.5&&n<3)return '请为绳结留一块稳固的地基'
 if(falls.length)return '等这一投落稳'
 if(!maySave)return '请先确认海图中的保存状态'
 return ''
}
function stoneDestination(){
 const d=settled()?4.7:max(4,shelf.range+sin(tilt)*9),a=yaw+(settled()?stride.facing:0)
 const x=pos.x-sin(a)*d,z=pos.z-cos(a)*d
 return V(x,max(.12,swell(x,z),groundSurface(x,z)),z)
}
function resetTransfer(){
 if(seaMoment.move){
  speed=seaMoment.move.speed
  const sketch=seaMoment.move.sketch
  if(sketch){shelf.root.remove(sketch);sketch.geometry.dispose()}
  seaMoment.released=t+.34
 }
 seaMoment.move=null
 cargo.held=false;keys.Space=false
 throttle.throwing=false
 touchReleases.get('drop')()
 $('drop').classList.remove('sliding')
}
function putBack(){
 if(!seaMoment.move)return
 resetTransfer()
 showLine('石头留在原处',1.6)
}
function liftOrPlace(){
 if(!flying||paused||pending||stride.jump||groundMode()&&!settled()||t<seaMoment.released)return
 if(seaMoment.move){
  if(t-seaMoment.move.since<.25)return
  return finishMove(stoneDestination())
 }
 const m=nearbyMovable()
 if(!m)return showLine(atEbb()?'靠近自己投过的石头再衔起':'潮退后，可以衔起旧石',1.9)
 const reason=stoneGuard(m)
 if(reason)return showLine(reason)
 if(shelf.mode)toggleShaping()
 resetTransfer()
 seaMoment.move={m,since:t,speed:max(12,speed),sketch:missingShore(m)}
 if(settled()&&metersTo(seaPoint(m),pos)<5)riseFromLand()
 showLine(isTouch()?'对准落点再点「放下」　·　可随时放回':'Y 放下　·　O 放回原处',2.5)
}
function rekeyIsland(v,gone){
 const idx=i=>i>gone?i-1:i
 const entries=o=>Object.fromEntries(Object.entries(o||{}).filter(([k])=>+k!==gone).map(([k,x])=>[idx(+k),x]))
 const h=v.hearth
 h.home=idx(h.home);h.former=h.former.map(idx)
 for(const k of ['life','stations','displays'])h[k]=entries(h[k])
 h.lanes=Object.fromEntries(Object.entries(h.lanes).map(([k,x])=>[k.split('/').map(y=>idx(+y)).join('/'),x]))
 for(const k of ['names','places','rim'])v[k]=entries(v[k])
 for(const row of v.links){row[0]=idx(row[0]);row[1]=idx(row[1])}
 for(const row of [...v.shoals,...v.ocean.marks])row[0]=idx(row[0])
 v.ocean.spits=v.ocean.spits.filter(i=>i!==gone).map(idx)
 if(v.book.stay)v.book.stay.id=idx(v.book.stay.id)
 v.visits=v.visits.filter(i=>i!==gone).map(idx)
 v.reefs.splice(gone,1);v.last=idx(v.last)
}
// Construct and validate the complete candidate before modifying any live object.
// Saving during a carry is identical to returning the stone to its original site.
function moveProposal(m,dest){
 const id=m[0],land=isles[id],[dx,dz]=stoneCoords(dest)
 const v=JSON.parse(voyageText()),a=v.ocean
 const ix=ocean.marks.indexOf(m)
 if(--a.marks[ix][3]===0)a.marks.splice(ix,1)
 if(m[4]){
  const k=v.shoals.findIndex(r=>r[0]===id&&r[1]===m[1]&&r[2]===m[2])
  if(k<0)return null
  if(--v.shoals[k][3]===0)v.shoals.splice(k,1)
 }
 const src=v.reefs[id]
 --src[2]
 // Empty islands are removed only when every reference has been checked.
 let to=-1,best=23
 for(let i=0;i<v.reefs.length;i++){
  const [x,z,n]=v.reefs[i]
  if(!n)continue
  const d=Math.hypot(x-dest.x,z-dest.z)
  if(d<best||Math.floor(x/16)===Math.floor(dest.x/16)&&Math.floor(z/16)===Math.floor(dest.z/16)){
   to=i;best=d
  }
 }
 for(const [key,x,z] of v.shoals){
  const d=Math.hypot(x-dx,z-dz)
  if(d<best&&d<16){to=key;best=d}
 }
 const lastStone=src[2]===0
 if(to<0){
  to=lastStone?id:v.reefs.length
  v.reefs[to]=[dest.x,dest.z,0,lastStone?land.seed:(dx*1597+dz*83)|0]
  a.spits=a.spits.filter(i=>i!==to)
  a.spits.push(to)
  if(lastStone)delete v.rim[id]
 }
 if(!a.spits.includes(to)&&!v.shoals.some(row=>row[0]===to))a.spits.push(to)
 v.reefs[to][2]++
 const dot=v.shoals.find(r=>r[0]===to&&(r[1]-dx)**2+(r[2]-dz)**2<1.56)
 if(dot)dot[3]++
 else v.shoals.push([to,dx,dz,1])
 const x=dot?.[1]??dx,z=dot?.[2]??dz
 const prev=a.marks.find(r=>r[0]===to&&r[1]===x&&r[2]===z&&r[4]===1&&r[5]===m[5])
 if(prev)prev[3]++
 else a.marks.push([to,x,z,1,1,m[5]])
 // Do not leave an island origin behind after moving its foundation.
 if(src[2]&&land.tidal&&metersTo(seaPoint(m),land)<2.5&&!mooring(id)&&!land.decor?.length){
  const next=v.shoals.find(r=>r[0]===id)
  if(next&&v.shoals.filter(r=>r[0]===id).reduce((s,r)=>s+r[3],0)===src[2]){
   src[0]=next[1]+shelf.root.position.x;src[1]=next[2]+shelf.root.position.z
  }
 }
 v.last=guide&&goal!==land?shoreIndex(goal):to
 const gone=lastStone&&id!==to?id:-1
 if(gone>=0)rekeyIsland(v,gone)
 a.revision++;v.hearth.written=Date.now()
 const raw=JSON.stringify(v)
 return readVoyage(raw)?{v,raw,gone,to:to-(gone>=0&&to>gone?1:0)}:null
}
function finishMove(dest){
 if(!seaMoment.move)return
 const m=seaMoment.move.m,msg=stoneGuard(m)
 if(msg)return showLine(msg)
 if(landBlocked(dest))return showLine('为这片原有的岸，留一点空隙')
 if(metersTo(dest,seaPoint(m))<1.28)return putBack()
 const next=moveProposal(m,dest)
 if(!next)return showLine('这里无法放稳，石头仍在原处')
 const {v,raw,gone,to}=next
 try{
  if(localStorage.getItem(saveKey)!==lastWritten)throw Error('changed')
  localStorage.setItem(saveKey,raw)
  if(localStorage.getItem(saveKey)!==raw)throw Error('unwritten')
 }catch{
  resetTransfer();maySave=false
  return showLine('未能保存，石头已放回。请先导出进度')
 }
 const old=isles[m[0]],was=old.n
 if(gone>=0){
  detachLand(old);isles.splice(gone,1)
  mooredSince.delete(old);reunions.delete(old)
  if(windTrip.tracked===old)windTrip.tracked=null
 }
 lastWritten=raw;hearth=v.hearth;routes=v.links
 if(journal.stay)journal.stay.id=v.book.stay.id
 ocean=v.ocean
 // Rebind live, unaffected coves to the committed snapshot after an atomic move.
 for(const tile of estuary.tiles.values())for(const c of tile.coves){
  const next=ocean.bays.find(b=>b.x===c.bay.x&&b.z===c.bay.z)
  if(next)c.bay=next
 }
 for(const w of estuary.watch.values())w.bay=ocean.bays.find(b=>b.x===w.bay.x&&b.z===w.bay.z)||w.bay
 const origin=seaPoint(m)
 disturbWater(origin.x,origin.z)
 disturbWater(dest.x,dest.z)
 disturbWater(old.x,old.z,reefRadius(old)*1.3+6)
 const changed=new Set()
 for(let i=0;i<v.reefs.length;i++){
  const [x,z,n,seed]=v.reefs[i]
  let r=isles[i]
  if(!r){r=isles[i]={x,z,n,seed,time:t};changed.add(r)}
  if(r.n!==n||r.x!==x||r.z!==z||i===to||r===old)changed.add(r)
  r.n=n;r.x=x;r.z=z;r.ordinal=i
 }
 rebuildShelves(v)
 for(const r of changed){
  r.tidal=v.ocean.spits.includes(shoreIndex(r))
  disturbWater(r.x,r.z,reefRadius(r)*1.3+6)
  if(metersTo(r,pos)<280)rebuildLand(r,was)
  else {detachLand(r);shapeCoast(r)}
 }
 goal=isles[v.last]
 arrangeReefs(0)
 if(groundMode()&&coast.reef===old&&gone>=0)coast.reef=isles[to]
 resetTransfer()
 splashAt(dest)
 if(document.documentElement.hasAttribute('data-taptap'))window.dispatchEvent(new Event('sea-saved'))
 showLine('这颗石头，在这里落了脚',2)
}
function rebuildShelves(v){
 for(const mesh of shelf.chunks.values()){shelf.root.remove(mesh);mesh.geometry.dispose()}
 shelf.chunks.clear();shelf.heights.clear();shelf.dirty.clear()
 shelf.edits=[];shelf.nextScan=0
 loadShoals(v)
}

const fromStone=sounding.clone()
scene.add(fromStone)
for(const o of fromStone.children){
 o.material=o.material.clone();o.material.color.setHex(0x91e6ee);o.material.transparent=true;o.material.opacity=.6
}
function updateStoneHandle(moving){
 const hold=!!seaMoment.move
 // Keep per-frame time bounded even in a very old save.
 if(t>=(seaMoment.seekAt||0)||seaMoment.lastEdit!==ocean.revision||seaMoment.seekHold!==hold){
  seaMoment.choice=nearbyMovable();seaMoment.seekAt=t+.10
  seaMoment.lastEdit=ocean.revision;seaMoment.seekHold=hold
 }
 const choice=seaMoment.choice
 const active=moving&&(hold||!!choice&&atEbb())&&!stride.jump
 touchAction('liftStone',active,hold?'放下':'衔起')
 touchAction('returnStone',hold,'放回')
 const label=$('strand')
 const hide=!active||isTouch()
 if(label.hidden!==hide)label.hidden=hide
 if(!label.hidden){
  const msg=hold?'Y 放下　·　滚轮调距　·　O 放回':'退潮可衔石　·　Y 衔起'
  if(label.textContent!==msg)label.textContent=msg
 }
}


// Translucent cut-paper facets mark only the ground that this one stone supports.
// Sample the same triangles as the walker, without altering collision or the save.
const wornInk=new T.MeshBasicMaterial({color:0x9fe8f3,transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide})
function missingShore(m){
 const before=isles[m[0]],at=seaPoint(m),field=new Map(),root=shelf.root.position
 for(const a of shelf.edits){
  if(Math.abs(a.x-m[1])>20||Math.abs(a.z-m[2])>20)continue
  if(m[4]&&a.id===m[0]&&a.x===m[1]&&a.z===m[2]){
   if(a.n>1)stampShoal({...a,n:a.n-1},field)
  }else stampShoal(a,field)
 }
 const n=tideCore(before)-Number(!before.tidal||metersTo(at,before)<=4)
 const after=n>0?{...before,n,mesh:null,tidal:false,obstacles:[]}:null
 if(after){shapeCoast(after);terrainFeatures(after)}
 const read=(i,j)=>field.get(i+','+j)??-1.5
 const vertices=[],step=.55
 const sample=(x,z)=>{
  let y=max(tidelandY(x,z),shoalFloor(x,z,read),after?landY(after,x,z):0)
  for(const r of nearReefs)if(r!==before)y=max(y,landY(r,x,z))
  return y
 }
 const vertex=(x,z)=>vertices.push(x-root.x,groundSurface(x,z)+.068,z-root.z)
 for(let i=-17;i<17;i++)for(let j=-17;j<17;j++){
  const x=at.x+i*step,z=at.z+j*step,a=x+.5*step,b=z+.5*step
  if(groundSurface(a,b)<=max(sample(a,b),tideAt(a,b))+.057)continue
  vertex(x,z);vertex(x+step,z);vertex(x,z+step)
  vertex(x+step,z);vertex(x+step,z+step);vertex(x,z+step)
 }
 if(!vertices.length)return null
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 const mark=new T.Mesh(g,wornInk)
 shelf.root.add(mark)
 return mark
}
