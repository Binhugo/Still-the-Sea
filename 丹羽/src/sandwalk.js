const onMadeLand=()=>settled()&&!coast.reef?.wild
function footingAt(x,z){
 const q=shorePatch(x,z)
 if(!q)return findReef({x,z},nearReefs)||shoalOwner({x,z})
 const sand=floorAtPatch(q,x,z),block=shoalFloor(x,z)
 let top=max(sand,block),owner=block>sand?shoalOwner({x,z}):q
 for(const r of nearReefs){
  const y=landY(r,x,z)
  if(y>top){top=y;owner=r}
 }
 return top>tideAt(x,z)?owner:null
}
// Test the complete step, including the water level when the bird gets there.
function shoreStepSafe(a,b,delay){
 const d=metersTo(a,b),n=Math.ceil(d/.28)
 for(let j=1;j<=n;j++){
  const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n
  if(!safeShoreY(x,z,groundSurface(x,z),delay)||!safeFoot(x,z,turnRoom,true)||!roomToTurn(x,z))return false
 }
 return true
}
function pathToDry(){
 const dirs=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]
 const origin={x:pos.x,z:pos.z,u:0,v:0,d:0},queue=[origin],seen=new Set([0])
 let best=null,peak=groundSurface(pos.x,pos.z)+.15
 // Search only at the waterline, with a bounded number of cells. A distant
 // safe stone across a channel must never be selected through open water.
 const targets=[]
 for(const r of nearReefs)if(metersTo(r,pos)<19)targets.push(r)
 for(const dot of shelf.edits){
  const x=dot.x+shelf.root.position.x,z=dot.z+shelf.root.position.z
  if(Math.hypot(x-pos.x,z-pos.z)<19)targets.push({x,z})
 }
 targets.sort((a,b)=>metersTo(a,pos)-metersTo(b,pos))
 const pick=b=>{const path=[];while(b&&b!==origin){path.unshift(b);b=b.parent}return path}
 for(const target of targets.slice(0,6))if(metersTo(pos,target)>.6&&shoreStepSafe(pos,target,.65+metersTo(pos,target)/3))return [target]
 if(!targets.length&&tidalLevel()>.58)return []
 for(let j=0;j<queue.length&&j<165;j++){
  const a=queue[j]
  for(const [du,dv] of dirs){
   const u=a.u+du,v=a.v+dv,id=u*128+v
   if(seen.has(id))continue
   const b={x:pos.x+u*1.17,z:pos.z+v*1.17,u,v,d:a.d+1.17*Math.hypot(du,dv),parent:a}
   if(b.d>15||!shoreStepSafe(a,b,.4+b.d/2.9))continue
   seen.add(id)
   const y=groundSurface(b.x,b.z)
   if(y>=1.28)return pick(b)
   if(y>peak){peak=y;best=b}
   queue.push(b)
  }
 }
 return best?pick(best):[]
}
function beginDryWalk(path){
 const a=path.map(p=>({x:p.x,z:p.z}))
 seaMoment.escape={...a[0],route:a.slice(1),best:Infinity,expires:t+1}
}
function escapeStep(){
 const e=seaMoment.escape,d=metersTo(pos,e)
 if(d<.36){
  if(e.route.length){Object.assign(e,e.route.shift(),{best:Infinity});return escapeStep()}
  seaMoment.escape=null
  return {moving:false,dir:yaw+stride.facing,fast:false}
 }
 if(d<e.best-.05){e.best=d;e.expires=t+.75}
 return {moving:true,dir:Math.atan2(pos.x-e.x,pos.z-e.z),fast:false}
}
function avoidTide(){
 const q=seaMoment.near
 if(!q||stride.jump)return false
 const height=groundSurface(pos.x,pos.z)
 if(seaMoment.escape&&t>seaMoment.escape.expires){seaMoment.escape=null;riseFromLand();return true}
 if(height>=1.26||seaTime()>120||height>tidalLevel(10)+.17)return false
 const step=walkInput()
 if(height<tidalLevel()+.096||(!step.moving&&!stride.step&&!seaMoment.escape)){
  const path=height>tidalLevel()+.102?pathToDry():[]
  if(!path.length){riseFromLand();return true}
  beginDryWalk(path)
 }
 return false
}
