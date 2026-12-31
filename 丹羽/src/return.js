// A trip is measured by distance from the shore, not by real-world time.
// Disembarking and landing in place, even across reloads, never ages an island.
const mooredSince=new Set(),reunions=new Map()
function touchShore(land){
 if(!land)return
 const i=shoreIndex(land)
 if(i<0)return
 hearth.life[i]??={stage:0,mem:0,away:false}
 mooredSince.add(land)
}
function rememberShores(){
 for(const land of mooredSince){
  if(metersTo(pos,land)<reefRadius(land)+125)continue
  const cell=hearth.life[shoreIndex(land)]
  if(cell)cell.away=true
  mooredSince.delete(land)
  reunions.delete(land)
 }
 for(const land of nearReefs){
  const i=shoreIndex(land),cell=hearth.life[i]
  if(!cell?.away||metersTo(pos,land)>reefRadius(land)+55)continue
  cell.away=false
  cell.stage=min(3,cell.stage+1)
  reunions.set(land,{time:t,angle:Math.atan2(pos.x-land.x,pos.z-land.z),story:''})
  // Add only the new leaves and nest. Never rebuild the shore as it comes into view.
  if(land.mesh)livingShore(land,land.mesh,i)
 }
 for(const [land] of reunions)if(metersTo(pos,land)>reefRadius(land)+125)reunions.delete(land)
}
// Choose the lee of a real breakwater, or the most extended side of a natural island.
function shelteredSide(land,i){
 let angle=land.seed*.031,extent=0
 for(let j=0;j<land.radii.length;j++){
  const r=land.radii[j]
  if(r>extent){extent=r;angle=j*shoreStep}
 }
 let edge=extent,dx=sin(angle)*extent,dz=cos(angle)*extent
 for(const cell of shelf.edits){
  if(cell.id!==i)continue
  const x=cell.x+shelf.root.position.x-land.x,z=cell.z+shelf.root.position.z-land.z
  const d=Math.hypot(x,z)
  if(d<=edge)continue
  angle=Math.atan2(x,z);edge=d;dx=x;dz=z
 }
 const reach=min(21,7+.26*extent)
 return {angle,x:dx+cos(angle)*reach*.44,z:dz-sin(angle)*reach*.44,r:reach}
}
function livingShore(land,mesh,i){
 const cell=hearth.life[i]
 if(!cell||cell.stage<1)return
 const bay=land.lee||(land.lee=shelteredSide(land,i))
 if(cell.stage<2||land.n<3)return
 const random=seeded(land.seed^4903)
 const a=bay.angle+.22
 if(!land.reedBed){
  const reeds=group(mesh)
  land.reedBed=reeds
  for(let j=0;j<39;j++){
   const angle=a+(random()-.5)*min(1.14,14/reefSize(land.n))
   const d=coastRadius(land,angle)*(.82+random()*.091)
   const x=d*sin(angle),z=d*cos(angle),h=landY(land,land.x+x,land.z+z)
   if(h<.54||overWater(land,x,z)||land.obstacles.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+.39))continue
   const height=.46+.87*random(),lean=.14+random()*.36
   const p=[x,h-.19,z],tip=[x+lean,h+height,z-.07]
   paper(reeds,[[0x90a26e,p,[x+.087,h,z+.014],tip],[0x537d68,p,[x-.04,h,z+.08],tip],
    [0x64855a,p,[x-.06,h+.34,z+.12],[x-.26,h+height*.75,z]]])
   if(j%3)continue
   paper(reeds,[[0xf5dfab,tip,[tip[0]-.081,tip[1]+.13,z],[tip[0]+.12,tip[1]+.39,z]],
    [0xc3ac76,tip,[tip[0]+.085,tip[1]+.19,z],[tip[0]+.12,tip[1]+.39,z]]])
  }
  if(sheets.has(reeds))folded(reeds)
 }
 if(cell.stage<3||land.n<5||land.wildNest||hasPlace(land,'nest'))return
 // The natural nest follows the safe verge. Player buildings always get first choice.
 for(let j=0;j<32;j++){
  const angle=a+j*shoreStep,d=coastRadius(land,angle)*.698
  const x=sin(angle)*d,z=cos(angle)*d,y=landY(land,land.x+x,land.z+z)
  if(y<1.04||d<turnRoom+.91||overWater(land,x,z,.7))continue
  if(land.obstacles.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+1.01))continue
  if(land.boulders.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+.6&&o.h>y-.12))continue
  const model=structureModel('nest')
  model.position.set(x,y,z);model.scale.setScalar(.61);mesh.add(model)
  land.wildNest={x,y,z,r:.64,h:y+.91,scale:.61,model}
  land.obstacles.push(land.wildNest)
  break
 }
}
// Two small patches of quieter water can coexist across a narrow causeway.
// Their world-space coordinates are refreshed after every floating-origin shift.
function leeWaters(dt){
 const patches=uniforms.lee.value
 for(let j=0;j<2;j++){
  const u=patches[j],land=u.island
  if(!land||!land.lee||!nearReefs.includes(land)){u.island=null;u.w=0}
 }
 for(const land of nearReefs){
  if(!land.lee||patches.some(u=>u.island===land))continue
  const u=patches.find(q=>!q.island)
  if(!u)break
  u.island=land
 }
 for(const u of patches){
  const land=u.island
  if(!land)continue
  const bay=land.lee
  u.x=land.x+bay.x;u.y=land.z+bay.z;u.z=bay.r
  u.w+=(.78-u.w)*(1-exp(-dt*2.2))
 }
}
