// Leave a quiet stretch after launch. Use the same coast fixture as the
// ridge physics test and the live scheduler, sight lines and wind field.
const {run}=require('./crossingtest.cjs')
const {bankRun}=require('./ridgewindtest.cjs')
run(async({p,assert,width,snap,open})=>{
 for(const mode of ['sea','shore','lee','off','away']){
  if(mode!=='sea'){
   await p.evaluate(()=>{maySave=false;localStorage.clear()})
   await open()
  }
  await p.evaluate(()=>advance(106,.04))
  if(mode==='shore'||mode==='lee')await p.evaluate(bankRun,{face:mode==='shore'?1:-1,hold:false})
  await p.evaluate(mode=>{
   if(mode!=='shore'&&mode!=='lee'){
    const z=farWind(0,-2220).centre
    const x=seaRoad(z,0)+12/cos(roadHeading(z,0))
    speed=16;tilt=yaw=0;pos.set(x,11,z+89)
   }
   quietFor=wonderTime=family.probe=999
   journal.eventsOn=mode!=='off'
   windHints.on=true
   windFlight.next.slip=windFlight.next.bend=t+20
   const out=window.samples={kind:null,calls:0,shown:0,lift:0,wings:0,up:0,thermal:0,safe:99,turn:0,elapsed:0,cue:''}
   const prior=yaw
   let last=-1
   window.traceSkein=n=>{
    for(let i=0;i<n;i++){
     advance(1,.04)
     const a=passingV
     out.elapsed+=.04
     out.thermal=max(out.thermal,aero.thermal)
     out.turn=max(out.turn,Math.abs(yaw-prior))
     if(!a.active)continue
     if(last!==windFlight.last){out.calls++;last=windFlight.last}
     out.kind=a.kind
     if(a.visible){
      out.shown+=.04
      if(!out.cue&&windFlight.word?.kind==='rise'&&windFlight.word.bird&&!windFlight.word.felt){
       out.cue=$('windNote').textContent
       out.cueAt=out.elapsed
      }
      if(out.elapsed-out.cueAt>.42&&mode!=='away')keys.ShiftLeft=true
     }
     out.lift=max(out.lift,a.rise)
     out.up=max(out.up,a.lead.position.y-a.y)
     if(a.rise>.8)out.wings=max(out.wings,Math.abs(a.birds[0].wings[0].rotation.z))
     for(const b of a.birds){
      const p=b.body.position
      out.safe=min(out.safe,p.y-clearance(p.x,p.z))
     }
    }
    return {...out}
   }
  },mode)
  await p.evaluate(()=>traceSkein(41))
  if(mode==='sea'||mode==='shore')await snap('geese-'+mode)
  const info=await p.evaluate(()=>traceSkein(112))
  console.log(width,mode,info)
  if(mode==='lee'||mode==='off'){assert.equal(info.calls,0);continue}
  assert.equal(info.kind,mode==='away'?'sea':mode)
  assert.ok(info.cue.includes(width===844?'滑翔':'Shift'))
  assert.ok(info.calls===1&&info.shown>1.2&&info.safe>2&&info.turn===0)
  assert.ok(info.lift>.74&&info.up>4&&info.wings<.19)
  assert.ok(mode==='away'?info.thermal===0:info.thermal>.22)
  assert.ok(await p.evaluate(()=>{journal.eventsOn=false;advance(1);return !passingV.active&&!passingV.visible&&passingV.birds.every(b=>!b.body.visible)}))
 }
})
