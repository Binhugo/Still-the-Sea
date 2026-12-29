// Continuous air, surf and paper rustle. All sources are noise filtered by
// the current motion, independent of the recorded music.
// Both switches start on. Create the audio graph only on a user gesture.
let acoustics=null,liveSound=true
function makeAir(ctx,destination){
 const mix=ctx.createGain(),limit=ctx.createDynamicsCompressor()
 limit.threshold.value=-14;limit.ratio.value=5;limit.attack.value=.004;limit.release.value=.18
 mix.gain.value=0
 mix.connect(limit);limit.connect(destination)
 const bed=ctx.createBuffer(2,Math.round(ctx.sampleRate*7.31),ctx.sampleRate)
 const rnd=seeded(16601)
 for(let ch=0;ch<2;ch++){
  const side=bed.getChannelData(ch)
  for(let i=0;i<side.length;i++)side[i]=rnd()*2-1
 }
 function layer(low,high,at){
  const source=ctx.createBufferSource(),floor=ctx.createBiquadFilter(),roof=ctx.createBiquadFilter(),level=ctx.createGain(),pan=ctx.createStereoPanner()
  source.buffer=bed;source.loop=true
  floor.type='highpass';floor.frequency.value=low;floor.Q.value=.53
  roof.type='lowpass';roof.frequency.value=high;roof.Q.value=.58
  level.gain.value=0
  source.connect(floor);floor.connect(roof);roof.connect(level);level.connect(pan);pan.connect(mix)
  source.start(0,at)
  return {volume:level.gain,cutoff:roof.frequency,pan:pan.pan}
 }
 const wind=layer(42,460,.2),air=layer(370,1600,1.3),surf=layer(135,2600,3.1),wing=layer(97,620,4.6),hiss=layer(1200,5500,2.2)
 function set(param,value,when,tau=.084){param.setTargetAtTime(value,when,tau)}
 function level(value,at=ctx.currentTime){set(mix.gain,value,at,.044)}
 function motion(clock,velocity,altitude,roll,strength,phase,viewAngle,snow,at=ctx.currentTime){
  const speedPart=min(1,velocity/36),near=Math.exp(-max(0,altitude-1.5)*.23)
  const gust=.92+.12*sin(.83*clock)+.078*sin(2.418*clock+.44)
  const breaker=.46+.54*(.5+.5*sin(clock*.985+.64*sin(clock*.8)))
  const side=Math.sin(viewAngle)*.43
  set(wind.volume,(.25+.35*speedPart)*gust,at,.15)
  set(wind.cutoff,198+445*speedPart+150*Math.abs(roll),at)
  set(air.volume,(.025+.112*speedPart*speedPart+.033*Math.abs(roll))*(1+snow*.15)*gust,at)
  set(air.pan,roll*.24+side,at)
  set(air.cutoff,945+speedPart*1680,at)
  set(surf.volume,(.093+near*.198)*breaker,at,.18)
  set(surf.cutoff,600+near*1390+breaker*370,at,.25)
  set(surf.pan,-.22*sin(clock*.41),at,.2)
  const down=Math.pow(max(0,-cos(phase-.18)),2)
  set(wing.volume,strength*(.05+.43*down),at,.034)
  set(wing.cutoff,510+1210*down,at,.052)
  set(wing.pan,-side*.73,at)
  set(hiss.volume,near*speedPart*.045+.024*strength*down,at,.064)
 }
 function splash(distance,pan=0,at=ctx.currentTime){
  const weight=min(1,26/max(10,distance))
  for(let [offset,high,low,length,volume] of [[0,830,120,.21,1.25],[.034,4800,710,.54,.38],[.15,2150,120,.72,.31],[.38,3350,870,.43,.071]]){
   const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),hp=ctx.createBiquadFilter(),amp=ctx.createGain(),p=ctx.createStereoPanner()
   s.buffer=bed
   p.pan.value=clamp(pan)
   hp.type='highpass';hp.frequency.value=low
   f.type='lowpass';f.Q.value=.6
   const hit=at+offset
   f.frequency.setValueAtTime(high,hit);f.frequency.exponentialRampToValueAtTime(high*.37,hit+length)
   amp.gain.setValueAtTime(0,hit);amp.gain.linearRampToValueAtTime(volume*weight,hit+.014)
   amp.gain.exponentialRampToValueAtTime(.00001,hit+length)
   s.connect(hp);hp.connect(f);f.connect(amp);amp.connect(p);p.connect(mix)
   s.start(hit,rnd()*4,length)
  }
 }
 return {ctx,motion,splash,level}
}
function hush(){
 stopMusic()
 if(acoustics)acoustics.level(0)
}
function soundLabel(){
 const button=$('sound')
 button.setAttribute('aria-pressed',liveSound)
 button.title=liveSound?'关闭音效 (N)':'开启音效 (N)'
}
function wakeAir(){
 if(!liveSound)return
 try{
  const ctx=gameAudio()
  if(!acoustics)acoustics=makeAir(ctx,ctx.destination)
  ctx.resume().catch(()=>{})
  acoustics.motion(t,speed,pos.y,bank,0,beat,az,uniforms.air.value.y)
  acoustics.level(.62)
 }catch{
  liveSound=false
  soundLabel()
  $('sound').title='音效暂时不可用，点击重试 (N)'
 }
}
function toggleSound(){
 liveSound=!liveSound
 soundLabel()
 if(liveSound)wakeAir()
 else acoustics?.level(0)
 if(locked&&!paused)showLine(liveSound?'音效已开启':'音效已关闭',1.3)
}
$('sound').onclick=toggleSound
