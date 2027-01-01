// V7 is drawn from the original paper scene at the display's aspect-fit size.
// Nothing from the film's clock, camera or palette leaks into the flight code.
function makeFilm(canvas){
 const c=canvas.getContext('2d')
 function makeCanvas(w,h){
  const a=document.createElement('canvas')
  a.width=w;a.height=h
  return a
 }
 // @film
 return renderFrame
}

const opening={active:false,paused:false,elapsed:0,origin:0,prepared:false,draw:null,
 layer:$('opening'),film:null,sources:[],ticket:0,seen:false}
const seenKey='danyu.prologue.7'
try{opening.seen=localStorage.getItem(seenKey)==='1'}catch{}
const beginStory=$('beginStory')
beginStory.hidden=false
if(!opening.seen){
 $('actions').prepend(beginStory)
 $('alternate').append(start)
 beginStory.textContent='展翅'
 start.textContent='直接飞行'
}
function rememberStory(){
 $('actions').prepend(start)
 beginStory.hidden=true
 if(opening.seen)return
 opening.seen=true
 try{localStorage.setItem(seenKey,'1')}catch{}
}
function depart(){
 if(opening.seen)start.click()
 else beginStory.click()
}
function storyTime(){return min(66,max(0,(performance.now()-opening.origin)/1000))}

// Both score cues and the isolated effects are addressed by picture time.
// Late decodes and resumes enter at the current frame, never at frame zero.
async function soundStory(){
 const ticket=++opening.ticket
 if(!liveSound&&!score.enabled)return
 try{
  const ctx=gameAudio()
  await ctx.resume()
  if(ticket!==opening.ticket)return
  function cue(buffer,at,end,offset,volume,fadeIn,fadeOut,carry=false){
   if(ticket!==opening.ticket)return
   const time=storyTime()
   if(time>=end)return
   const now=ctx.currentTime,when=now+max(0,at-time),seek=offset+max(0,time-at)
   const source=ctx.createBufferSource(),gain=ctx.createGain()
   source.buffer=buffer;source.loop=carry
   source.connect(gain);gain.connect(ctx.destination)
   source.onended=()=>{source.disconnect();gain.disconnect()}
   const level=u=>volume*ease01((u-at)/fadeIn)*(fadeOut?ease01((end-u)/fadeOut):1)
   const start=max(time,at)
   gain.gain.setValueAtTime(0,when)
   gain.gain.linearRampToValueAtTime(level(start+.03),when+.03)
   for(const [a,b] of [[at,at+fadeIn],[end-fadeOut,end]]){
    for(let i=1;i<=24&&b>a;i++){
     const u=a+(b-a)*i/24
     if(u>start+.03)gain.gain.linearRampToValueAtTime(level(u),now+u-time)
    }
   }
   source.start(when,seek)
   if(!carry)source.stop(now+end-time)
   opening.sources.push({source,gain,started:when,offset:seek,carry})
  }
  if(score.enabled)scoreAudio(ctx).then(buffer=>{
   cue(buffer,.52,16.28,43.91,.675*score.volume,.76,2.25)
   cue(buffer,49.55,66,0,.885*score.volume,1.34,0,true)
  }).catch(()=>{score.buffer=null})
  if(liveSound){
   if(!opening.fx){
    const bytes=Uint8Array.from(atob('@foley-mp3'),ch=>ch.charCodeAt(0))
    opening.fx=ctx.decodeAudioData(bytes.buffer)
   }
   cue(await opening.fx,0,66,0,1,.04,0)
  }
 }catch{opening.fx=null}
}
function silenceStory(join=false){
 opening.ticket++
 for(const node of opening.sources){
  const {source,gain,started,offset,carry}=node,now=source.context.currentTime
  gain.gain.cancelAndHoldAtTime(now)
  if(join&&carry&&started<=now&&score.enabled){
   // Transfer ownership of this very same looping source to the game.
   score.node=node;score.offset=offset;score.failed=false
   gain.gain.setTargetAtTime(score.volume,now,.34)
  }else{
   gain.gain.setTargetAtTime(0,now,.02)
   source.stop(now+.11)
  }
 }
 opening.sources.length=0
}

beginStory.onclick=()=>{
 if(flying||graphicsLost||opening.active||!$('veil').hidden)return
 hush();stopInput();closeSky()
 opening.active=true
 opening.film=document.createElement('canvas')
 const size=min(100,max(48,Math.ceil(min(innerWidth/16,innerHeight/9)*min(1.5,devicePixelRatio))))
 opening.film.width=size*16;opening.film.height=size*9
 opening.layer.prepend(opening.film)
 opening.layer.hidden=false
 document.body.classList.add('inStory')
 opening.draw=makeFilm(opening.film)
 resumeStory()
}
function resumeStory(){
 if(graphicsLost||!opening.active)return
 opening.paused=false
 $('resumeStory').hidden=true
 opening.layer.classList.remove('still')
 opening.origin=performance.now()-1000*opening.elapsed
 manual=false
 lock()
 soundStory()
}
function pauseStory(){
 if(!opening.active||opening.paused)return
 opening.paused=true
 $('skipStory').style.opacity='1'
 silenceStory()
 pending=false;attempt++
 if(document.pointerLockElement===canvas)document.exitPointerLock()
 opening.layer.classList.add('still')
 $('resumeStory').hidden=false
}
function toggleStory(){
 if(opening.paused)resumeStory()
 else pauseStory()
}
function finishStory(){
 if(!opening.active||graphicsLost)return
 silenceStory(true)
 opening.active=false
 opening.layer.hidden=true
 opening.film.remove()
 opening.draw=opening.film=opening.fx=null
 document.body.classList.remove('inStory')
 // On natural completion fly(dt) integrates the next step from the last
 // rendered position. Only a manual skip bypasses the rest of the approach.
 if(opening.prepared&&opening.elapsed<66)pos.z=opening.landing
 body.visible=!first
 stopInput()
 play()
 musicLabel()
}
$('skipStory').onclick=finishStory
$('resumeStory').onclick=resumeStory
canvas.onclick=()=>{
 if(opening.active){if(locked)finishStory()}
 else if(!flying)depart()
}

// Match the height of the painted horizon, apparent wingspan and centre of
// the bird. The last part of the shot is rendered by the flight camera.
function storyCamera(){
 const blend=ease01((opening.elapsed-64.58)/1.42)
 const fit=min(1,cam.aspect*9/16)
 const pitch=-Math.atan(.089*fit)*(1-blend)
 const elevation=Math.atan(.104*fit)*(1-blend)+.135*blend-pitch
 const radius=8.35/fit*(1-blend)+viewRadius()*blend
 cam.position.set(pos.x,pos.y+radius*sin(elevation),pos.z+radius*cos(elevation))
 cam.rotation.set(pitch,0,0,'YXZ')
 if(first){
  const enter=ease01((opening.elapsed-64.87)/1.13)
  cam.position.lerp(V(pos.x,pos.y+.5+1.07*sin(PI*enter),pos.z-.91),enter)
  body.position.y-=enter*enter*1.2
  body.visible=enter<.94
 }
}
function storyFrame(){
 if(opening.paused)return true
 const sec=opening.elapsed=storyTime()
 if(sec>=66){finishStory();return false}
 if(sec<64.67)opening.draw(sec)
 $('skipStory').style.opacity=String(1-.47*ease01((sec-3)/1.2)-.53*ease01((sec-62)/2))
 if(sec<62)return true
 if(!opening.prepared){
  restoreSea()
  opening.landing=pos.z
  opening.prepared=true
  resetLook(false)
  effort=wingLoad=0
  body.visible=true
 }
 pos.z=opening.landing+(66-sec)*speed
 // Draw a returning shoreline under the dissolve before handing over input.
 findWater()
 opening.layer.style.backgroundColor='rgba(6,20,34,'+(1-ease01((sec-62.45)/.54))+')'
 if(sec>=64.67)opening.film.hidden=true
 return false
}

// In the brief overlap keep one continuous ocean under both models. Capture
// the unobstructed patch before drawing the live bird into the same frame.
function revealBird(){
 const sec=opening.elapsed
 body.visible=false
 r.render(scene,cam)
 body.visible=true
 if(sec<=64.09)return
 const film=opening.film,c=film.getContext('2d')
 const h=min(canvas.height,canvas.width*9/16),w=h*16/9
 c.save()
 c.scale(film.width/1600,film.height/900)
 c.globalCompositeOperation='destination-over'
 const px=w/1600
 c.drawImage(canvas,canvas.width/2-415*px,canvas.height/2-108*px,830*px,330*px,385,342,830,330)
 c.globalCompositeOperation='destination-out'
 const rad=480*ease01((sec-64.09)/.58)
 const front=c.createRadialGradient(800,520,max(0,rad-95),800,520,rad)
 front.addColorStop(0,'black');front.addColorStop(1,'#0000')
 c.fillStyle=front;c.fillRect(0,0,1600,900)
 c.restore()
 // Only redraw the small region containing the live bird.
 const unit=min(innerWidth/1600,innerHeight/900)
 r.setScissor(innerWidth/2-415*unit,innerHeight/2-222*unit,830*unit,330*unit)
 r.setScissorTest(true)
 r.render(scene,cam)
 r.setScissorTest(false)
}
