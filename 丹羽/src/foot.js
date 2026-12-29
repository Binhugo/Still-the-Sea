// A step moves the pelvis between two contacts. Each foot keeps its own
// world transform, including its heading, until that foot swings again.
const stride={step:null,feet:[],side:1,walking:false,velocity:0,offset:0,facing:0,tip:0,count:0,press:null,planted:false}
const turnRoom=2.1
function safeFoot(x,z,pad=turnRoom,escape=false){
 const y=groundSurface(x,z)
 if(y<1.21)return false
 for(const r of nearReefs){
  const s=r.mesh.scale.x,h=r.mesh.scale.y,dx=x-r.x,dz=z-r.z
  if(dx*dx+dz*dz>(reefRadius(r)+9)**2)continue
  if(overWater(r,dx/s,dz/s,min(.52,pad*.28)/s))return false
  // If island growth moves a prop into the margin, allow a step out.
  const touches=(u,v,radius)=>{
   const ox=u*s,oz=v*s,d=(dx-ox)**2+(dz-oz)**2
   if(d>=(radius*s+pad)**2)return false
   return !escape||d<=(pos.x-r.x-ox)**2+(pos.z-r.z-oz)**2
  }
  for(const o of r.obstacles){
   if(o.rock||o.h*h<y-.08)continue
   if(o.grove){
    for(const a of o.grove)if(touches(a.u,a.v,a.r))return false
   }else if(touches(o.x,o.z,o.r))return false
  }
  for(const o of r.boulders||[]){
   if(o.h*h>y-.075&&touches(o.x,o.z,.84*o.r))return false
  }
 }
 return true
}
// Reject a ledge or the foot of a cliff before a turn could put a folded
// wing through it. A continuous slope is fine, even on a mountain.
function roomToTurn(x,z){
 const y=groundSurface(x,z)
 const dx=groundSurface(x+.45,z)-groundSurface(x-.45,z)
 const dz=groundSurface(x,z+.45)-groundSurface(x,z-.45)
 if(dx*dx+dz*dz>.47)return false
 for(let i=0;i<12;i++){
  const a=i*PI/6,c=cos(a),s=sin(a),grade=(c*dx+s*dz)/.9
  if(groundSurface(x+c*.5,z+s*.5)<1.03)return false
  if(groundSurface(x+c*1.12,z+s*1.12)>y+.235+grade*1.03)return false
  if(groundSurface(x+c*2.02,z+s*2.02)>y+.43+grade*1.85)return false
 }
 return true
}
function choosePerch(reef){
 const onShoal=shoalFloor(pos.x,pos.z)>1.21&&shoalOwner(pos)===reef
 const over=metersTo(pos,reef)<reefRadius(reef)&&reef.n>=3
 if(onShoal||over){
  for(let d=0;d<=8;d+=1.05)for(let j=0;j<(d?12:1);j++){
   const x=pos.x-d*sin(yaw+j*PI/6),z=pos.z-d*cos(yaw+j*PI/6)
   if(safeFoot(x,z,2.64)&&roomToTurn(x,z))return V(x,groundSurface(x,z)+.54,z)
  }
 }
 // Older custom lots could be placed right up against the landing pad.
 if(reef.n>=3&&(!safeFoot(reef.x,reef.z)||!roomToTurn(reef.x,reef.z))){
  for(let d=.5;d<=8;d+=.65)for(let j=0;j<12;j++){
   const x=reef.x-d*sin(yaw+j*PI/6),z=reef.z-d*cos(yaw+j*PI/6)
   if(safeFoot(x,z)&&roomToTurn(x,z))return V(x,groundSurface(x,z)+.54,z)
  }
 }
 return V(reef.x,max(groundSurface(reef.x,reef.z),reefHeight(reef.n)*(reef.mesh?.scale.y||1))+.54,reef.z)
}
function footAnchor(x,z,a,side,lead=0){
 return {x:x+.142*side*cos(a)-lead*sin(a),z:z-.142*side*sin(a)-lead*cos(a),a,lift:0}
}
function fixFeet(){
 const f=stride
 f.press=f.step=null;f.walking=false;f.velocity=f.offset=f.facing=0;f.side=1
 f.feet=settled()?[-1,1].map(s=>footAnchor(pos.x,pos.z,yaw,s)):[]
}
function queueStep(code){
 if(!settled()||paused||pending||!/^(Key[WASD]|Arrow(Left|Right|Up|Down))$/.test(code))return
 const x=code==='KeyA'||code==='ArrowLeft'?-1:code==='KeyD'||code==='ArrowRight'?1:0
 const z=code==='KeyW'||code==='ArrowUp'?1:code==='KeyS'||code==='ArrowDown'?-1:0
 stride.press={x,z,long:keys.ShiftLeft||keys.ShiftRight,until:t+.64}
}
// Sample the entire path, including the space the bird sweeps when
// turning on either foot. A glancing approach can slide along a wall.
function walkPath(a,length){
 for(const slide of [0,.34,-.34,.72,-.72]){
  const dx=-sin(a+slide)*length*cos(slide),dz=-cos(a+slide)*length*cos(slide)
  let n=0
  for(let i=1;i<=5;i++){
   const x=pos.x+dx*i/5,z=pos.z+dz*i/5
   if(!safeFoot(x,z,turnRoom,true)||!roomToTurn(x,z))break
   n=i
  }
  if(n===5||(!slide&&n>=2))return {x:pos.x+dx*n/5,z:pos.z+dz*n/5}
 }
}
function beginStep(){
 const f=stride
 let along=+(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0)
 let side=+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0)
 if(f.press&&t>f.press.until)f.press=null
 if(f.press&&!along&&!side){along=f.press.z;side=f.press.x}
 const a=yaw+f.facing,fast=keys.ShiftLeft||keys.ShiftRight||f.press?.long
 let to={x:pos.x,z:pos.z},angle=a,duration=.14,lead=0,stopping=true
 if(along||side){
  const dir=cam.rotation.y-Math.atan2(side,along)
  const turn=wrapAngle(dir-a),pivot=Math.abs(turn)>1.07
  angle=a+clamp(turn/1.07)*1.07
  if(pivot){
   stopping=false;duration=.105
  }else{
   f.press=null
   const next=walkPath(dir,fast?.48:.39)
   if(next){
    stopping=false;to=next;duration=fast?.151:.187
    lead=metersTo(pos,to)*.47;f.count++;coast.rested=0
   }else if(t>f.tip){
    showLine('前方难以落脚　·　F 起飞',1.3);f.tip=t+3
   }
  }
 }
 // After releasing a key, gather the trailing foot and then the lead
 // foot under the hips. There is no extra forward motion while stopping.
 if(stopping){
  angle=a
  for(let j=0;j<2;j++){
   const foot=f.feet[(f.side+1)/2]
   if(metersTo(foot,footAnchor(pos.x,pos.z,a,f.side))>.008||Math.abs(wrapAngle(foot.a-a))>.04)break
   if(j===1)return
   f.side=-f.side
  }
 }
 const foot=f.feet[(f.side+1)/2]
 f.step={from:{x:pos.x,z:pos.z},to,a,turn:angle-a,phase:0,duration,
  heel:{...foot},target:footAnchor(to.x,to.z,angle,f.side,lead),stopping}
}
function walkMove(dt){
 const f=stride
 if(!f.feet.length)fixFeet()
 f.offset=0
 while(dt>1e-7){
  if(!f.step)beginStep()
  const h=f.step
  if(!h)break
  const du=min(1-h.phase,dt/h.duration)
  dt-=du*h.duration
  h.phase+=du
  const u=h.phase,v=smooth(u),foot=f.feet[(f.side+1)/2]
  pos.x=h.from.x+(h.to.x-h.from.x)*u
  pos.z=h.from.z+(h.to.z-h.from.z)*u
  f.facing=wrapAngle(h.a+h.turn*v-yaw)
  foot.x=h.heel.x+(h.target.x-h.heel.x)*v
  foot.z=h.heel.z+(h.target.z-h.heel.z)*v
  foot.a=h.heel.a+wrapAngle(h.target.a-h.heel.a)*v
  const arc=sin(PI*u)**2
  foot.lift=arc*(h.stopping?.066:.118)
  f.offset=.019*arc
  if(u<1)break
  f.step=null;f.side=-f.side
  const at=findReef(pos,nearReefs)||shoalOwner(pos)
  if(at&&at!==coast.reef){coast.reef=goal=at;coast.rested=0;saveSea()}
 }
 f.walking=!!f.step
 f.velocity=f.step?metersTo(f.step.from,f.step.to)/f.step.duration:0
 pos.y=groundSurface(pos.x,pos.z)+.54+f.offset
}
function plantToes(a,rest,sway){
 const sx=cos(a),sz=sin(a),sy=feet.scale.y,rx=feet.rotation.x,cy=cos(rx),sn=sin(rx)
 const under=(x,z)=>groundSurface(pos.x+sx*x+sz*z,pos.z+sx*z-sz*x)
 for(const p of plantPoints){
  let {x,y,z}=p
  const foot=rest&&stride.feet[(p.side+1)/2]
  if(foot){
   const dx=foot.x-pos.x,dz=foot.z-pos.z,turn=foot.a-a
   const side=x-p.side*.142
   const fx=sx*dx-sz*dz+side*cos(turn)+z*sin(turn)
   const fz=sz*dx+sx*dz+z*cos(turn)-side*sin(turn)
   const rise=under(fx,fz)+.54-pos.y+foot.lift
   if(y<-.4){x=fx;z=fz;y+=rise}
   else if(y<-.2){
    // The hock bends backwards as the free leg draws up under the bird.
    x+=.44*(fx-x)+.55*sway;z+=.44*(fz-z)+foot.lift*.46;y+=rise*.52
   }else x+=sway
  }
  // On takeoff the legs rotate back. Sample the actual transformed point,
  // including the change in horizontal position due to the correction.
  for(let pass=0;pass<(rest?1:3);pass++){
   const bed=under(x,z*cy+y*sy*sn)
   const lift=(bed+.004-pos.y+z*sn)/(cy*sy)-y
   if(lift<=.00005)break
   y+=lift
  }
  for(const i of p.vertices)sole.setXYZ(i,x,y,z)
 }
 sole.needsUpdate=true
 stride.planted=true
 if(perchShade.visible){
  for(let i=0;i<shadowPlane.count;i++){
   const x=shadowRest[3*i]*.49,z=.05-shadowRest[3*i+1]*.88
   shadowPlane.setXYZ(i,x,under(x,z)+.014-pos.y,z)
  }
  shadowPlane.needsUpdate=true
 }
}
function footPose(){
 const f=stride,rest=settled(),h=rest&&f.step
 const wave=h?sin(PI*h.phase):0,sway=-f.side*.031*wave
 body.position.x=sway
 head.position.z=-.57
 for(const {tail} of tails)tail.scale.z=1-.31*coast.fold
 if(rest){
  rig.rotation.y=yaw+f.facing
  feet.scale.y=1;feet.rotation.x=0
  body.rotation.x-=.056*wave
  body.rotation.z-=sway*.91
  head.rotation.x+=.07*wave
  head.position.z-=h?.045*sin(2*PI*h.phase):0
  if(h)head.rotation.y*=1-.86*wave
  for(const {tail} of tails)tail.rotation.y+=sway*1.44
 }
 const a=rig.rotation.y
 const weight=rest?1:coast.fold>.02?bell(pos.y-groundSurface(pos.x,pos.z)-.57,1.66):0
 if(!weight){
  if(f.planted){
   for(const p of plantPoints)for(const i of p.vertices)sole.setXYZ(i,p.x,p.y,p.z)
   sole.needsUpdate=true;f.planted=false
  }
  return
 }
 const dx=.48*sin(a),dz=.48*cos(a)
 const lean=clamp((groundSurface(pos.x+dx,pos.z+dz)-groundSurface(pos.x-dx,pos.z-dz))/.96)
 const across=clamp((groundSurface(pos.x+dz,pos.z-dx)-groundSurface(pos.x-dz,pos.z+dx))/.96)
 const pitch=Math.atan(lean),roll=Math.atan(across)
 plantToes(a,rest,sway)
 body.rotation.z+=roll*.83*weight
 body.rotation.x-=pitch*.94*weight
 head.rotation.x+=pitch*.61*weight
 head.rotation.z-=roll*.69*weight
 for(const {tail} of tails)tail.rotation.x-=.097*weight
}
function moveTouch(e){
 if(!settled()||!look)return false
 const dx=e.clientX-look.startX,dy=e.clientY-look.startY
 if(!look.step&&Math.hypot(dx,dy)>14&&look.startX<innerWidth*.44)look.step=true
 if(!look.step)return false
 keys.KeyW=dy<-12;keys.KeyS=dy>12;keys.KeyA=dx<-12;keys.KeyD=dx>12
 return true
}
function clearStep(){
 if(look?.step)for(const key of ['KeyW','KeyS','KeyA','KeyD'])keys[key]=false
}
