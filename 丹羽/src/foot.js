// A step moves the pelvis between two contacts. Each foot keeps its own
// world transform, including its heading, until that foot swings again.
const stride={step:null,jump:null,feet:[],side:1,walking:false,velocity:0,offset:0,facing:0,tip:0,count:0,press:null,planted:false}
const turnRoom=2.1
// Reuse directions for every terrain check along a stride.
const footRays=Array.from({length:12},(_,i)=>[cos(i*PI/6),sin(i*PI/6)])
const stepTurns=[0,.36,-.36,.72,-.72,1.07,-1.07,1.32,-1.32].map(a=>{
 const pace=Math.sqrt(cos(a))
 return [a,pace,cos(a)*pace]
})
function safeFoot(x,z,pad=turnRoom,escape=false,airborne=false){
 const y=groundSurface(x,z)
 if(obstacleAtSea(x,z,min(1.48,pad*.74)))return false
 if(!airborne&&!safeShoreY(x,z,y,.22))return false
 for(const r of nearReefs){
  const s=r.mesh.scale.x,h=r.mesh.scale.y,dx=x-r.x,dz=z-r.z
  if(dx*dx+dz*dz>(reefRadius(r)+9)**2)continue
  if(!airborne&&overWater(r,dx/s,dz/s,min(.52,pad*.28)/s))return false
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
// Look across each fold, including the valley where two islands meet.
// A downhill tangent is not a ceiling on the uphill side of the seam.
function roomToTurn(x,z){
 const y=groundSurface(x,z)
 const dx=groundSurface(x+.45,z)-groundSurface(x-.45,z)
 const dz=groundSurface(x,z+.45)-groundSurface(x,z-.45)
 if(dx*dx+dz*dz>.47)return false
 for(const [c,s] of footRays){
  const grade=(c*dx+s*dz)/.9
  const px=x+c*.5,pz=z+s*.5
  const edge=groundSurface(px,pz)
  if(edge<1.03&&!safeShoreY(px,pz,edge,.22))return false
  const shoulder=groundSurface(x+c*1.12,z+s*1.12)-y
  const tail=groundSurface(x+c*2.02,z+s*2.02)-y
  if(shoulder>max(.46,.235+grade*1.03)||tail>max(.71,.43+grade*1.85))return false
 }
 return true
}
function choosePerch(reef){
 if(reef.wild)return patchPerch(reef)
 // A freshly created island begins as a 3.5% scale mesh. Landing takes
 // longer than the rise, so reserve a point on its full-sized coast.
 const scale=reef.mesh?.scale
 if(scale&&scale.x<1){
  const actual=scale.clone()
  scale.setScalar(1)
  try{return perchOnShore(reef)}finally{scale.copy(actual)}
 }
 return perchOnShore(reef)
}
function perchOnShore(reef){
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
  const limit=min(reefRadius(reef)*.72,32)
  for(let d=.5;d<=limit;d+=d<8?.65:2)for(let j=0;j<12;j++){
   const x=reef.x-d*sin(yaw+j*PI/6),z=reef.z-d*cos(yaw+j*PI/6)
   if(safeFoot(x,z)&&roomToTurn(x,z))return V(x,groundSurface(x,z)+.54,z)
  }
  return null
 }
 return V(reef.x,max(groundSurface(reef.x,reef.z),reefHeight(reef.n)*(reef.mesh?.scale.y||1))+.54,reef.z)
}
function footAnchor(x,z,a,side,lead=0){
 return {x:x+.142*side*cos(a)-lead*sin(a),z:z-.142*side*sin(a)-lead*cos(a),a,lift:0}
}
function fixFeet(){
 const f=stride
 f.press=f.step=f.jump=f.blocked=null;f.walking=false;f.velocity=f.offset=f.facing=0;f.side=1
 f.feet=settled()?[-1,1].map(s=>footAnchor(pos.x,pos.z,yaw,s)):[]
}
function queueStep(code){
 if(!settled()||stride.jump||paused||pending||!/^(Key[WASD]|Arrow(Left|Right|Up|Down))$/.test(code))return
 const x=code==='KeyA'||code==='ArrowLeft'?-1:code==='KeyD'||code==='ArrowRight'?1:0
 const z=code==='KeyW'||code==='ArrowUp'?1:code==='KeyS'||code==='ArrowDown'?-1:0
 stride.press={x,z,long:keys.ShiftLeft||keys.ShiftRight,until:t+.64}
 stride.blocked=null
}
// Sample the entire path, including the space the bird sweeps when
// turning on either foot. A glancing approach can slide along a wall.
function walkPath(a,length){
 // A held stick against a cliff otherwise repeats the same swept path
 // every render frame. A change of heading tests the new path immediately.
 const prev=stride.blocked
 if(prev&&t<prev.until&&Math.abs(a-prev.a)<.015&&length===prev.length&&
    prev.x===pos.x&&prev.z===pos.z&&prev.mesh===coast.reef?.mesh)return
 const checks=Math.ceil(length/.085)
 let best,progress=0
 for(const [slide,pace,advance] of stepTurns){
  if(advance<=progress)break
  const dx=-sin(a+slide)*length*pace,dz=-cos(a+slide)*length*pace
  let n=0
  for(let i=1;i<=checks;i++){
   const x=pos.x+dx*i/checks,z=pos.z+dz*i/checks
   if(!safeFoot(x,z,turnRoom,true)||!roomToTurn(x,z))break
   n=i
  }
  const score=advance*n/checks
  if(n>=2&&score>progress){
   progress=score
   best={x:pos.x+dx*n/checks,z:pos.z+dz*n/checks}
  }
 }
 stride.blocked=best?null:{a,length,x:pos.x,z:pos.z,mesh:coast.reef?.mesh,until:t+.09}
 return best
}
function walkInput(){
 const f=stride
 let along=+(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0)
 let side=+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0)
 const walking=!mouseLooking()&&(stick.x||stick.y)
 if(walking){along=stick.y;side=stick.x}
 if(f.press&&t>f.press.until)f.press=null
 if(f.press&&!along&&!side){along=f.press.z;side=f.press.x}
 if(along||side)seaMoment.escape=null
 else if(seaMoment.escape)return escapeStep()
 return {moving:!!(along||side),dir:cam.rotation.y-Math.atan2(side,along),
  fast:!!(keys.ShiftLeft||keys.ShiftRight||f.press?.long||(walking&&Math.hypot(side,along)>.75))}
}
function changeShore(){
 const at=footingAt(pos.x,pos.z)
 if(at&&at!==coast.reef){coast.reef=at;coast.rested=0;if(!at.wild){if(!seaMoment.escape)goal=at;touchShore(at)}saveSea()}
}
// Reserve the last dry footing on the intended line. A dip or narrow
// stream may pass underneath the arc, but the body must clear the whole path.
function jumpTarget(a,reach,height){
 const n=Math.ceil(reach/.095),path=[{x:pos.x,z:pos.z,y:groundSurface(pos.x,pos.z)}]
 let landing=path[0]
 for(let i=1;i<=n;i++){
  const x=pos.x-sin(a)*reach*i/n,z=pos.z-cos(a)*reach*i/n,y=groundSurface(x,z)
  if(y>path[0].y+height||!safeFoot(x,z,turnRoom,true,true))break
  path.push({x,z,y})
  if(Math.abs(y-path[0].y)>1.04||!safeFoot(x,z)||!roomToTurn(x,z))continue
  let clear=true
  for(let j=1;j<i;j++){
   const u=j/i
   if(path[j].y>path[0].y+(y-path[0].y)*u+4*height*u*(1-u)){clear=false;break}
  }
  if(clear)landing=path[i]
 }
 return landing
}
function jumpFromGround(){
 const f=stride
 if(!flying||!settled()||f.jump||paused||pending)return
 if(!f.feet.length)fixFeet()
 const {moving,dir,fast}=walkInput(),a=yaw+f.facing
 const height=fast&&moving?1.31:1.14
 const to=jumpTarget(dir,moving?(fast?3.9:2.52):0,height)
 f.jump={from:pos.clone(),to,height,a,turn:moving?wrapAngle(dir-a):0,age:0,
  duration:fast&&moving?.68:.62,air:0,squat:0,phase:0}
 f.step=f.press=null;f.walking=true;coast.rested=0
 keys.Space=false;cargo.held=false
 $('line').classList.remove('show')
}
function advanceJump(dt){
 const f=stride,h=f.jump
 h.age+=dt
 const u=min(1,h.age/h.duration),v=h.phase=min(1,max(0,(u-.1)/.8))
 h.air=4*v*(1-v)
 h.squat=u<.1?sin(10*PI*u):u>.9?.78*sin((u-.9)*10*PI):0
 pos.x=h.from.x+(h.to.x-h.from.x)*v
 pos.z=h.from.z+(h.to.z-h.from.z)*v
 f.facing=wrapAngle(h.a+h.turn*ease01(u/.72)-yaw)
 const floor=groundSurface(pos.x,pos.z)
 const arc=(h.from.y-.54)*(1-v)+groundSurface(h.to.x,h.to.z)*v+h.height*h.air
 pos.y=max(floor,arc)+.54-.092*h.squat
 f.offset=pos.y-floor-.54
 f.velocity=metersTo(h.from,h.to)/(.8*h.duration)
 // Draw both feet underneath during launch, then reach forward to land.
 for(let i=0;i<2;i++){
  const foot=f.feet[i],target=footAnchor(pos.x,pos.z,yaw+f.facing,2*i-1,-.093*h.air)
  const k=ease01(u/.15)
  foot.x+=(target.x-foot.x)*k;foot.z+=(target.z-foot.z)*k
  foot.a+=wrapAngle(target.a-foot.a)*k
  foot.lift=foot.lift*(1-k)+.151*h.air*k
 }
 if(u<1)return 0
 f.jump=null;f.walking=false;f.velocity=f.offset=0
 changeShore()
 return h.age-h.duration
}
function beginStep(){
 const f=stride
 const {moving,dir,fast}=walkInput(),a=yaw+f.facing
 let to={x:pos.x,z:pos.z},angle=a,duration=.099,lead=0,stopping=true
 if(moving){
  const turn=wrapAngle(dir-a),pivot=Math.abs(turn)>1.07
  angle=a+clamp(turn/1.07)*1.07
  if(pivot){
   stopping=false;duration=.086
  }else{
   f.press=null
   const next=walkPath(dir,fast?.62:.51)
   if(next){
    stopping=false;to=next;duration=fast?.105:.138
    const slide=wrapAngle(Math.atan2(pos.x-to.x,pos.z-to.z)-dir)
    angle=a+1.07*clamp((turn+clamp(slide)*.72)/1.07)
    lead=metersTo(pos,to)*.48;f.count++;coast.rested=0
   }else if(t>f.tip){
    showLine(isTouch()?'前方难以落脚　·　试试跳跃或起飞':'前方难以落脚　·　空格跳跃　F 起飞',1.3);f.tip=t+3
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
 if(f.jump){dt=advanceJump(dt);if(f.jump)return}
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
  changeShore()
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
   const slope=under(fx,fz)+.54-pos.y
   const rise=foot.lift+(stride.jump?clamp((slope+max(0,stride.offset))/.23)*.23*(1-stride.jump.air):slope)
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
  if(f.jump){
   const {phase,air,squat}=f.jump
   const tilt=.19*sin(phase*2*PI)-.15*squat
   body.rotation.x+=tilt
   head.rotation.x-=tilt*.65
   perchShade.material.opacity*=1-.64*air
   for(const {wing,tip,s} of wings){
    wing.scale.x+=.11*air
    wing.rotation.y+=s*.63*air
    wing.rotation.z+=s*air*(.98+.32*cos(2*PI*(phase-.31)))
    tip.rotation.z-=s*.28*air
   }
   for(const {tail} of tails)tail.rotation.x-=.12*air
  }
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
 // Let the far slope lift the tail or beak before either digs into a fold.
 const bed=groundSurface(pos.x,pos.z)
 const rise=(x,z)=>groundSurface(pos.x+cos(a)*x+sin(a)*z,pos.z+cos(a)*z-sin(a)*x)-bed
 let lean=clamp((groundSurface(pos.x+dx,pos.z+dz)-groundSurface(pos.x-dx,pos.z-dz))/.96)
 const rear=max(rise(-.42,1.88),rise(.42,1.88),rise(0,1.96))
 lean=max(lean,(rear-.36)/1.78,(rise(0,1.18)-.29)/1.1)
 lean=min(lean,(.5-rise(0,-1.4))/1.35)
 const across=clamp((groundSurface(pos.x+dz,pos.z-dx)-groundSurface(pos.x-dz,pos.z+dx))/.96)
 const tiltWeight=1-(f.jump?.air||0)
 const pitch=Math.atan(lean)*tiltWeight,roll=Math.atan(across)*tiltWeight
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
