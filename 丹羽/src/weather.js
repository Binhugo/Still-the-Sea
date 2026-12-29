// The sky surrounds the camera. Flakes are placed in world space, so looking
// around never rotates snowfall, and flying faster creates real parallax.
const weatherNames=['寒昼','飞雪','月夜','初明','流转']
let skyMode=4,fixedSky=0,skyAnchor=null,skyStamp=''
const sunriseGlow=new T.Color(0xffc992),sunriseMist=new T.Color(0xc4a7a2)
const colorNoon=new T.Color(0xf4faff),colorMoon=new T.Color(0xa2cbff)
const colorDayFog=new T.Color(0x879eab),colorNightFog=new T.Color(0x2a455c),colorSnowFog=new T.Color(0xaabcc7)
const skyButtons=[...document.querySelectorAll('[data-sky]')]
const skyDial=$('skyDial'),skyOptions=$('skyOptions'),season=$('season')
function refreshDial(hour){
 const cycle=skyMode===4
 const time=hour.u*24
 const stage=time<1?'晨曦':time<4?'清晨':time<8?'正午':time<11?'午后':time<13?'暮色':time<16?'入夜':time<22?'深夜':'黎明'
 const period=cycle?stage:''
 const icon=skyMode===1?'snow':(skyMode===2||cycle&&hour.moon>.5)?'moon':'day'
 const stamp=skyMode+icon+period
 if(skyStamp===stamp)return
 skyStamp=stamp
 skyDial.dataset.icon=icon
 $('skyModeText').textContent=weatherNames[skyMode]
 $('skyPeriod').textContent=period
 $('skyCurrent').textContent=weatherNames[skyMode]+(cycle?' · '+period:'')
 skyDial.setAttribute('aria-label','天色，'+$('skyCurrent').textContent)
}
function changeSky(id,initial=false){
 skyMode=weatherNames[id]&&!(+id===3&&$('dawn').disabled)?Number(id):0
 if(skyMode!==4){fixedSky=skyMode;jumpLight=0}
 for(const b of skyButtons)b.setAttribute('aria-pressed',Number(b.dataset.sky)===skyMode)
 const hour=daylight(almanac)
 refreshDial(hour)
 if(initial){
  const cycle=skyMode===4
  uniforms.dawn.value=cycle?hour.rose:+(skyMode===3)
  if(cycle)uniforms.sun.value.set(.82*cos(hour.u*2*PI),.063+.68*Math.abs(hour.e),-1).normalize()
  uniforms.air.value.set(cycle?hour.moon:+(skyMode===2),+(skyMode===1))
  uniforms.climate.value.set(cycle?hour.rain:0,cycle?hour.gale:0,cycle&&hour.u>.3&&hour.u<.65?hour.rose:0)
 }else if(flying&&!paused)showLine(weatherNames[skyMode],1.8)
}
function closeSky(refocus=false){
 if(!skyAnchor)return
 season.hidden=true
 skyAnchor.setAttribute('aria-expanded','false')
 if(refocus)skyAnchor.focus({preventScroll:true})
 skyAnchor=null
}
function positionSky(){
 if(!skyAnchor)return
 const anchor=skyAnchor.getBoundingClientRect(),w=season.offsetWidth,h=season.offsetHeight
 const x=anchor.left+(anchor.width-w)/2
 season.style.left=max(10,min(innerWidth-w-10,x))+'px'
 season.style.top=max(8,min(innerHeight-h-8,anchor.bottom+h+16>innerHeight?anchor.top-h-8:anchor.bottom+8))+'px'
}
for(const b of skyButtons)b.onclick=()=>{changeSky(+b.dataset.sky);closeSky(true)}
for(const b of [skyDial,skyOptions])b.onclick=()=>{
 if(skyAnchor===b){closeSky();return}
 closeSky()
 skyAnchor=b
 b.setAttribute('aria-expanded','true')
 season.hidden=false
 positionSky()
 skyButtons.find(v=>v.getAttribute('aria-pressed')==='true').focus({preventScroll:true})
}
window.addEventListener('resize',positionSky)
window.addEventListener('blur',()=>closeSky())
document.addEventListener('pointerdown',e=>{
 if(!skyAnchor||season.contains(e.target)||skyAnchor.contains(e.target))return
 closeSky()
 if(e.target===canvas&&e.button===0)e.stopPropagation()
},true)
document.addEventListener('keydown',e=>{
 if(!skyAnchor){
  if(e.target===skyDial&&!locked&&(e.code==='Enter'||(!flying||paused)&&e.code==='Space'))e.stopPropagation()
  return
 }
 if(e.code.startsWith('Arrow')){
  const order=skyButtons.filter(b=>!b.disabled)
  const delta=e.code==='ArrowLeft'||e.code==='ArrowUp'?-1:1
  order[(order.indexOf(e.target)+delta+order.length)%order.length].focus()
  e.preventDefault();e.stopPropagation()
 }else if(e.code==='Escape'){
  closeSky(true)
  e.preventDefault();e.stopPropagation()
 }else if((e.code==='Enter'||e.code==='Space')&&season.contains(e.target))e.stopPropagation()
 else if(e.code!=='Tab')closeSky()
},true)
document.addEventListener('focusin',e=>{
 if(skyAnchor&&!season.contains(e.target)&&!skyAnchor.contains(e.target))closeSky()
})
function fallingPaper(){
 const n=2850,geo=new T.BufferGeometry(),corners=[],drift=[],centers=[],rnd=seeded(987)
 for(let i=0;i<n;i++){
  const x=rnd(),y=rnd(),z=rnd(),q=rnd()
  for(const [u,v] of [[-.68,0],[0,1.14],[.77,0],[.77,0],[0,-1.21],[-.68,0]]){
   centers.push(x,y,z);corners.push(u,v);drift.push(q)
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(centers,3))
 geo.setAttribute('wind',new T.Float32BufferAttribute(drift,1))
 geo.setAttribute('corner',new T.Float32BufferAttribute(corners,2))
 const sheet=new T.Mesh(geo,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`
 uniform float t;
 uniform vec2 air;uniform vec4 seaOffset;
 attribute float wind;
 attribute vec2 corner;
 varying float alpha;
 void main(){
  float s=t*(1.6+1.4*wind)+63.*wind;
  vec3 gust=vec3(.89*t+.31*cos(s),-(1.7+1.06*wind)*t,.25*sin(.61*s)+.72*t);
  float side=39.;
  vec3 local=(fract(position+(gust-cameraPosition-vec3(seaOffset.x,0.,seaOffset.y))/side)-.5)*side;
  float d=length(local);
  float sz=.012+.041*wind;
  float a=s*.78;
  vec2 uv=mat2(cos(a),sin(a),-sin(a),cos(a))*corner;
  vec4 eye=viewMatrix*vec4(cameraPosition+local,1.);
  eye.xy+=uv*sz;
  alpha=air.y*(.37+.51*wind)*smoothstep(.95,3.,d)*(1.-smoothstep(11.,19.,d))*smoothstep(0.,.46,local.y+cameraPosition.y);
  gl_Position=projectionMatrix*eye;
 }`,
 fragmentShader:`varying float alpha;void main(){gl_FragColor=vec4(.94,.977,1.,alpha);}`}))
 sheet.frustumCulled=false;sheet.renderOrder=3;scene.add(sheet)
 return sheet
}
const snowflakes=fallingPaper()
function weather(dt){
 const hour=climateStep(dt),c=uniforms.climate.value
 if(skyMode===4)refreshDial(hour)
 const air=uniforms.air.value
 const dawn=uniforms.dawn.value+=((skyMode===4?hour.rose:skyMode===3?1:0)-uniforms.dawn.value)*(1-exp(-2.1*dt))

 air.x+=((skyMode===4?hour.moon:skyMode===2?1:0)-air.x)*(1-exp(-2.1*dt))
 air.y+=((skyMode===1?1:0)-air.y)*(1-exp(-2.1*dt))
 snowflakes.visible=air.y>.005
 ambient.intensity=1.86-.88*air.x+.18*air.y-.42*c.x
 light.intensity=2.3-1.09*air.x-.72*air.y-.78*c.x
 light.color.copy(colorNoon).lerp(colorMoon,air.x).lerp(sunriseGlow,dawn)
 scene.fog.color.copy(colorDayFog).lerp(colorNightFog,air.x).lerp(colorSnowFog,air.y).lerp(sunriseMist,dawn).lerp(sunsetInk,c.z*.47).lerp(rainInk,c.x*.84)
 scene.fog.far=245-115*air.y-85*c.x-42*c.y
}
