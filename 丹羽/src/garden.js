// Anchors are fractions of the island's radius. Growth never invalidates an address.
function lotCode(d){
 const id=placeIDs.indexOf(d.key),value=(id<6?id:id+2)*64+d.slot+d.turn*8
 return d.anchor?[value,...d.anchor]:value
}
function lotAt(reef,slot,holder){
 const item=holder||reef.decor?.find(v=>v.slot===slot)
 if(!item?.anchor)return plotCoords(reef,slot)
 const [a,b,k]=item.anchor,rad=reefSize(tideCore(reef)),x=a*rad,z=b*rad
 return {x,z,y:landY(reef,reef.x+x,reef.z+z),scale:k*min(1,max(.61,rad/12))}
}
function blocksWalker(land,site,key){
 const dx=land.x+site.x,dz=land.z+site.z
 const hit=p=>(p.x-dx)**2+(p.z-dz)**2<(structures[key].r*site.scale+turnRoom+.03)**2
 if(stride.jump){
  const {from,to}=stride.jump,u=to.x-from.x,v=to.z-from.z
  const f=max(0,min(1,((dx-from.x)*u+(dz-from.z)*v)/max(.001,u*u+v*v)))
  if(hit({x:from.x+f*u,z:from.z+f*v}))return true
 }
 return hit(pos)||!!(stride.step&&hit(stride.step.to))
}
// Test the foundation at spring tide and leave a way around the building.
function springFooting(land,pt,r,slot,occupied=land.lots||[]){
 const issue='满潮会漫过地基，再向里挪一点'
 const dry=(x,z)=>landY(land,x,z)>max(1.07,1.08*tideFactor(x+(land.offsetX||0),z+(land.offsetZ||0))+.14)
 const cx=pt.x+land.x,cz=pt.z+land.z
 if(!dry(cx,cz))return issue
 let wide=0
 for(let j=0;j<12;j++){
  const s=sin(j*PI/6),c=cos(j*PI/6)
  if(!dry(cx+r*s,cz+r*c))return issue
  const x=cx+(r+turnRoom)*s,z=cz+(r+turnRoom)*c
  if(!dry(x,z)||overWater(land,x-land.x,z-land.z,.38))continue
  if(occupied.some(l=>l.slot!==slot&&Math.hypot(x-l.x-land.x,z-l.z-land.z)<l.r+turnRoom*.73))continue
  wide++
 }
 return wide<3?'给精卫留一段能走过的干岸':''
}
// Preview, build, resizing and both halves of a swap share this test.
function canPlace(land,slot,key,anchor,items=land.decor||[]){
 if(anchor&&(!Array.isArray(anchor)||anchor.length!==3||!anchor.every(Number.isFinite)||
    Math.hypot(anchor[0],anchor[1])>1||anchor[2]<.75||anchor[2]>1.2))return '请在岛上选址'
 const pt=lotAt(land,slot,{anchor}),r=structures[key].r*pt.scale
 const d=Math.hypot(pt.x,pt.z)
 if(blocksWalker(land,pt,key))return '请避开精卫'
 if(key!=='deck'&&overWater(land,pt.x,pt.z,r*.54))return '请避开山涧和湖水'
 if(d<r+turnRoom)return '请留出中央的落脚处'
 if(d+r>coastRadius(land,Math.atan2(pt.x,pt.z))*.87||pt.y<1.18)return '离水太近，再往岛上挪一点'
 for(const lot of land.lots||[])if(lot.slot>=8&&lot.slot!==slot&&metersTo(pt,lot)<r+lot.r+.25)
  return lot.key==='lodge'?'请给驿站留些位置':'请避开系结处'
 for(const item of items)if(item.slot!==slot){
  const other=lotAt(land,item.slot,item)
  if(metersTo(pt,other)<r+structures[item.key].r*other.scale+.25)return '离其他建筑太近'
 }
 // Check the bearing surface, including high ridges above the terrace.
 const base=r*(key==='plum'||key==='vane'?.26:key==='mill'?.42:.8)
 const occupied=(land.lots||[]).filter(l=>l.slot>=8)
 for(const item of items)if(item.slot!==slot){
  const q=lotAt(land,item.slot,item)
  occupied.push({...q,slot:item.slot,r:structures[item.key].r*q.scale})
 }
 const problem=springFooting(land,pt,base,slot,occupied)
 if(problem)return problem
 for(let j=0;j<8;j++){
  const x=pt.x+sin(j*PI/4)*base,z=pt.z+cos(j*PI/4)*base
  const h=landY(land,land.x+x,land.z+z)-pt.y
  if(h>.38*pt.scale||h<-.66*pt.scale)return '坡面太陡，请换一处平地'
 }
 for(const other of nearReefs){
  if(other===land||!other.mesh)continue
  const x=land.x+pt.x,z=land.z+pt.z
  if(landY(other,x,z)>pt.y+.08)return '这里已被邻岛覆盖'
  for(const lot of other.lots||[]){
   const s=other.mesh.scale.x
   if(Math.hypot(other.x+s*lot.x-x,other.z+s*lot.z-z)<r+s*lot.r+.25)return '离邻岛建筑太近'
  }
 }
 return ''
}
function pairedLot(land,key,slot){
 const other=key==='mill'?'dew':key==='dew'?'mill':null
 return other&&land.lots?.find(v=>v.slot!==slot&&v.key===other)
}
function suggestLot(){
 const {land,slot}=yard,key=packState.key
 const partner=pairedLot(land,key,slot),start=lotAt(land,slot,{anchor:yard.anchor})
 const k=yard.anchor?.[2]||1,rad=reefSize(tideCore(land))
 let found,best=Infinity
 const consider=(x,z)=>{
  const a=[Math.round(x/rad*10000)/10000,Math.round(z/rad*10000)/10000,k]
  const at={x:a[0]*rad,z:a[1]*rad},shift=metersTo(start,at)
  if(shift<1.1)return
  const score=shift+(partner&&metersTo(partner,at)>8?rad*3:0)
  if(score>=best||canPlace(land,slot,key,a))return
  best=score;found=a
 }
 // Try the useful radius first so a distant slot can still pair with a wheel.
 if(partner)for(const d of [7,5])for(let j=0;j<24;j++)
  consider(partner.x+d*sin(j*PI/12),partner.z+d*cos(j*PI/12))
 for(const d of [.54,.42,.64,.32,.22])for(let j=0;j<32;j++)
  consider(rad*d*sin(j*PI/16),rad*d*cos(j*PI/16))
 if(!found){$('packNote').textContent='附近没有合适的空地，试试缩小物件或扩岛。';return}
 yard.anchor=found
 drawPack()
 $('packNote').textContent='已预选一处平地，确认后生效。'
}
function plantAnchor(px,py){
 if(portDraft.tab&&portDraft.tab!=='lodge')return
 if(!yard.land||yard.detail||yard.moving||studio?.kind!=='island')return
 const box=studio.surface.getBoundingClientRect(),ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2((px-box.left)*2/box.width-1,1-(py-box.top)*2/box.height),studio.camera)
 const hit=ray.intersectObject(studio.object,false)[0]
 if(!hit)return
 const d=reefSize(tideCore(yard.land)),p=hit.point
 const anchor=[Math.round(p.x/d*10000)/10000,Math.round(p.z/d*10000)/10000,yard.anchor?.[2]||1]
 if(portDraft.tab==='lodge')return stationAnchor(anchor)
 const warning=canPlace(yard.land,yard.slot,packState.key,anchor)
 if(warning){$('packNote').textContent=warning;return}
 yard.anchor=anchor
 drawPack()
 $('packNote').textContent='已选新址　·　确认安放后生效'
}
function sizeAnchor(){
 const land=yard.land,slot=yard.slot
 if(!land)return
 const a=plotCoords(land,slot),size=reefSize(tideCore(land))
 const [x,z,k]=yard.anchor||[a.x/size,a.z/size,1]
 yard.anchor=[x,z,k===1?1.2:k===1.2?.75:1]
 drawPack()
}
function weaveNest(root,pin,tier,wood){
 const draw=seeded(745)
 const straw=[0xd4ac74,0x876340,0xb38756]
 for(let i=0;i<3;i++){
  const a=i*PI*2/3
  pin([.55*sin(a),-.22,.55*cos(a)],[.23*sin(a),.9,.23*cos(a)],.095,.081,wood)
 }
 tier(.75,.1,.52,.65,straw,10)
 for(let j=0;j<4;j++)for(let i=0;i<10;i++){
  const a=(i+.33*j)*PI/5,b=a+.91
  const r=.52+.087*j+.07*draw(),h=.87+j*.087
  pin([r*sin(a),h+.1*draw(),r*cos(a)],[r*sin(b),h+.055*draw(),r*cos(b)],.063,.029,straw,4)
 }
 for(let i=0;i<3;i++){
  const a=i*2.1
  tier(.92,.18,.124,.105,[0xe7ebdf,0xe6cda3,0xeeeada],6,.24*cos(a),.22*sin(a))
  tier(1.1,.073,.106,.024,[0xfefae3,0xd3d6c1],6,.24*cos(a),.22*sin(a))
 }
}
