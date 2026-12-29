// Render a deterministic sequence with the same camera and flight functions
// as interactive play. The extra code here only packages H.264 frames.
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url')
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const output=path.resolve('实机画面')
fs.mkdirSync(output,{recursive:true})
fs.mkdirSync('测试记录',{recursive:true})
const shore=process.argv.includes('--shore'),showcase=shore||process.argv.includes('--sea')
const width=showcase?1280:1024,height=showcase?720:576,fps=30,seconds=shore?16:showcase?22:10
const file=path.join(output,shore?'海未平-步行与跳跃.mp4':showcase?'海未平-飞行与归栖.mp4':'丹羽-环视与回正.mp4')
const frames=[],keys=[]
let desc
const cat=(...a)=>Buffer.concat(a)
const b=s=>Buffer.from(s,'ascii'),zero=n=>Buffer.alloc(n)
function n(...vs){const v=zero(4*vs.length);vs.forEach((x,i)=>v.writeUInt32BE(x>>>0,i*4));return v}
function sh(...vs){const v=zero(2*vs.length);vs.forEach((x,i)=>v.writeUInt16BE(x,i*2));return v}
const box=(tag,...args)=>{const p=cat(...args);return cat(n(p.length+8),b(tag),p)}
const full=(tag,...args)=>box(tag,n(0),...args)
const matrix=n(65536,0,0,0,65536,0,0,0,1073741824)
function save(){
 const total=frames.length
 const head=box('ftyp',b('isom'),n(512),b('isomiso2avc1mp41'))
 const mvhd=full('mvhd',n(0,0,fps,total,65536),sh(256,0),zero(8),matrix,zero(24),n(2))
 const tkhd=box('tkhd',n(7,0,0,1,0,total),zero(16),matrix,n(width<<16,height<<16))
 const mdhd=full('mdhd',n(0,0,fps,total),sh(0x55c4,0))
 const hdlr=full('hdlr',n(0),b('vide'),zero(12),b('VideoHandler\0'))
 const avc1=box('avc1',zero(6),sh(1),zero(16),sh(width,height),n(72<<16,72<<16,0),sh(1),zero(32),sh(24,65535),box('avcC',desc))
 function makeMoov(offset){
  const table=box('stbl',full('stsd',n(1),avc1),full('stts',n(1,total,1)),full('stss',n(keys.length,...keys)),full('stsc',n(1,1,total,1)),full('stsz',n(0,total,...frames.map(f=>f.length))),full('stco',n(1,offset)))
  const minf=box('minf',box('vmhd',n(1,0,0)),box('dinf',full('dref',n(1),box('url ',n(1)))),table)
  return box('moov',mvhd,box('trak',tkhd,box('mdia',mdhd,hdlr,minf)))
 }
 const moov=makeMoov(head.length+makeMoov(0).length+8)
 fs.writeFileSync(file,cat(head,moov,box('mdat',...frames)))
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width,height}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(pathToFileURL(path.resolve('精卫填海-丹羽.html')).href)
  await p.exposeFunction('sendChunk',(data,info,key,timestamp)=>{
   if(info)desc=Buffer.from(info,'base64')
   if(key)keys.push(frames.length+1)
   assert.equal(Math.round(timestamp*fps/1e6),frames.length)
   frames.push(Buffer.from(data,'base64'))
   if(frames.length%60===0)console.log(frames.length)
  })
  const result=await p.evaluate(async({fps,seconds,width,height,showcase,shore})=>{
   const encode=bytes=>{
    const data=new Uint8Array(bytes)
    let s=''
    for(let i=0;i<data.length;i+=8192)s+=String.fromCharCode(...data.subarray(i,i+8192))
    return btoa(s)
   }
   let sent=Promise.resolve(),fault
   const writer=new VideoEncoder({output:(chunk,meta)=>{
    const buffer=new Uint8Array(chunk.byteLength)
    chunk.copyTo(buffer)
    const data=meta.decoderConfig?.description
    sent=sent.then(()=>window.sendChunk(encode(buffer),data?encode(data):null,chunk.type==='key',chunk.timestamp))
   },error:e=>{fault=e}})
   writer.configure({codec:'avc1.42001f',width,height,framerate:fps,bitrate:showcase?9700000:6700000,latencyMode:'realtime',avc:{format:'avc'}})
   manual=true;play();setQuality('detail');document.body.classList.add('hide')
   const assertFiniteView=()=>{
    if(![...pos.toArray(),...cam.position.toArray(),...cam.quaternion.toArray()].every(Number.isFinite))throw Error('Invalid replay pose at '+t)
   }
   if(shore){
   // One continuous climb, alight, walk, jump and launch from the live simulation.
   Math.random=seeded(4385)
   journal.eventsOn=false
   changeSky(4,true);almanac=339
   for(let i=0;i<65;i++)weather(1/60)
   const home=impact(V(0,0,0),null,86)
   home.decor=['plum','lamp','nest','vane','tower','pier','mill','lamp'].map((key,slot)=>({slot,turn:0,key}))
   rebuildLand(home,86);arrangeReefs(2)
   yaw=tilt=0;speed=18;t=15.6;pos.set(0,1.85,72)
   az=-.43;el=-.119;zoom=lens.distance=1.34
   const originalYaw=yaw
   let top=0,touch=false,perch,steps=0,walked=0,drift=0,jumpHeight=0
   const sceneFrame=i=>{
    const seconds=i/fps
    if(i===fps*4)landOrFly()
    if(i===fps*7)keys.KeyD=true
    if(i===fps*8)jumpFromGround()
    if(i===fps*9)keys.ShiftLeft=true
    if(i===fps*9.5)keys.ShiftLeft=keys.KeyD=false
    if(stride.jump)jumpHeight=max(jumpHeight,pos.y-groundSurface(pos.x,pos.z)-.54)
    if(i===fps*12){walked=metersTo(perch,pos);steps=stride.count;landOrFly()}
    if(seconds<4){
     az=-.43-.43*ease01((seconds-.3)/3.55)
     el=-.119-.108*ease01((seconds-1.1)/2.8)
     zoom=1.34+.32*ease01((seconds-.65)/3.25)
     top=max(top,pos.y);drift=max(drift,Math.abs(yaw-originalYaw))
    }
    if(seconds>=4&&seconds<7){
     const u=ease01((seconds-4)/2.88)
     zoom=1.66-.68*u
     el=-.227+.237*u
     az=-.86*(1-u)
    }
    if(seconds>=7&&seconds<12){
     if(!touch){perch=pos.clone();touch=settled()}
     az=.4*ease01((seconds-9.6)/2.36)
     el=.01+.135*ease01((seconds-7)/3.2)
     zoom=.98+.144*ease01((seconds-8.5)/3.44)
    }
    if(seconds>=12)zoom=1.124+.344*ease01((seconds-12)/3.94)
    frame(last+1000/fps)
   }
   for(let i=0;i<seconds*fps;i++){
    sceneFrame(i)
    assertFiniteView()
    const vf=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)})
    writer.encode(vf,{keyFrame:i%60===0});vf.close()
    if(writer.encodeQueueSize>4||i%12===11){await writer.flush();await sent}
    if(fault)throw fault
   }
   await writer.flush();await sent;writer.close()
   return {touch,top,steps,walked,jumpHeight,drift,departed:coast.mode==='free'}
   }
   if(showcase){
   // Four cuts from the live simulation. A prepared island is introduced
   // halfway through to show what can be built during a longer voyage.
   Math.random=seeded(701)
   quietFor=999
   speed=14.4;pos.y=7.35;t=22.7;yaw=-.03
   const progress=v=>smooth(Math.max(0,Math.min(1,v)))
   let firstShore=0,lightSeen=false,home=null
   startEncounter('whale')
   const side=encounter.side
   for(let i=0;i<seconds*fps;i++){
    const s=i/fps
    if(s<5.75){
     const u=progress((s-.66)/5.58)
     az=-side*(.03+.88*u)
     el=-.038-.084*u
     zoom=.95+.39*u
     if(encounter?.rewarded)lightSeen=true
    }
    if(i===Math.ceil(5.75*fps)){
     retireEvent();quietFor=999;changeSky(0,true)
     speed=27.5;pos.set(720,2.24,250);yaw=-.305;tilt=0
     resetLook();az=-.414;el=-.128;lens.distance=zoom=1.08
     for(const w of wake)w.w=0
    }
    if(s>=5.75&&s<10.5){
     const u=progress((s-5.75)/4.75)
     if(i===Math.round(6.72*fps)){drop();landOrFly()}
     az=-.414+.57*u
     el=-.095-.236*u;zoom=1.08+.45*u
     if(isles.length)firstShore=isles[0].n
    }
    if(i===10.5*fps){
     freeCoast();coast.fold=0;coast.boost=0
     speed=16;pos.set(0,11.6,38);yaw=tilt=0
     resetLook();az=.22;el=-.19;zoom=lens.distance=1.7
     for(const w of wake)w.w=0
     home=impact(V(0,0,0),null,68)
     home.decor=['vane','tower','mill','plum','pier','lamp','plum','lamp'].map((key,slot)=>({slot,turn:0,key}))
     rebuildLand(home,68);arrangeReefs(.01)
     coast.rested=0
     journal.bonds.gull=true;chooseFriend('gull')
     storeStones(1);journal.charges=1;circleIsland()
     coast.elapsed=coast.duration+1
     coast.radius=circleRadius(home)
     coast.bearing=.72;coast.sign=1;coast.targetHeight=11.6
     // Cutting into an established orbit skips its first simulation step.
     coast.pathHeight=coast.targetHeight
     lens.settle=lens.climb=lens.parallax=0
     yaw=coast.bearing-PI*.5
     lens.shoreAngle=1
     changeSky(2,true)
    }
    if(s>=10.5&&s<16){
     const q=progress((s-10.5)/5.3)
     zoom=1.7-.25*q;az=.22+.26*q;el=-.184+.038*q
     if(i===12*fps)useTide()
     if(i===13*fps)keys.Space=true
    }
    if(i===16*fps){
     keys.Space=false;landOrFly()
     changeSky(0)
    }
    if(s>=16){
     const u=progress((s-16)/5.66)
     zoom=1.45-.4*u
     el=-.154+.13*u
     az=.48+.82*u
    }
    frame(last+1000/fps)
    assertFiniteView()
    const vf=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)})
    writer.encode(vf,{keyFrame:i%60===0||i===Math.ceil(5.75*fps)||s===10.5});vf.close()
    if(writer.encodeQueueSize>4||i%12===11){await writer.flush();await sent}
    if(fault)throw fault
   }
   await writer.flush();await sent;writer.close()
   return {firstShore,lightSeen,home:home.n,settled:settled(),tall:home.decor.length}
   }
   t=9.7;speed=19;pos.y=5.5;yaw=.035;changeSky(0,true)
   const angle=yaw,x=pos.x,z=pos.z
   const ease=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)}
   for(let i=0;i<seconds*fps;i++){
    const s=i/fps
    if(i===30||i===176)beginLook()
    if(i>=30&&i<120){
     const u=ease((s-1)/2.54)
     mouseDelta((az+2.07*u)/.0045,(el+.14*u)/.0039)
     zoom=1-.25*u
    }
    if(i===120||i===254){endLook();zoom=1}
    if(i>=176&&i<254){
     const u=ease((s-176/30)/1.85)
     mouseDelta((az-1.38*u)/.0045,(el+.49*u)/.0039)
     zoom=1-.20*u
    }
    if(i===209)drop()
    frame(last+1000/fps)
    assertFiniteView()
    const vf=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)})
    writer.encode(vf,{keyFrame:i%60===0});vf.close()
    if(writer.encodeQueueSize>5||i%12===11){await writer.flush();await sent}
    if(fault)throw fault
   }
   await writer.flush();await sent;writer.close()
   return {drift:yaw-angle,meters:Math.hypot(pos.x-x,pos.z-z),az,el,count}
  },{fps,width,height,seconds,showcase,shore})
  console.log(result)
  if(shore)assert(result.touch&&result.top>13&&result.drift<.001&&result.steps>=15&&result.walked>9&&result.jumpHeight>1&&result.departed)
  else if(showcase)assert(result.lightSeen&&result.firstShore===3&&result.home>=78&&result.settled&&result.tall===8)
  else {assert.equal(result.drift,0);assert.equal(result.az,0);assert.equal(result.el,0)}
  assert.deepEqual(errors,[]);assert(desc);assert.equal(frames.length,fps*seconds)
  save()
  const test=await browser.newPage({viewport:{width,height}})
  await test.goto(pathToFileURL(file).href)
  await test.waitForFunction(()=>document.querySelector('video')?.readyState>=2)
  const info=await test.evaluate(()=>{let v=document.querySelector('video');v.pause();v.currentTime=3.3;return [v.duration,v.videoWidth,v.videoHeight]})
  assert.deepEqual(info,[seconds,width,height])
  await test.waitForFunction(()=>!document.querySelector('video').seeking)
  await test.screenshot({path:path.join('测试记录','回放检查.jpg'),quality:96})
  if(showcase){
   for(const n of (shore?[1.8,2.9,5.9,7.6,8.3,9.3,11,12.35,14.4]:[3.7,7.8,10.3,13.4,16.1,20.7])){
    await test.evaluate(n=>{document.querySelector('video').currentTime=n},n)
    await test.waitForFunction(()=>!document.querySelector('video').seeking)
    await test.screenshot({path:path.join('测试记录',(shore?'越塔-':'剪影-')+n+'.jpg'),quality:93})
   }
  }
  console.log('playback checked',info)
 }finally{await browser.close()}
})()
