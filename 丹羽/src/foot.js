// A short, two-footed hop. The camera follows the body centre along the
// ground, while knees and feathers absorb the small vertical impulse.
const stride={hop:null,offset:0,air:0,crouch:0,facing:0,cool:0,turn:0,tip:0,count:0}
function safeFoot(x,z,pad=.79){
 const y=groundSurface(x,z)
 if(y<1.21)return false
 for(const r of nearReefs){
  const s=r.mesh.scale.x,dx=x-r.x,dz=z-r.z
  if(Math.hypot(dx,dz)>reefRadius(r)+9)continue
  if(overWater(r,dx/s,dz/s,.1))return false
  for(const o of r.obstacles){
   if(o.rock||o.h*s<y-.1)continue
   if(o.grove){if(o.grove.some(a=>(dx-a.u*s)**2+(dz-a.v*s)**2<(a.r*s+pad)**2))return false;continue}
   if((dx-o.x*s)**2+(dz-o.z*s)**2<(o.r*s+pad)**2)return false
  }
  for(const o of r.boulders||[]){
   if(o.h*s>y+.08&&(dx-o.x*s)**2+(dz-o.z*s)**2<(.8*o.r*s+.34)**2)return false
  }
 }
 return true
}
function choosePerch(reef){
 const onShoal=shoalFloor(pos.x,pos.z)>1.21&&shoalOwner(pos)===reef
 const over=metersTo(pos,reef)<reefRadius(reef)&&reef.n>=3
 if(onShoal||over){
  for(let d=0;d<=8;d+=1.05)for(let j=0;j<(d?12:1);j++){
   const x=pos.x-d*sin(yaw+j*PI/6),z=pos.z-d*cos(yaw+j*PI/6)
   if(safeFoot(x,z,1.22))return V(x,groundSurface(x,z)+.54,z)
  }
 }
 return V(reef.x,max(groundSurface(reef.x,reef.z),reefHeight(reef.n)*(reef.mesh?.scale.x||1))+.54,reef.z)
}
function fixFeet(){
 stride.hop=null;stride.air=0;stride.crouch=0;stride.offset=0;stride.facing=0;stride.cool=0
}
function hopMove(dt){
 const f=stride
 const along=+(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0)
 const side=+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0)
 const input=Math.hypot(along,side)
 f.cool-=dt
 if(!f.hop&&input){
  const dir=yaw+az+(first?0:.94*coast.fold)-Math.atan2(side,along)
  f.facing+=wrapAngle(dir-yaw-f.facing)*(1-exp(-dt*17))
  if(f.cool<=0){
   const distance=(keys.ShiftLeft||keys.ShiftRight)?1.48:1.02
   for(const turn of [0,.31,-.31,.65,-.65]){
    const a=dir+turn
    const x=pos.x-sin(a)*distance,z=pos.z-cos(a)*distance
    if(!safeFoot(x,z)||!safeFoot(.5*(pos.x+x),.5*(pos.z+z),.58))continue
    if(Math.abs(groundSurface(x,z)-groundSurface(pos.x,pos.z))>.64)continue
    f.hop={from:pos.clone(),to:V(x,0,z),phase:0,angle:a,duration:distance>1.3?.352:.392}
    f.count++;coast.rested=0
    break
   }
   if(!f.hop&&t>f.tip){showLine('岸边或前方有障碍　·　F 起飞',1.3);f.tip=t+3}
  }
 }
 f.air=0;f.crouch=0
 if(f.hop){
  const h=f.hop
  h.phase=min(1,h.phase+dt/h.duration)
  const u=h.phase,v=min(1,max(0,(u-.16)/.63))
  f.facing+=wrapAngle(h.angle-yaw-f.facing)*(1-exp(-dt*15))
  f.air=4*v*(1-v)
  f.crouch=(u<.16?sin(u/.16*PI):u>.79?.74*sin((u-.79)/.21*PI):0)
  pos.x=h.from.x+(h.to.x-h.from.x)*v
  pos.z=h.from.z+(h.to.z-h.from.z)*v
  if(u===1){
   f.hop=null;f.cool=.041
   const at=findReef(pos,nearReefs)||shoalOwner(pos)
   if(at&&at!==coast.reef){coast.reef=goal=at;coast.rested=0;saveSea()}
  }
 }
 const floor=groundSurface(pos.x,pos.z)
 f.offset=.275*f.air-.091*f.crouch
 pos.y=floor+.54+f.offset
}
function footPose(){
 if(!settled()){perchShade.rotation.x=-PI*.5;return}
 const f=stride
 rig.rotation.y=yaw+f.facing
 feet.scale.y=1-.25*f.air-.17*f.crouch
 feet.rotation.x=.31*f.air
 body.rotation.x-=.19*f.crouch+.104*f.air
 head.rotation.x+=.14*f.crouch-.09*f.air
 body.position.y+=.018*sin(t*3.5)
 perchShade.position.y=-.528-f.offset
 perchShade.material.opacity*=1-.53*f.air
 const a=yaw+f.facing,dx=.18*sin(a),dz=.18*cos(a)
 const lean=clamp((groundSurface(pos.x+dx,pos.z+dz)-groundSurface(pos.x-dx,pos.z-dz))/.36)
 feet.rotation.x-=Math.atan(lean)*(1-f.air)
 perchShade.rotation.x=-PI*.5-Math.atan(lean)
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
