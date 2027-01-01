let frozenImage='',graphicsLost=false
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault()
 graphicsLost=true
 if(opening.active)pauseStory()
 if(flying&&!paused)pause()
 hush()
 start.disabled=fallback.disabled=true
 msg.textContent='画面暂时中断，等待显卡恢复。若长时间无响应，请刷新页面。'
})
canvas.addEventListener('webglcontextrestored',()=>{
 graphicsLost=false
 frozenImage=''
 resize()
 last=performance.now()
 start.disabled=fallback.disabled=false
 msg.textContent=flying?'画面已恢复，点击继续飞行':'画面已恢复，点击展翅'
})

function frame(now){
 requestAnimationFrame(frame)
 const dt=max(0,min(.08,(now-last)/1000))
 last=now
 if(graphicsLost)return
 if(opening.active&&storyFrame())return
 previewFrame(now)
 tuneResolution(dt,flying&&!pending&&!paused)
 weather(dt)
 if(paused||(pending&&!opening.active)){
  updateCamera(dt)
  if(!boundToCoast())rig.rotation.y=yaw-lens.turnLag
  reflectedPort()
  plotGoal()
  traceBreeze(0)
  const a=uniforms.air.value
  const signature=[resizeCount,first,az,el,lens.lookLag,lens.flightPitch,orbit.toFixed(5),lens.distance.toFixed(5),a.x.toFixed(4),a.y.toFixed(4),uniforms.dawn.value.toFixed(4),uniforms.climate.value.x.toFixed(4),uniforms.sun.value.y.toFixed(4)].join(',')
  if(frozenImage!==signature){
   r.render(scene,cam)
   frozenImage=signature
  }
  return
 }
 frozenImage=''
 t+=dt;uniforms.t.value=t
 if(flying)fly(dt)
 else if(!opening.active){
  pos.z-=dt*3.4;recenterSea()
  // Scenery drifts behind the title. Time spent reading the book should
  // not carry a new voyage past the first shoal before the player takes off.
  if(!saved&&!isles.length&&!shelf.edits.length)shelf.root.position.z=pos.z
 }
 depthOrigin()
 uniforms.bird.value.copy(pos)
 uniforms.glide.value.set(sin(yaw),cos(yaw),max(0,1-(pos.y-1.55)/2.9),min(1,speed/21))
 if(flying){sampleWake();drawCrossWind(dt);paperVisitor(dt);drawInlets(dt);animateRushes(dt)}
 // Lift the outer feathers above the crests during the skim.
 const skim=max(0,min(1,(4-pos.y+groundSurface(pos.x,pos.z))/2.4))
 const gale=uniforms.climate.value.y
 const skimmingBank=skim*(1-coast.fold)*(Math.abs(bank)+.31*gale)
 let boost=(keys.KeyW||throttle.held)&&!throttle.braking&&!groundMode()
 let urge=max(boost?1:0,min(1,max(0,aero.lean*2)), min(1,max(0,tilt*3.5)),.055+.84*Math.pow(max(0,cos(t*1.09-2.45)),2),.38*Math.abs(bank))
 urge*=1-.974*max(aero.glide,min(.96,windTrip.bonus/18))
 if(opening.active)urge=0
 effort+=(urge-effort)*(1-exp(-5*dt))
 sweep+=(max(0,-tilt*1.85)-sweep)*(1-exp(-4*dt))
 wingLoad+=(effort-wingLoad)*(1-exp(-9*dt));beat+=dt*(5.65+wingLoad*2.84)
 let phase=beat-.21*cos(beat),stroke=sin(phase),recovery=max(0,cos(phase))
 if(liveSound&&acoustics)acoustics.motion(t,flying?travelSpeed():6,pos.y,bank,wingLoad*(1-coast.fold),phase,az,uniforms.air.value.y)
 rig.rotation.y=yaw
 // Start level at the exact paper pose, then ease into the normal air motion.
 const drift=opening.active?ease01((opening.elapsed-64.6)/1.4):1
 body.rotation.set(posePitch*.91+.034*wingLoad*cos(phase),.082*tailBank,-bank*.85+.025*drift*sin(t*1.7),'XZY')
 body.position.y=.068*drift*sin(t*2.25)-.098*wingLoad*sin(phase-.47)+.19*skimmingBank
 // Ease the belly over wave crests while keeping the waterline, stone
 // gathering height and camera steady. Give the leading edge room to pitch.
 body.position.y+=(1-coast.fold)*bell(pos.y-1.6,1.5)*(.24+.17*gale+.31*Math.abs(posePitch))
 nod*=exp(-4.3*dt)
 head.rotation.set(-.38*posePitch-.43*nod+.045*effort*sin(phase),-.19*bank,.48*bank)
 // Fold at the wrists during the fastest part of the turn, then reach
 // back out to catch the air. Flex the paper after positioning the joints.
 const rollTuck=aero.roll?sin(PI*aero.roll)**2:0
 for(const w of wings){
  const {s,wing,tip}=w
  const downstroke=.66*effort*stroke*(1-.83*rollTuck)
  const spanLift=skim*(.085+max(0,-downstroke)*.92+max(0,bank*s)*(.89+gale*.17)+.066*gale)
  wing.rotation.z=s*(.133+downstroke+.064*sin(t*2.1)-s*bank*.072+spanLift)
  tip.rotation.z=s*(-.148+.41*wingLoad*sin(phase-1.05)-.18*recovery*effort+skim*(.11+.3*max(0,s*bank)))
  if(opening.active){
   wing.rotation.z=wing.rotation.z*drift+s*.028*(1-drift)
   tip.rotation.z=tip.rotation.z*drift-s*.07*(1-drift)
  }
  const tuck=max(s<0?aero.left:aero.right,.51*(s<0?headland.left:headland.right))
  tip.rotation.y=-s*max(.49*sweep+.19*effort*recovery,1.05*tuck,.87*rollTuck)
  wing.rotation.z+=s*(tuck*.19+aero.thermal*.125)
  tip.rotation.z-=s*aero.thermal*.158
  tip.rotation.x=.15*effort*cos(phase-.5)
  tip.rotation.z+=s*.14*reedWind.lead*max(0,s*reedWind.side)*(1-coast.fold)
  if(coast.fold===0)flexWings(w,phase,sweep,wingLoad,beat,t)
 }
 for(let {s,tail} of tails){
  tail.rotation.x=.088*sin(t*3+s*.33)+.19*tilt+.073*effort*sin(phase-1.75)-skim*(.144+.114*gale+.107*max(0,bank*s))
  tail.rotation.z=s*.025-.14*(bank-tailBank);tail.rotation.y=tailBank*.31+s*(.135*sweep-.049*sin(t*1.35)-.13*Math.abs(bank))
  if(opening.active){tail.rotation.x*=drift;tail.rotation.y*=drift}
 }

 restPose()
 if(rollTuck)for(const {s,wing} of wings)wing.rotation.y-=s*.34*rollTuck*(1-coast.fold)
 flightPose(dt)
 footPose()
 moveTrims(heroSuit,t,tailBank,coast.fold)
 animateCompanion(dt)
 if(flying){encounterFrame(dt);animatePlaces(dt)}
 afterword()
 if(opening.active)storyCamera()
 else updateCamera(dt)
 reflectedPort()
 traceBreeze(dt)
 // Flight and collision use the precise heading. Keep the visible plumage
 // and the wingtip trails with the camera through a coalesced mouse burst.
 if(!boundToCoast())rig.rotation.y=yaw-lens.turnLag
 leaveTrails()
 drawSounding()
 if(flying){passingGeese(dt);hud();teachFlight(dt)}
 if(opening.active&&opening.elapsed<64.67)revealBird()
 else r.render(scene,cam)
}
setPlumage()
requestAnimationFrame(frame)
