// The dry soundtrack and wind/surf have independent controls. Only open the
// audio device inside a user gesture; turning music off on the title is silent.
let audioEngine=null
function gameAudio(){
 if(!audioEngine)audioEngine=new AudioContext()
 return audioEngine
}
const score={enabled:true,buffer:null,node:null,offset:0,generation:0}
function scoreAudio(ctx){
 if(!score.buffer){
  const bytes=Uint8Array.from(atob('@tide-mp3'),c=>c.charCodeAt(0))
  score.buffer=ctx.decodeAudioData(bytes.buffer)
 }
 return score.buffer
}
function musicLabel(){
 const button=$('music')
 button.setAttribute('aria-pressed',score.enabled)
 button.title=(score.enabled?'关闭':'开启')+'音乐 (U)'
}
async function startMusic(){
 if(!score.enabled||score.node||!flying||paused||document.hidden)return
 const ticket=++score.generation
 try{
  const ctx=gameAudio()
  const [,buffer]=await Promise.all([ctx.resume(),scoreAudio(ctx)])
  // Decoding can finish after a pause or a second click on the note.
  if(ticket!==score.generation||!score.enabled||paused||document.hidden)return
  const source=ctx.createBufferSource(),gain=ctx.createGain(),now=ctx.currentTime
  source.buffer=buffer;source.loop=true
  gain.gain.value=0
  source.connect(gain);gain.connect(ctx.destination)
  source.onended=()=>{source.disconnect();gain.disconnect()}
  source.start(now,score.offset)
  gain.gain.setTargetAtTime(.73,now,.13)
  score.node={source,gain,started:now}
 }catch{
  if(ticket!==score.generation)return
  score.buffer=null;score.enabled=false;musicLabel()
  $('music').title='无法播放，点击重试 (U)'
  showLine('音乐暂时无法播放，可按 U 重试',2)
 }
}
function stopMusic(){
 score.generation++
 if(!score.node)return
 const {source,gain,started}=score.node,now=source.context.currentTime
 score.node=null
 score.offset=(score.offset+max(0,now-started))%source.buffer.duration
 gain.gain.cancelAndHoldAtTime(now)
 gain.gain.setTargetAtTime(0,now,.012)
 source.stop(now+.085)
}
function toggleMusic(){
 score.enabled=!score.enabled
 musicLabel()
 if(score.enabled)startMusic()
 else stopMusic()
 if(locked&&!paused)showLine(score.enabled?'音乐已开启':'音乐已关闭',1.3)
}
$('music').onclick=toggleMusic
window.addEventListener('pagehide',stopMusic)
