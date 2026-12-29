// Render a deterministic sequence with the same camera and flight functions
// as interactive play. The extra code here only packages H.264 frames.
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url')
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const output=path.resolve('实机画面')
fs.mkdirSync(output,{recursive:true})
fs.mkdirSync('测试记录',{recursive:true})
const width=1024,height=576,fps=30,seconds=10
const file=path.join(output,'丹羽-环视与回正.mp4')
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
  const result=await p.evaluate(async({fps,seconds,width,height})=>{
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
   writer.configure({codec:'avc1.42001f',width,height,framerate:fps,bitrate:6700000,latencyMode:'realtime',avc:{format:'avc'}})
   manual=true;play();setQuality('detail');document.body.classList.add('hide')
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
    const vf=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)})
    writer.encode(vf,{keyFrame:i%60===0});vf.close()
    if(writer.encodeQueueSize>5||i%12===11){await writer.flush();await sent}
    if(fault)throw fault
   }
   await writer.flush();await sent;writer.close()
   return {drift:yaw-angle,meters:Math.hypot(pos.x-x,pos.z-z),az,el,count}
  },{fps,width,height,seconds})
  console.log(result)
  assert.equal(result.drift,0);assert.equal(result.az,0);assert.equal(result.el,0)
  assert.deepEqual(errors,[]);assert(desc);assert.equal(frames.length,fps*seconds)
  save()
  const test=await browser.newPage({viewport:{width,height}})
  await test.goto(pathToFileURL(file).href)
  await test.waitForFunction(()=>document.querySelector('video')?.readyState>=2)
  const info=await test.evaluate(()=>{let v=document.querySelector('video');v.pause();v.currentTime=3.3;return [v.duration,v.videoWidth,v.videoHeight]})
  assert.deepEqual(info,[seconds,width,height])
  await test.waitForFunction(()=>!document.querySelector('video').seeking)
  await test.screenshot({path:path.join('测试记录','回放检查.jpg'),quality:96})
  console.log('playback checked',info)
 }finally{await browser.close()}
})()
