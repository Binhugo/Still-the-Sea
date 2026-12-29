// Anchors are fractions of the island's radius. Growth never invalidates an address.
function lotCode(d){
 const id=placeIDs.indexOf(d.key),value=(id<6?id:id+2)*64+d.slot+d.turn*8
 return d.anchor?[value,...d.anchor]:value
}
function lotAt(reef,slot,holder){
 const item=holder||reef.decor?.find(v=>v.slot===slot)
 if(!item?.anchor)return plotCoords(reef,slot)
 const [a,b,k]=item.anchor,rad=reefSize(reef.n),x=a*rad,z=b*rad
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
function canPlace(land,slot,key,anchor){
 if(!anchor){
  const site=plotCoords(land,slot)
  if(blocksWalker(land,site,key))return '请避开精卫'
  for(const o of land.lots||[])if(o.anchor&&o.slot!==slot&&Math.hypot(o.x-site.x,o.z-site.z)<structures[key].r*site.scale+o.r+.25)return '请与其他建筑留出距离'
  return ''
 }
 const pt=lotAt(land,slot,{anchor}),r=structures[key].r*pt.scale
 const d=Math.hypot(pt.x,pt.z)
 if(key!=='deck'&&overWater(land,pt.x,pt.z,r*.54))return '请避开山涧和湖水'
 if(d<r+turnRoom)return '请留出中央的落脚处'
 if(d+r>coastRadius(land,Math.atan2(pt.x,pt.z))*.87||pt.y<1.18)return '离水太近，再往岛上挪一点'
 if(blocksWalker(land,pt,key))return '请避开精卫'
 for(const other of land.lots||[])if(other.slot!==slot&&Math.hypot(other.x-pt.x,other.z-pt.z)<r+other.r+.36)return '离其他建筑太近'
 return ''
}
function plantAnchor(px,py){
 if(!yard.land||yard.detail||yard.moving||studio?.kind!=='island')return
 const box=studio.surface.getBoundingClientRect(),ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2((px-box.left)*2/box.width-1,1-(py-box.top)*2/box.height),studio.camera)
 const hit=ray.intersectObject(studio.object,false)[0]
 if(!hit)return
 const d=reefSize(yard.land.n),p=hit.point
 const anchor=[Math.round(p.x/d*10000)/10000,Math.round(p.z/d*10000)/10000,yard.anchor?.[2]||1]
 const warning=canPlace(yard.land,yard.slot,packState.key,anchor)
 if(warning){$('packNote').textContent=warning;return}
 yard.anchor=anchor
 drawPack()
 $('packNote').textContent='已选新址　·　确认安放后生效'
}
function sizeAnchor(){
 const land=yard.land,slot=yard.slot
 if(!land)return
 const a=plotCoords(land,slot),size=reefSize(land.n)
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
