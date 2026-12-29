// The soundtrack and wind/surf have independent controls. The note on the
// menu is also a user gesture, so players can listen before they fly.
let audioEngine=null
function gameAudio(){
 if(!audioEngine)audioEngine=new AudioContext()
 return audioEngine
}
const score={enabled:true,buffer:null,node:null,offset:0,generation:0,volume:.9,loading:false,failed:false}
function scoreAudio(ctx){
 if(!score.buffer){
  const bytes=Uint8Array.from(atob('@tide-mp3'),c=>c.charCodeAt(0))
  score.buffer=ctx.decodeAudioData(bytes.buffer)
 }
 return score.buffer
}
function musicLabel(){
 const button=$('music'),menu=!flying||paused
 const text=score.failed?'重试':score.loading?'载入中':score.node?'播放中':score.enabled?'试听':'已关'
 button.setAttribute('aria-pressed',score.enabled)
 button.title=(score.failed?'重试播放音乐':score.node||score.loading?'关闭音乐':menu?'试听《潮痕》':'开启音乐')+' (U)'
 button.setAttribute('aria-label',button.title)
 $('musicText').textContent=text
 $('mix').hidden=!menu||!score.node
 $('musicError').hidden=!menu||!score.failed
}
async function startMusic(preview=false){
 if(!score.enabled||score.node||score.loading||(!preview&&(!flying||paused))||document.hidden)return
 const ticket=++score.generation
 score.loading=true;score.failed=false;musicLabel()
 // A denied autoplay request can leave resume() pending without rejecting.
 let timer
 try{
  const ctx=gameAudio()
  const ready=Promise.all([ctx.resume(),scoreAudio(ctx)])
  const [,buffer]=await Promise.race([ready,new Promise((_,reject)=>{
   timer=setTimeout(()=>reject(new Error('Audio start timed out')),4500)
  })])
  // Decoding can finish after a pause or a second click on the note.
  if(ticket!==score.generation)return
  if(document.hidden||ctx.state!=='running')throw new Error('Audio unavailable')
  const source=ctx.createBufferSource(),gain=ctx.createGain(),now=ctx.currentTime
  source.buffer=buffer;source.loop=true
  gain.gain.value=0
  source.connect(gain);gain.connect(ctx.destination)
  source.onended=()=>{source.disconnect();gain.disconnect()}
  source.start(now,score.offset)
  gain.gain.setTargetAtTime(score.volume,now,.055)
  score.node={source,gain,started:now}
 }catch{
  if(ticket!==score.generation)return
  score.buffer=null;score.failed=true
  if(flying&&!paused)showLine('音乐暂时无法播放，按 U 重试',4)
 }finally{
  clearTimeout(timer)
  if(ticket===score.generation){score.loading=false;musicLabel()}
 }
}
function stopMusic(){
 score.generation++
 score.loading=false
 if(!score.node){musicLabel();return}
 const {source,gain,started}=score.node,now=source.context.currentTime
 score.node=null
 musicLabel()
 score.offset=(score.offset+max(0,now-started))%source.buffer.duration
 gain.gain.cancelAndHoldAtTime(now)
 gain.gain.setTargetAtTime(0,now,.012)
 source.stop(now+.085)
}
function toggleMusic(){
 score.enabled=!(score.node||score.loading)
 if(score.enabled)startMusic(true)
 else stopMusic()
 if(locked&&!paused)showLine(score.enabled?'音乐已开启':'音乐已关闭',1.3)
}
$('musicVolume').oninput=e=>{
 score.volume=Number(e.target.value)/100
 $('mixLevel').textContent=e.target.value+'%'
 if(score.node)score.node.gain.gain.setTargetAtTime(score.volume,audioEngine.currentTime,.035)
}
$('musicVolume').onkeydown=e=>{if(e.code.startsWith('Arrow'))e.stopPropagation()}
$('music').onclick=toggleMusic
musicLabel()
window.addEventListener('pagehide',stopMusic)
