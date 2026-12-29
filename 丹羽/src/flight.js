const clamp=x=>min(1,max(-1,x)),pos=rig.position
let terrainLift=0
function fly(dt){
 const oldLift=terrainLift,free=!boundToCoast()
 if(boundToCoast()){
  if(coast.mode==='circle')adjustSpeed(dt)
  guidedFlight(dt)
 }else flyFree(dt)
 recenterSea()
 traceFlight()
 arrangeReefs(dt)
 if(free&&!boundToCoast())avoidLand(dt,pos.y,oldLift)
 updatePerch(dt)
 refill(dt)
 advanceStones(dt)
}
function adjustSpeed(dt){
 if(shelf.mode){const request=keys.KeyS?1.5:keys.KeyW?12:3.55;speed+=(request-speed)*(1-exp(-dt*3.8));return}
 speed=min(36,max(5,speed+12*dt*(Number(!!keys.KeyW)-Number(!!keys.KeyS))))
}
function flyFree(dt){
 // The terrain only adds temporary clearance. A level pass over the pines
 // returns to the same height instead of permanently raising the flight path.
 pos.y=max(1.55,pos.y-terrainLift)
 terrainLift=0

 let steer=+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0)
 let lift=+(keys.ArrowUp||0)-(keys.ArrowDown||0)
 if(lens.held)steer=lift=0
 yaw-=steer*1.18*dt
 tilt=max(-.97,min(.97,tilt+lift*dt))
 // Blend into level flight only inside the final fraction of a second
 // before the ceiling or water. Avoid a one-frame pitch reset at the limit.
 adjustSpeed(dt)
 const room=tilt<0?pos.y-1.55:64-pos.y
 const slopeLimit=Math.sqrt(max(0,room)*2.9/speed)
 tilt=Math.sign(tilt)*min(Math.abs(tilt),slopeLimit)
 // Banking is cosmetic. Only fresh input can rotate the flight vector.
 const rate=steer*1.18+rollInput*sensitivity/max(.005,dt)
 const target=Math.tanh(rate*.87)
 // Analytical spring response keeps the roll continuous across short mouse bursts.
 const omega=target*bank<0||Math.abs(target)>Math.abs(bank)?14:8.5
 const offset=bank-target, velocity=rollVelocity+omega*offset, decay=exp(-omega*dt)
 bank=target+(offset+velocity*dt)*decay
 rollVelocity=(rollVelocity-omega*velocity*dt)*decay
 tailBank+=(bank-tailBank)*(1-exp(-8*dt))
 posePitch+=(tilt-posePitch)*(1-exp(-13*dt))
 rollInput=0
 const climb=glideAir(dt)
 const travel=(speed+2.1*aero.wind)*dt
 pos.x-=sin(yaw)*cos(tilt)*travel;pos.z-=cos(yaw)*cos(tilt)*travel
 pos.y=min(64,max(1.55,pos.y+sin(tilt)*travel+climb))
 if((pos.y===1.55&&tilt<0)||(pos.y===64&&tilt>0))tilt=0
 tripDistance+=travel
}
