const {run}=require('./crossingtest.cjs')
function followArc({reverse=false,personal=false}={}){
 journal.eventsOn=false;windHints.on=false
 pos.set(0,8,-341);seaMoment.nextScan=0;findWater()
 const q=seaMoment.near
 const wind=coastalBend()
 if(!wind)throw Error('Missing coast')
 const b=window.lineUnderTest=wind
 const target=sweepAt(b,reverse?1.04:-.04)
 pos.set(target.x,5.8,target.z);speed=15
 yaw=target.yaw+(reverse?PI:0);tilt=0
 headland.scan=-1;leaveBend();headland.second=headland.gain=0;headland.latest=-7
 keys.ShiftLeft=true;first=personal
 window.proof={sample:0,start:ocean.flights[1],max:0,inner:0,outer:0,clear:90,angle:0,exit:0,flow:0,diff:0}
 window.frameNote=(u,dt=.05)=>{
  const a=Math.atan2(pos.x-b.x,pos.z-b.z)
  const kk=reverse?-1:1
  const rate=kk*b.turn*travelSpeed()/b.r
  const error=Math.hypot(pos.x-b.x,pos.z-b.z)-b.r
  const aim=a-b.turn*PI/2+(reverse?PI:0)+kk*b.turn*error*.055
  // Stick input is the only turn command, with a small correction like a thumb.
  stick.x=-clamp((rate+2.6*wrapAngle(aim-yaw))/1.85)
  if(u>(personal?4.62:4.78))stick.x=0
  const before=yaw,expect=-stick.x*1.85*dt
  advance(1,dt)
  proof.diff=max(proof.diff,Math.abs(wrapAngle(yaw-before-expect)))
  proof.max=max(proof.max,headland.gain)
  proof.flow+=Number(headland.fit>.55);proof.sample++
  proof.exit=max(proof.exit,headland.second)
  proof.inner=max(proof.inner,b.turn===1?headland.left:headland.right)
  proof.outer=max(proof.outer,b.turn===1?headland.right:headland.left)
  proof.angle+=Math.abs(yaw-before)
  proof.clear=min(proof.clear,pos.y-clearance(pos.x,pos.z))
  proof.finished=ocean.flights[1]-proof.start
 }
}
module.exports={followArc}
if(require.main===module)run(async({p,snap,touch,width,assert,open})=>{
 for(const reverse of [false,true]){
  if(reverse)await open()
  await p.evaluate(followArc,{reverse,personal:touch})
  const stage=async (a,b)=>p.evaluate(([a,b])=>{for(let n=a;n<b;n++)frameNote(n/50,.02);return proof},[a,b])
  await stage(0,70)
  if(!reverse)await snap('bank-entry')
  await stage(70,170)
  if(!reverse)await snap('bank-exit')
  const result=await stage(170,288)
  console.log(width,reverse,result)
  assert(result.clear>1.52&&result.diff<.0001)
  if(reverse)assert(!result.finished&&!result.exit)
  else assert(result.finished&&result.exit>3&&result.max>2.1&&result.inner>.5&&result.outer<.07)
  const stopped=await p.evaluate(()=>{keys.KeyS=true;advance(30);return [headland.gain,headland.second]})
  assert(stopped[0]<.01&&!stopped[1])
 }
 await open()
 const curve=await p.evaluate(()=>{
  const pts=[-1.3,-.74,-.18].map(a=>({x:30*sin(a),z:30*cos(a)}))
  const b=arcThrough(...pts)
  return {straight:arcThrough(...[1,5,9].map(x=>({x,z:11}))),r:b?.r,span:b?.span}
 })
 assert(!curve.straight&&Math.abs(curve.r-40)<.01&&curve.span>1)
 if(!touch)return
 const cdp=await p.context().newCDPSession(p)
 const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
 for(const mode of ['fixed','dynamic']){
  await open()
  await p.evaluate(mode=>{windHints.on=false;setStickMode(mode);returnMode.value='manual';document.body.classList.add('locked');advance(4)},mode)
  const steer=await p.evaluate(mode=>{
   const rect=pad.getBoundingClientRect()
   return mode==='fixed'?{x:rect.left+rect.width/2,y:rect.top+rect.height/2,id:1}:{x:150,y:290,id:1}
  },mode)
  const box=await p.locator('#touchSail').boundingBox()
  const right={x:box.x+box.width/2,y:box.y+box.height/2,id:2}
  await send('touchStart',right)
  await p.evaluate(()=>{pos.set(0,6,-339);seaMoment.nextScan=0;advance(3)})
  await p.waitForFunction(()=>keys.ShiftRight&&!$('landButton').hidden,null,{timeout:3500})
  assert.deepEqual(await p.locator('#touchSail').boundingBox(),box)
  await send('touchStart',right,steer)
  await send('touchMove',right,{...steer,x:steer.x+45})
  await p.waitForFunction(()=>stick.x>.36,null,{timeout:3000})
  assert(await p.evaluate(()=>{const from=yaw;advance(2);return yaw<from-.035&&keys.ShiftRight}))
  await send('touchCancel')
  await p.waitForFunction(()=>!keys.ShiftRight&&!stick.x)
  const look={x:485,y:165,id:3}
  await send('touchStart',steer)
  await send('touchStart',steer,look)
  await send('touchMove',{...steer,x:steer.x-42},{...look,x:580})
  await p.waitForFunction(()=>stick.x<-.3&&lens.held&&Math.abs(az)>.08)
  await p.evaluate(()=>advance(3))
  await send('touchEnd')
  const left=await p.evaluate(()=>{advance(25);return [lens.kept,az,stick.x,keys.ShiftRight,coast.mode]})
  assert(left[0]&&Math.abs(left[1])>.08&&!left[2]&&!left[3]&&left[4]==='free',mode+JSON.stringify(left))
  console.log(mode,'sail retained at shore, steering and manual look, cancel OK')
 }
})
