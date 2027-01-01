const clamp=x=>min(1,max(-1,x)),pos=rig.position
let terrainLift=0
function fly(dt){
 tickSea(dt)
 findWater()
 trackPassage(dt)
 const oldLift=terrainLift,free=!boundToCoast()
 if(coast.mode==='circle'&&!look?.free&&(stick.x||stick.y)){
  if(lens.home){lens.home=null;document.body.classList.remove('observing')}
  panLook(stick.x*460*dt,-stick.y*330*dt)
 }
 if(boundToCoast()){
  if(coast.mode==='circle')adjustSpeed(dt)
  guidedFlight(dt)
 }else flyFree(dt)
 recenterSea()
 traceFlight()
 arrangeReefs(dt)
 crossWaters()
 rememberShores()
 leeWaters(dt)
 flowingWater(dt)
 if(free&&!boundToCoast())avoidLand(dt,pos.y,oldLift)
 updatePerch(dt)
 refill(dt)
 advanceStones(dt)
}
function adjustSpeed(dt){
 if(shelf.mode||seaMoment.move){const request=keys.KeyS?1.5:keys.KeyW?12:3.55;speed+=(request-speed)*(1-exp(-dt*3.8));return}
 // If both controls are pressed, slow down until the brake is released.
 if(throttle.braking){speed=max(5,speed-16*dt);return}
 if(throttle.held){speed=min(36,speed+18*dt);return}
 if(throttle.cruise!==null){
  if(!keys.KeyW&&!keys.KeyS){
   speed+=(throttle.cruise-speed)*(1-exp(-dt*4.2))
   if(Math.abs(speed-throttle.cruise)>.04)return
   speed=throttle.cruise
  }
  throttle.cruise=null
 }
 speed=min(36,max(5,speed+12*dt*(Number(!!keys.KeyW)-Number(!!keys.KeyS))))
}
// Use the same along-track speed for movement and the HUD during glides.
// Base airspeed is never overwritten by a gust. Use one bounded ground
// speed for motion, the readout and the sound response in a free flight.
const travelSpeed=()=>min(72,max(0,speed+2.1*aero.wind+windTrip.bonus))
function flyFree(dt){
 // The terrain only adds temporary clearance. A level pass over the pines
 // returns to the same height instead of permanently raising the flight path.
 pos.y=max(1.55,pos.y-terrainLift)
 terrainLift=0

 // Sample the held displacement every simulation step, even on a still finger.
 const gain=preferences.steerGain/100
 let steer=(+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0))*1.18+stick.x*1.85*gain
 let lift=+(keys.ArrowUp||0)-(keys.ArrowDown||0)+stick.y*gain
 if(mouseLooking())steer=lift=0
 yaw-=steer*dt
 tilt=max(-.97,min(.97,tilt+lift*dt))
 // Blend into level flight only inside the final fraction of a second
 // before the ceiling or water. Avoid a one-frame pitch reset at the limit.
 adjustSpeed(dt)
 windAssist(dt)
 const floor=1.55+(aero.roll?2.86*bell(aero.roll-.72,.28):0)
 const room=tilt<0?pos.y-floor:64-pos.y
 const slopeLimit=Math.sqrt(max(0,room)*2.9/travelSpeed())
 tilt=Math.sign(tilt)*min(Math.abs(tilt),slopeLimit)
 // Banking is cosmetic. Only fresh input can rotate the flight vector.
 const rate=steer+rollInput*sensitivity/max(.005,dt)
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
 const travel=travelSpeed()*dt
 pos.x-=sin(yaw)*cos(tilt)*travel;pos.z-=cos(yaw)*cos(tilt)*travel
 pos.y=min(64,max(1.55,pos.y+sin(tilt)*travel+climb))
 if((pos.y===1.55&&tilt<0)||(pos.y===64&&tilt>0))tilt=0
 tripDistance+=travel
 if(!shelf.mode)earnThread(cos(tilt)*travel)
}
