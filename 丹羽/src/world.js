const $=id=>document.getElementById(id),T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(61,1,.05,2800),r=makeRenderer()
function makeRenderer(){
 try{return new T.WebGLRenderer({antialias:true})}
 catch(error){
  document.querySelector('nav').hidden=true
  $('hint').hidden=true
  $('start').textContent='重新载入'
  $('start').onclick=()=>location.reload()
  $('msg').textContent='无法启动 WebGL，请在支持硬件加速的 Edge 或 Chrome 中打开'
  throw error
 }
}
document.body.append(r.domElement)
const {sin,cos,max,min,PI,exp}=Math,V=(...a)=>new T.Vector3(...a)
let resizeCount=0,adaptiveScale=1,quality='auto',sampleFrames=0,sampleTime=0,fastWindows=0
const qualityKey='danyu.performance.1'
const qualityBtns=[...document.querySelectorAll('[data-quality]')]
function setQuality(mode,initial=false){
 quality=['auto','detail','smooth'].includes(mode)?mode:'auto'
 if(!initial)try{localStorage.setItem(qualityKey,quality)}catch{}
 adaptiveScale=1;sampleFrames=sampleTime=fastWindows=0
 for(const b of qualityBtns)b.setAttribute('aria-pressed',b.dataset.quality===quality)
}
for(const b of qualityBtns)b.onclick=()=>setQuality(b.dataset.quality)
try{setQuality(localStorage.getItem(qualityKey),true)}catch{setQuality('auto',true)}
function baseRatio(){
 return min(devicePixelRatio||1,1.6,Math.sqrt(2260000/max(1,innerWidth*innerHeight)))
}
function resize(){
 resizeCount++
 cam.aspect=innerWidth/max(1,innerHeight)
 cam.updateProjectionMatrix()
 r.setPixelRatio(baseRatio())
 r.setSize(innerWidth,innerHeight)
}
onresize=resize;resize()
// Lower the internal pixel count only after sustained slow frames. Keep
// the projection, steering gains and the CSS size of the canvas unchanged.
function tuneResolution(dt,moving){
 if(quality==='auto'&&moving&&dt>0){
  sampleTime+=dt;sampleFrames++
  if(sampleTime>=1.65){
   const mean=sampleTime/sampleFrames
   if(mean>.032)adaptiveScale=max(68,Math.round(adaptiveScale*100)-16)/100
   fastWindows=mean<.019?fastWindows+1:0
   if(fastWindows>=2){adaptiveScale=min(100,Math.round(adaptiveScale*100)+8)/100;fastWindows=0}
   sampleTime=sampleFrames=0
  }
 }
 const ratio=baseRatio()*(!moving||quality==='detail'?1:quality==='smooth'?.71:adaptiveScale)
 if(Math.abs(r.getPixelRatio()-ratio)>.0001){r.setPixelRatio(ratio);resizeCount++}
}
const uniforms={
 haven:{value:new T.Vector4(1e5,1e5,1,0)},tide:{value:new T.Vector4(1e5,1e5,0,0)},sidewind:{value:new T.Vector4(0,1,0,0)},windRead:{value:0},
 trench:{value:new T.Vector4(1e5,0,0,0)},swellShift:{value:new T.Vector4(0,0,0,0)},seaOffset:{value:new T.Vector4(0,0,0,0)},
 wash:{value:Array.from({length:9},()=>new T.Vector4(0,0,-1,0))},
 lee:{value:[new T.Vector4(0,0,1,0),new T.Vector4(0,0,1,0)]},
 swims:{value:Array.from({length:3},()=>new T.Vector4(0,0,0,0))},fin:{value:new T.Vector2()},
 glass:{value:V()},climate:{value:V()},dawn:{value:0},air:{value:new T.Vector2(0,0)},
 // Vector4 defaults to w=1. A boat must actually arrive before it casts a wake.
 guest:{value:new T.Vector4(0,0,0,0)},guestDrift:{value:new T.Vector4(0,1,1,1)},
 glide:{value:new T.Vector4(0,1,0,0)},ripple:{value:new T.Vector4(0,0,0,0)},
 t:{value:0},bird:{value:V()},sun:{value:V(.32,.136,-1).normalize()}}
const common=`
uniform vec4 swims[3],trench;
varying vec3 seabed;
uniform vec2 fin;
uniform float windRead;
uniform vec4 haven,sidewind,tide,guest,guestDrift,glide,ripple,swellShift,seaOffset, wash[9], lee[2];
uniform vec2 air;
#define night air.x
#define flurry air.y
uniform float t,dawn;
uniform vec3 sun,bird,climate,glass;
varying vec3 wp;
float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float waterNoise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(mod(i,512.)),hash(mod(i+vec2(1,0),512.)),f.x),mix(hash(mod(i+vec2(0,1),512.)),hash(mod(i+1.,512.)),f.x),f.y);
}
float fb(vec2 p){return .54*noise(p)+.27*noise(2.11*p)+.13*noise(4.41*p)+.06*noise(9.12*p);}
vec3 horizon(vec3 d){
 float facing=pow(max(0.,dot(d,sun)),6.);
 vec3 gray=mix(vec3(.456,.536,.603),vec3(.816,.852,.851),facing);
 gray=mix(gray,vec3(.719,.766,.798)+.08*facing,flurry*.78);
 vec3 early=mix(vec3(.461,.505,.602),vec3(.94,.685,.505),facing);
 gray=mix(gray,early,dawn);
 gray=mix(gray,vec3(.89,.44,.261),climate.z*(.21+.48*facing));
 gray=mix(gray,vec3(.282,.371,.461),.54*climate.x+.39*climate.y);
 return mix(gray,mix(vec3(.125,.209,.297),vec3(.344,.438,.527),facing),night);
}
float wave(vec2 p){
 float calm=glass.z*(1.-smoothstep(29.,48.,distance(p,glass.xy)));
 for(int k=0;k<2;k++)if(lee[k].w>.001){
  float influence=1.-smoothstep(lee[k].z*.36,lee[k].z,distance(p,lee[k].xy));
  calm=max(calm,lee[k].w*influence);
 }
 float shore=1.-smoothstep(64.,96.,distance(p,tide.xy));
 calm=max(calm,shore*.988);
 if(haven.w>.001)calm=max(calm,haven.w*(1.-smoothstep(haven.z*.46,haven.z,distance(p,haven.xy))));
 return shore*tide.z+(1.-.994*calm)*(climate.y*.24*sin(.126*p.x+.28*p.y+t*.63+swellShift.x)+.58*sin(.126*p.x+.28*p.y+t*1.03+swellShift.x)+.31*sin(.45*p.x-.186*p.y+t*1.49+swellShift.y)+.17*sin(.18*p.x+.67*p.y-t*1.85+swellShift.z)+.09*sin(-.87*p.x+.57*p.y+t*2.1+swellShift.w));
}
vec3 skyTop(){
 vec3 deep=mix(vec3(.072,.136,.214),vec3(.116,.147,.255),dawn);
 return mix(mix(deep,vec3(.314,.373,.44),flurry),vec3(.011,.022,.075),night);
}
float paperNoise(vec2 p){
 return .038*(hash(p)-.5)+.037*(noise(p*vec2(.21,.67))-.5)+.023*(noise(p*.034)-.5);
}
`
// Draw opaque models, sea, near-to-far clouds and finally the sky.
// Depth testing can skip sky shading behind the sea during a steep dive.
function surface(order,geo,vert,frag){
 let m=new T.Mesh(geo,new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:common+'void main(){'+vert+';gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',fragmentShader:common+`
 void main(){
 vec3 d=normalize(wp-cameraPosition);
 float g=max(0.,dot(sun,d));
 vec3 col;
 `+frag+`
 col=mix(col,col*vec3(.58,.696,.751)+vec3(.016,.023,.045),climate.x*.64+climate.y*.23);
 col+=paperNoise(gl_FragCoord.xy)*(1.-.46*night);
 gl_FragColor=vec4(col,1.);}`}))
 m.renderOrder=order;m.frustumCulled=false;scene.add(m)
 return m
}
surface(8,new T.SphereGeometry(2400,48,32),'wp=cameraPosition+position',`
 float h=max(0.,d.y);
 col=mix(horizon(d),skyTop(),1.-exp(-4.02*h));
 vec2 dome=d.xz/(.1+h);
 float mist=fb(dome*vec2(1.52,4.65)+vec2(.009*t,.003*t));
 col+=(mist-.48)*.105*smoothstep(.02,.54,h);
 if(night>.001&&d.y>.006){
  vec2 stars=vec2(.9*d.x+.435*d.z,-.435*d.x+.9*d.z)/(d.y+1.)*132.;
  vec2 tile=floor(stars);
  float level=hash(tile+8.71);
  vec2 sparkle=fract(stars)-.21-.58*vec2(hash(tile+3.71),hash(tile+131.72));
  float radius=length(sparkle);
  float fade=smoothstep(.025,.29,d.y);
  float shimmer=.88+.12*sin(1.6*t+91.*level);
  float bright=smoothstep(.84,.98,level);
  float light=bright*exp(-radius*radius*(330.-198.*bright));
  light+=.45*smoothstep(.989,.9998,level)*exp(-89.*radius*radius);
  float trail=dot(d,normalize(vec3(.51,-.67,.48)));
  float milky=exp(-32.*trail*trail)*(.28+.93*fb(stars*.112));
  col+=(1.-climate.x)*night*fade*(vec3(.13,.169,.214)*milky+vec3(.87,.956,1.)*light*shimmer);
 }
 float halo=pow(g,31.)*.174+pow(g,118.)*.14;
 col+=mix(vec3(.97,.997,1.),vec3(1.,.619,.33),dawn)*halo*smoothstep(.0,.11,h)*(1.-.32*night-.49*flurry);
 float beam=d.x+.57*d.y-.38+.006*sin(t*.21);
 float ray=smoothstep(-.23,-.20,beam)-smoothstep(.075,.147,beam);
 col+=.048*(ray+.41*(smoothstep(.16,.17,beam)-smoothstep(.182,.21,beam)))*pow(g,4.)*smoothstep(.0,.064,h)*(1.-night);
 vec2 q=vec2(dot(d,normalize(cross(sun,vec3(0,1,0)))),dot(d,normalize(cross(cross(sun,vec3(0,1,0)),sun))));
 float a=atan(q.y,q.x);
 float disk=length(q)*cos(mod(a+.19635,.3927)-.19635);
 if(g>.95){
  vec3 orb=mix(vec3(.966,.967,.923),vec3(.83,.901,.969),night);
  orb=mix(orb,vec3(1.,.897,.664),dawn);
  orb-=night*.107*fb(q*62.);
  col=mix(col,orb,(1.-smoothstep(.052,.0535,disk))*(1.-.72*flurry)*(1.-.92*climate.x));
 }
`)
// Each strip has a broken lower edge, a folded spine and a shaded top.
function cloud(layer,base,width,segments){
 let xyz=[],idx=[],seed=layer*1567+343
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 for(let i=0;i<segments;i++){
  let a=(i+.6*rnd())*2*PI/segments
  let y=base+width*(.19*sin(a*7+layer)+.21*cos(a*4+layer*3)+.3*rnd())
  let thick=width*(.29+.37*rnd()+.64*cos(a*5+layer)+.22*sin(a*11-layer))
  thick=max(.0005,thick)
  for(let [rad,off,da] of [[1,0,0],[.92,thick*.41,.021],[1,thick,0]]){
   xyz.push(rad*sin(a+da),rad*(y+off),-rad*cos(a+da))
  }
  let j=i*3,k=(j+3)%(segments*3)
  idx.push(j,k,j+1,j+1,k,k+1,j+1,k+1,k+2,j+1,k+2,j+2)
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setIndex(idx)
 surface(8-layer,geo,`
 float a=t*.00${layer};
 wp=cameraPosition+${1700-layer*170}.0*vec3(position.x*cos(a)-position.z*sin(a),position.y,position.z*cos(a)+position.x*sin(a))`,`
 vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
 float l=dot(n,normalize(vec3(.4,.85,.35)));
 vec3 base=mix(horizon(d),skyTop()*.86,1.-exp(-4.85*d.y));
 col=base+((.058+.033*g)*l+.105*pow(g,24.)-.014)*(1.-.47*night);
 col+=.13*pow(g,85.)+vec3(.064,.057,.042)*pow(g,8.)*smoothstep(.23,.87,l);
 col+=dawn*pow(g,7.)*(vec3(.172,.042,-.039)*(.42+.52*l)-vec3(.063,.042,.011));
 col=mix(col,horizon(d),.46*exp(-7.*d.y));
 `)
}
cloud(1,.029,.027,122);cloud(2,.072,.045,88);cloud(3,.225,.121,68);cloud(4,.35,.235,56);cloud(5,.61,.407,46);cloud(6,1.01,.55,44)
// Snap by whole cells so the folded wave faces stay anchored as the camera moves.
const waterTile=(i,j)=>new T.PlaneGeometry(61,73,61,73).translate((i-1.5)*61,(j-1.5)*73,0)
const firstTile=surface(1,waterTile(0,0),`
 vec2 scale=vec2(2.30,1.79);
 vec2 cell=position.xy+floor(cameraPosition.xz/scale);
 vec2 id=mod(cell,512.);
 vec2 p=(cell+.69*(vec2(hash(id),hash(id+73.))-.5))*scale;
 // Bend the depth contour in the vertex pass. Cell IDs and reduced
 // azimuths both survive a floating-origin correction.
 vec2 azimuth=p.y*vec2(.00206,.00463)+trench.yz;
 float floorX=p.x-trench.x-dot(vec2(151.,48.),sin(azimuth));
 float run=p.y-trench.w;
 seabed=vec3(floorX,cos(.009053754*run),sin(azimuth.y*5.+azimuth.x*2.));
 wp=vec3(p.x,wave(p),p.y)`,`
 vec2 p=wp.xz;
 float dist=length(wp-cameraPosition);
 vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));if(n.y<0.)n=-n;
 float shoalDistance=distance(p,tide.xy);
 float shoal=1.-smoothstep(64.,96.,shoalDistance);
 float waveY=wp.y-shoal*tide.z;
 float detail=1.-smoothstep(63.,217.,dist);
 float l=clamp(.395+(.176*waveY+.97*n.z+.59*n.x)*(.57+.43*detail),0.,1.);
 col=mix(vec3(.035,.088,.15),vec3(.326,.483,.557),l);
 col=mix(col,vec3(.026,.055,.095)+vec3(.13,.196,.248)*l,night);
 col=mix(col,vec3(.226,.294,.355)+vec3(.26,.31,.327)*l,flurry*.67);
 float shine=max(0.,dot(reflect(d,n),sun));
 float path=pow(max(0.,dot(normalize(d.xz+vec2(1.e-6)),normalize(sun.xz))),36.);
 float facing=1.-clamp(dot(-d,n),0.,1.);
 float rippleLight=waterNoise(vec2(p.x*1.31-p.y*.3,p.y*6.66+t*.86)+seaOffset.zw);
 col=mix(col,vec3(.445,.556,.654),(.23-.16*night)*pow(facing,3.));
 col+=mix(vec3(.5,.56,.55),vec3(.388,.546,.741),night)*(1.-.65*flurry)*(path*(.094+.16*rippleLight)+pow(shine,64.)*.41+smoothstep(.98,1.,shine)*(.42+.34*rippleLight));
 col=mix(col,mix(vec3(.058,.117,.205),vec3(.39,.435,.522),l)
  +vec3(.979,.491,.259)*(path*(.142+.224*rippleLight)+pow(shine,59.)*.68+smoothstep(.974,1.,shine)*.38),dawn);
 col+=vec3(.22,.115,.055)*climate.z*path*(.46+rippleLight);
 if(glass.z>.001){vec3 mirror=reflect(d,vec3(0.,1.,0.));vec3 tint=mix(horizon(mirror),skyTop(),1.-exp(-4.02*max(0.,mirror.y)));tint+=.66*pow(max(0.,dot(mirror,sun)),222.);col=mix(col,tint,.9*glass.z*(1.-smoothstep(28.,44.,distance(p,glass.xy))));}
 // A cold fault, a chalk shoulder and alternating shelves. The paper
 // breaks are part of the water and reveal no unexplored land or event.
 if(abs(seabed.x)<300.&&dist<257.){
  float grain=.75*(rippleLight-.5)+2.1*(l-.43);
  float bend=seabed.x+grain+2.55*seabed.z;
  float boundary=smoothstep(-10.,8.,bend);
  float drop=boundary*(1.-smoothstep(64.,272.,bend));
  float slope=smoothstep(-158.,-23.,bend)*(1.-boundary);
  float shelf=(1.-smoothstep(6.,46.,abs(bend+45.)))*smoothstep(-.33,.72,seabed.z);
  float fine=1.-smoothstep(.48,1.85,abs(bend+4.5+grain));
  float flow=smoothstep(.75,.946,seabed.y)*(1.-smoothstep(14.,37.,abs(bend-13.)));
  float mixDepth=(1.-.83*shoal)*(1.-.62*flurry)*(1.-.94*glass.z)*(1.-smoothstep(174.,252.,dist));
  vec3 water=col*(1.-drop*vec3(.47,.36,.205));
  water+=vec3(-.018,.096,.072)*slope*(1.-.43*night);
  water+=vec3(.115,.083,.027)*shelf*(.52+.66*l)*(1.-.51*night);
  water+=vec3(.028,.135,.162)*(fine*(.49+.65*l)*detail+flow*smoothstep(.5,.87,l));
  col=mix(col,water,mixDepth);
 }
 float edge=smoothstep(.72,.79,waveY+.091*rippleLight);
 float breaks=smoothstep(.53,.8,waveY+(.45*rippleLight)-.29);
 col+=vec3(.203,.238,.237)*(.48+.52*detail)*(1.-.57*night)*(.53*edge+.47*breaks);
 col+=vec3(.281,.29,.286)*smoothstep(.936,.985,waveY+.046*rippleLight);
 if(shoal>0.){
  vec2 b=p-tide.xy;
  float seam=abs(b.y-.32*b.x+4.7*sin(b.x*.083));
  float sand=(1.-smoothstep(6.,19.,seam+pow(abs(b.x)*.033,2.)*6.))*(1.-step(1.5,tide.w));
  float lightBand=smoothstep(.49,.88,rippleLight+.075*sin(.4*b.y+.17*b.x));
  vec3 tint=mix(vec3(.115,.267,.335),vec3(.33,.55,.59),l);
  tint+=vec3(.16,.132,.076)*sand+vec3(.062,.076,.079)*lightBand;
  col=mix(col,tint*(1.-.6*night),shoal*.67);
 }
 if(haven.w>.001){
  float shelter=haven.w*(1.-smoothstep(haven.z*.47,haven.z,distance(p,haven.xy)));
  col=mix(col,vec3(.114,.267,.301)*(1.-.55*night)+.036*l,shelter*.62);
 }
 // Light slides along the creases, pointing downwind even with sound muted.
 if(windRead>.01 && dist<131.){
  float along=dot(p,sidewind.xy)+sidewind.w+4.6*t;
  float across=dot(p,vec2(sidewind.y,-sidewind.x))+sidewind.z;
  float a=fract(along/47.);
  float b=fract(across/31.);
  float u=fract(a*3.+floor(b*5.)*.37);
  float v=abs(fract(b*5.+.07*sin(a*12.56637))-.5);
  float reach=smoothstep(.05,.69,u)*(1.-smoothstep(.71,.84,u));
  float band=(1.-smoothstep(.004,.016+.018*reach,v))*reach;
  band+=.39*(1.-smoothstep(.002,.014,abs(v-.056)))*reach*reach;
  col+=vec3(.74,.89,.91)*windRead*band*(1.-smoothstep(65.,131.,dist))*smoothstep(5.,16.,dist);
 }
 // Wing-shaped shadow and twin paper-thin wakes, driven by actual speed.
 vec2 delta=p-bird.xz;
 vec2 local=vec2(dot(delta,vec2(glide.y,-glide.x)),dot(delta,glide.xy));
 float aft=local.y;
 float side=abs(local.x);
 float sY=aft-.105*side*side;
 float silhouette=exp(-sY*sY*2.5-side*side*.205)+.6*exp(-dot(local,local)*1.35);
 col*=1.-.32*silhouette*exp(-.21*bird.y);
 if(glass.z>.001){
  // An inverted tail of red appears on the mirror just before the crossing.
  float zone=1.-smoothstep(27.,46.,distance(p,glass.xy));
  float lengthwise=local.y+6.4;
  float thread=abs(side-.76-.22*sin(lengthwise*1.62+t*1.4)-.055*lengthwise);
  float glint=(1.-smoothstep(.026,.14,thread))*(1.-smoothstep(1.,5.,abs(lengthwise)));
  col=mix(col,vec3(.98,.28,.17),zone*glint*glass.z*.86);
 }
 if(glide.z>0. && dot(delta,delta)<1444.){
  float nearest=1.e6;vec4 best=wash[0];
  for(int i=0;i<8;i++){
   vec4 a=wash[i],b=wash[i+1];
   if(b.z<0.||t-b.z>1.15)break;
   vec2 ab=b.xy-a.xy;
   float along=clamp(dot(ab,p-a.xy)/max(dot(ab,ab),.0001),0.,1.);
   vec4 stepPos=mix(a,b,along);
   float d2=dot(p-stepPos.xy,p-stepPos.xy);
   if(d2<nearest){nearest=d2;best=stepPos;}
  }
  float age=max(0.,t-best.z);
  float track=abs(sqrt(nearest)-.28-age*4.3+.10*wp.y);
  float mark=1.-smoothstep(.015,.13+age*.38,track);
  mark+=.23*(1.-smoothstep(.01,.093+age*.31,abs(track-.49-.09*wp.y)));
  float wind=mark*best.w*smoothstep(0.,.075,age)*(1.-smoothstep(.07,.91,age));
  col+=vec3(.22,.257,.275)*wind*(.48+rippleLight);
 }
 // Foamy bow wash around the paper boat and the surfacing whale.
 if(swims[0].z>.001&&dist<195.){
  for(int i=0;i<3;i++){
   vec4 a=swims[i];vec2 rel=p-a.xy;
   if(a.w>.005 && dot(rel,rel)<939.){
    vec2 localFin=vec2(dot(rel,fin),dot(rel,vec2(-fin.y,fin.x)))/max(.18,a.z);
    float v=localFin.x;
    float sideFin=abs(localFin.y);
    float rad=length(vec2((v+3.)/13.8,sideFin/3.69));
    float arch=abs(rad-.93+.057*wp.y+.024*sin(v*.93+t*1.91));
    float tr=1.-smoothstep(.2,1.3,rad);
    float washFin=1.-smoothstep(.033,.142,arch);
    float bow=1.-smoothstep(.062,.7,abs(sideFin-3.46-.24*v-.16*sin(.9*v-3.5*t)));
    float stern=bow*smoothstep(-.6,4.7,v)*(1.-smoothstep(9.,26.,v));
    col=mix(col,vec3(.059,.178,.231)*(1.-.74*night),.58*a.w*tr);
    col+=vec3(.65,.774,.751)*a.w*(.59+.41*rippleLight)*(.63*washFin+.48*stern)*(1.-.69*night);
   }
  }
 }
 if(guest.w>.001){
  vec2 toward=p-guest.xy;
  if(dot(toward,toward)<1350.){
   vec2 q=vec2(dot(toward,guestDrift.xy),dot(toward,vec2(-guestDrift.y,guestDrift.x)));
   vec2 crossWave=q/max(guestDrift.zw,vec2(.2));
   float len=length(crossWave);
   float flank=smoothstep(-1.2,-.35,crossWave.x);
   float ring=abs(len-.89+wp.y*.062+.031*sin(q.y*2.4+t*1.85));
   float above=1.-smoothstep(.04,.19,ring);
   float rim=1.-smoothstep(.018,.098,abs(ring-.29+.034*sin(q.y*1.8-t)));
   float f=(1.-smoothstep(0.,.132,abs(abs(crossWave.y)-1.-.56*crossWave.x+.036*wp.y)));
   f*=smoothstep(.03,.38,crossWave.x)*(1.-smoothstep(.72,2.33,crossWave.x));
   col*=1.-guest.w*.32*(1.-smoothstep(.4,1.11,len));
   col+=vec3(.46,.572,.582)*(1.-.45*night)*guest.w*(above+.43*rim+.53*f*flank)*(.39+.65*rippleLight);
  }
 }
 if(ripple.w>0.){
  float q=length(p-ripple.xy);
  float foam=1.-smoothstep(.04,.23,abs(q-ripple.z+.15*wp.y));
  float inner=1.-smoothstep(.05,.17,abs(q-ripple.z*.67));
  col+=vec3(.545,.574,.55)*(foam+.59*inner)*ripple.w;
 }
 float fog=smoothstep(16.,254.,dist)*.574+.426*(1.-exp(-.009*dist));
 fog=mix(fog,1.-exp(-.026*dist),flurry*.96);
 col=mix(col,horizon(d),fog);
`)
// Keep the same 244 x 292 paper folds and one shared shader. The vertex
// shader anchors them to the snapped camera cell, so ordinary object-space
// frustum culling would cut away water on long flights. Bound the displaced
// blocks in world space every render, including photos and paused free look.
const seaTiles=[],waterBox=new T.Box3(),waterFrustum=new T.Frustum(),waterPV=new T.Matrix4()
for(let i=0;i<4;i++)for(let j=0;j<4;j++){
 const mesh=i||j?new T.Mesh(waterTile(i,j),firstTile.material):firstTile
 if(mesh!==firstTile){mesh.frustumCulled=false;mesh.renderOrder=1;scene.add(mesh)}
 seaTiles.push({mesh,x:(i-2)*61*2.30,z:(j-2)*73*1.79})
}
scene.onBeforeRender=(_renderer,_scene,camera)=>{
 waterFrustum.setFromProjectionMatrix(waterPV.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 // 0.345 cell jitter, plus up to one cell of float rounding on a snap.
 const x=Math.floor(camera.position.x/2.30)*2.30,z=Math.floor(camera.position.z/1.79)*1.79
 for(const tile of seaTiles){
  const u=tile.x+x,v=tile.z+z
  waterBox.min.set(u-4,-1.5,v-3)
  waterBox.max.set(u+61*2.30+4,1.5,v+73*1.79+3)
  tile.mesh.visible=waterFrustum.intersectsBox(waterBox)
 }
}
