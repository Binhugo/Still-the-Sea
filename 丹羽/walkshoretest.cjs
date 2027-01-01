const {run}=require('./crossingtest.cjs')
run(async({p,width,snap,assert})=>{
 const prepared=await p.evaluate(()=>{
  journal.eventsOn=false;windHints.on=false
  pos.set(0,12,-334);yaw=0;tilt=-.22
  ocean.clock=0;advance(6)
  const q=seaMoment.near
  const block=pave(V(q.x+7,0,q.z+1.5),1)
  advance(43)
  freeCoast();pos.set(q.x,10,q.z+1.5);landOrFly(q);advance(110)
  const dry=pathToDry()
  const slopes=[]
  for(let i=0;i<8;i+=.35){
   const x=q.x+i,z=q.z+1.5
   slopes.push([+i.toFixed(1),+groundSurface(x,z).toFixed(2),+safeFoot(x,z),+roomToTurn(x,z)])
  }
  return [coast.mode,coast.reef?.wild,dry.length,dry.at(-1)?.x,slopes]
 })
 console.log(width,prepared.slice(0,4),prepared[4].filter(a=>!a[2]||!a[3]))
 assert.equal(prepared[0],'rest')
 assert.equal(prepared[1],true)
 await snap('waiting')
 const raised=await p.evaluate(()=>{
  ocean.clock=0;speedTime()
  let steps=0,maxDelta=0,below=0,oldY=pos.y
  for(let n=0;n<3275&&ocean.clock<121;n++){
   advance(1)
   if(stride.walking)steps++
   if(!settled())break
   if(pos.y-.54<tideAt(pos.x,pos.z)-.02)below++
   maxDelta=max(maxDelta,Math.abs(oldY-pos.y))
   oldY=pos.y
  }
  return {stopped:jumpLight===0,mode:coast.mode,owned:coast.reef===isles[0],steps,below,maxDelta,x:pos.x,y:pos.y,clock:ocean.clock}
 })
 console.log('reached',raised)
 await snap('last-stone')
 assert.ok(raised.mode==='rest'&&raised.stopped&&raised.owned&&raised.steps>8&&!raised.below&&raised.maxDelta<.32)
 const lifted=await p.evaluate(()=>{
  ocean.clock=213;advance(2)
  liftOrPlace()
  const before=coast.mode
  advance(64)
  const after=coast.mode
  finishMove(V(28,0,-348))
  return [before,after,count,shoalFloor(7,-346.5),isles[0].x,isles[0].z,!!seaMoment.move]
 })
 console.log('leaving',lifted)
 assert.deepEqual(lifted,['leave','free',1,-1.5,28,-348,false])
}).catch(e=>{console.error(e);process.exitCode=1})
