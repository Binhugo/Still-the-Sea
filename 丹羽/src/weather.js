// The sky surrounds the camera. Flakes are placed in world space, so looking
// around never rotates snowfall, and flying faster creates real parallax.
const weatherNames=['寒昼','飞雪','月夜','初明','流转']
let skyMode=0
const sunriseGlow=new T.Color(0xffc992),sunriseMist=new T.Color(0xc4a7a2)
const weatherKey='danyu.sky.1'
const colorNoon=new T.Color(0xf4faff),colorMoon=new T.Color(0xa2cbff)
const colorDayFog=new T.Color(0x879eab),colorNightFog=new T.Color(0x2a455c),colorSnowFog=new T.Color(0xaabcc7)
const skyButtons=[...document.querySelectorAll('[data-sky]')]
function changeSky(id,initial=false){
 skyMode=weatherNames[id]&&!(+id===3&&$('dawn').disabled)?Number(id):0
 for(const b of skyButtons)b.setAttribute('aria-pressed',Number(b.dataset.sky)===skyMode)
 if(initial){
  uniforms.dawn.value=+(skyMode===3)
  uniforms.air.value.set(+(skyMode===2),+(skyMode===1))
 }else{
  try{localStorage.setItem(weatherKey,String(skyMode))}catch{}
  if(flying&&!paused)showLine(weatherNames[skyMode],1.8)
 }
}
for(const b of skyButtons)b.onclick=()=>changeSky(+b.dataset.sky)
try{changeSky(+localStorage.getItem(weatherKey),true)}catch{changeSky(0,true)}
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
