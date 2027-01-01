// World-space wakes keep the path of the last second, even when looking back.
const wake=uniforms.wash.value
let lastWake=-1
function sampleWake(){
 if(t-lastWake>.115||Math.hypot(wake[0].x-pos.x,wake[0].y-pos.z)>6){
  for(let i=wake.length-1;i>1;i--)wake[i].copy(wake[i-1])
  wake[1].copy(wake[0])
  lastWake=t
 }
 wake[0].set(pos.x,pos.z,t,max(0,min(1,(4.1-pos.y)*.39))*min(1,speed/20))
 uniforms.glide.value.z=wake.some(p=>p.w>.01&&p.z>t-1.02)?1:0
}
uniforms.plumeInk={value:V(.827,.90,.933)}
const plumes=[],plumeBody=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,uniforms,
 vertexShader:`
  attribute float weight;varying float alpha;
  void main(){alpha=weight;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}
 `,
 fragmentShader:`
  varying float alpha;uniform vec3 plumeInk;
  void main(){gl_FragColor=vec4(plumeInk,alpha);}
 `
})
for(const w of wings){
 const geo=new T.BufferGeometry(),steps=30,idx=[]
 const points=new T.BufferAttribute(new Float32Array(steps*6),3).setUsage(T.DynamicDrawUsage)
 const alpha=new T.BufferAttribute(new Float32Array(steps*2),1).setUsage(T.DynamicDrawUsage)
 for(let i=0;i<steps-1;i++){
  const j=i*2;idx.push(j,j+1,j+2,j+1,j+2,j+3)
 }
 geo.setAttribute('position',points);geo.setAttribute('weight',alpha);geo.setIndex(idx)
 const ribbon=new T.Mesh(geo,plumeBody)
 ribbon.frustumCulled=false;ribbon.visible=false;scene.add(ribbon)
 const spare=Array.from({length:steps},()=>({point:V(),time:0,amount:0,c:1,s:0}))
 plumes.push({w,ribbon,points,alpha,steps,stamps:[],spare,lastTime:-1})
}
const wingPoint=V()
function setTrailInk(key){
 const color=uniforms.plumeInk.value
 if(key==='argent')color.set(.887,.94,1)
 else if(!key&&journal.ending==='fly')color.set(.99,.793,.41)
 else if(key==='star')color.set(1,.778,.376)
 else if(key==='foam')color.set(.48,.94,.93)
 else color.set(.827,.90,.933)
}
function leaveTrails(){
 const tinted=journal.dress.slots.trail||journal.ending==='fly'
 setTrailInk(journal.dress.slots.trail)
 const strength=min(1,max(tinted?min(.62,speed/23):0,(speed-20)/14,-tilt-.2,Math.abs(bank)-.2))*(1-coast.fold)
 for(const item of plumes){
  const {w,ribbon,points,alpha,steps,stamps,spare}=item
  const active=strength>.02&&!first&&flying&&!settled()
  if(!active&&!stamps.length)continue
  const tip=w.tip.localToWorld(wingPoint.fromArray(w.feathers[0].end))
  if(!boundToCoast()&&flying&&speed>14&&pos.y<2.65&&t-item.lastTime>.014){
   const surface=swell(tip.x,tip.z)
   if(surface>tip.y-1.4&&groundSurface(tip.x,tip.z)<.1)
    sprayBit(tip.x,surface+.12,tip.z,w.s*cos(yaw)*1.9,1.45,-w.s*sin(yaw)*1.9,.037,.4)
  }
  const reset=stamps.length&&stamps[0].point.distanceToSquared(tip)>24
  while(stamps.length&&(reset||t-stamps[stamps.length-1].time>.42))spare.push(stamps.pop())
  if(active){
   if(t-item.lastTime>.014||!stamps.length){
    const next=stamps.length===steps?stamps.pop():spare.pop()
    next.point.copy(tip)
    next.time=t;next.amount=strength
    next.c=cos(yaw);next.s=sin(yaw)
    stamps.unshift(next)
    item.lastTime=t
   }else stamps[0].point.copy(tip)
  }
  ribbon.visible=!first&&stamps.length>=2
  if(!ribbon.visible)continue
  let i=0
  for(const sample of stamps){
   const {x,y,z}=sample.point,age=(t-sample.time)/.42
   const size=.016+.031*age
   points.setXYZ(i*2,x-size*sample.c,y+.013,z+size*sample.s)
   points.setXYZ(i*2+1,x+size*sample.c,y-.013,z-size*sample.s)
   const weight=(tinted?.74:.38)*sample.amount*(1-age)**1.55
   alpha.setX(i*2,weight);alpha.setX(i*2+1,weight)
   i++
  }
  points.needsUpdate=alpha.needsUpdate=true
  ribbon.geometry.setDrawRange(0,(i-1)*6)
 }
}
// Shift all local geometry by complete wave tiles. Phase offsets preserve
// both wave height and snow locations; maps and distances remain relative.
function recenterSea(){
 if(Math.abs(pos.x)<1900&&Math.abs(pos.z)<1900)return
 const x=Math.round(pos.x/(512*2.30))*512*2.30,z=Math.round(pos.z/(512*1.79))*512*1.79
 const shift=p=>{p.x-=x;p.z-=z}
 if(coast.site)shift(coast.site)
 for(const foot of stride.feet)shift(foot)
 if(stride.jump){shift(stride.jump.from);shift(stride.jump.to)}
 if(stride.step)for(const p of [stride.step.from,stride.step.to,stride.step.heel,stride.step.target])shift(p)
 shift(shelf.root.position)
 shiftPatch(x,z)
 if(family.pod){
  shift(family.pod.root.position)
  for(const swim of uniforms.swims.value)if(swim.z>0){swim.x-=x;swim.y-=z}
 }
 const guest=uniforms.guest.value
 if(guest.w>0){guest.x-=x;guest.y-=z}
 shift(pos);depthOrigin();shift(cam.position);shift(coast.entry);shift(flock.position);shiftEncounter(shift);shiftMail(shift)
 for(const b of bits)shift(b)
 for(const f of falls)shift(f.o.position)
 for(const v of logPath)shift(v)
 for(const reef of isles){
  shift(reef)
  if(reef.mesh)shift(reef.mesh.position)
 }
 for(const r of wake){r.x-=x;r.y-=z}
 const u=uniforms.ripple.value;u.x-=x;u.y-=z
 const h=uniforms.haven.value;h.x-=x;h.y-=z
 for(const track of plumes)for(const s of track.stamps)shift(s.point)
 const phase=uniforms.swellShift.value
 phase.x=wrapAngle(phase.x+.126*x+.28*z)
 phase.y=wrapAngle(phase.y+.45*x-.186*z)
 phase.z=wrapAngle(phase.z+.18*x+.67*z)
 phase.w=wrapAngle(phase.w-.87*x+.57*z)
 const offset=uniforms.seaOffset.value
 offset.x=(offset.x+x)%39
 offset.y=(offset.y+z)%39
 offset.z=(offset.z+1.31*x-.3*z)%512
 offset.w=(offset.w+6.66*z)%512
}
