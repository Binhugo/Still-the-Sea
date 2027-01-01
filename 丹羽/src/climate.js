// One tide equals twelve minutes of unpaused flight. Saved in seconds, not wall time.
let almanac=saved?.timeOfDay??96,jumpLight=0
const rainInk=new T.Color(0x536878),sunsetInk=new T.Color(0xb87d70)
function daylight(phase){
 const u=phase/720,e=sin(2*PI*u)
 const moon=1-ease01((e+.18)/.34)
 const rose=bell(Math.abs(e)-.018,.36)*(1-moon*.47)
 const rain=ease01((u-.14)/.068)*bell(u-.279,.074)
 const gale=ease01((u-.20)/.041)*bell(u-.263,.056)
 return {u,e,moon,rose,rain,gale}
}
// Always start in motion at the saved hour. Fixed skies last for this session.
changeSky(4,true)
function rainVeil(){
 const n=1750,geo=new T.BufferGeometry(),xyz=[],dv=[],rnd=seeded(2932)
 for(let i=0;i<n;i++){
  const x=rnd(),y=rnd(),z=rnd(),a=rnd()
  for(const w of [0,1]){xyz.push(x,y,z);dv.push(a,w)}
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('fall',new T.Float32BufferAttribute(dv,2))
 const veil=new T.LineSegments(geo,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
 vertexShader:`
 attribute vec2 fall;
 uniform vec4 seaOffset;
 uniform float t;uniform vec3 climate;
 varying float weight;
 void main(){
  vec3 flow=vec3(4.1,-22.-fall.x*10.,-3.);
  vec3 shift=flow*t-cameraPosition-vec3(seaOffset.x,0.,seaOffset.y);
  vec3 d=(fract(position+shift/39.)-.5)*39.;
  d+=flow*(.011+.017*fall.x)*fall.y;
  weight=climate.x*(.12+.35*fall.x)*(1.-smoothstep(9.,19.,length(d)))*smoothstep(.1,1.,d.y+cameraPosition.y);
  gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+d,1.);
 }`,
 fragmentShader:`varying float weight;void main(){gl_FragColor=vec4(.76,.86,.91,weight);}`}))
 scene.add(veil);veil.frustumCulled=false;veil.visible=false;veil.renderOrder=3
 return veil
}
const rainCurtain=rainVeil()
function speedTime(){
 if(!flying||paused||pending||!settled())return
 if(skyMode!==4)changeSky(4)
 jumpLight=120
 showLine('栖望　·　静候两个时辰',2.8)
}
function climateStep(dt){
 const cycle=skyMode===4
 if(cycle&&flying&&!paused&&!pending){
  let fast=settled()?min(jumpLight,dt*38):0
  if(fast&&coast.reef?.wild&&groundSurface(pos.x,pos.z)<tidalLevel(fast+12)+.19)fast=jumpLight=0
  if(fast)ocean.clock=seaTime(fast)
  jumpLight=settled()?max(0,jumpLight-fast):0
  almanac=(almanac+dt+fast)%720
 }
 const hour=daylight(almanac),c=uniforms.climate.value
 const k=1-exp(-dt*1.54)
 c.x+=((cycle?hour.rain:0)-c.x)*k
 c.y+=((cycle?hour.gale:0)-c.y)*k
 c.z+=((cycle&&hour.u>.3&&hour.u<.65?hour.rose:0)-c.z)*k
 rainCurtain.visible=c.x>.01
 const u=cycle?hour.u:0,s=uniforms.sun.value
 const theta=u*PI*2
 const x=cycle?.82*cos(theta):.32
 const y=cycle?.063+.68*Math.abs(hour.e):.136-.058*uniforms.dawn.value
 s.set(s.x+(x-s.x)*k,s.y+(y-s.y)*k,s.z+(-1-s.z)*k).normalize()
 light.position.set(5+(s.x-.30)*6,8+s.y*3,-4)
 return hour
}
// A ribbon following the actual coastline catches broken highlights from the waves.
const foamMaterial=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:common+`
 attribute float phase;
 varying float strength;
 void main(){
  wp=(modelMatrix*vec4(position,1.)).xyz;
  float lift=wave(wp.xz);
  wp.y=lift+.104;
  strength=phase*smoothstep(-.36,.55,lift+.19);
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }`,fragmentShader:common+`
 varying float strength;
 void main(){
  float d=length(cameraPosition-wp);
  float rough=waterNoise(wp.xz*1.6+vec2(.42*t,-.21*t));
  float w=(1.-smoothstep(52.,176.,d))*strength*rough;
  gl_FragColor=vec4(mix(vec3(.83,.94,.98),vec3(.43,.61,.74),night),w*.84);
 }`})
function laceShore(reef,mesh){
 const points=[],intensity=[],indices=[],n=96
 for(let j=0;j<n;j++){
  const a=2*PI*j/n,r=coastRadius(reef,a),i=j*3,next=(j+1)%n*3
  const scale=min(1.85,max(.42,r*.075))
  for(const f of [-.66,.3,1.68]){
   const d=r+(f+.14*sin(j*1.5))*scale
   points.push(d*sin(a),0,d*cos(a));intensity.push(f===.3?1:0)
  }
  for(let k=0;k<2;k++)indices.push(i+k,next+k,i+k+1,i+k+1,next+k,next+k+1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('phase',new T.Float32BufferAttribute(intensity,1));geo.setIndex(indices)
 const foam=new T.Mesh(geo,foamMaterial)
 foam.renderOrder=1;mesh.userData.foam=foam
 // Keep the coastline out of the editing mesh and give it its own culling bounds.
 return foam
}
