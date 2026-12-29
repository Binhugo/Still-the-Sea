from pathlib import Path
x=Path('../逐日/index.html').read_text(encoding='utf-8-sig')
def sub(a,b):
 global x
 assert a in x,a
 x=x.replace(a,b)
def section(a,b,s):
 global x
 i=x.index(a);j=x.index(b,i)
 x=x[:i]+s+x[j:]
for a,b in [('逐日','寒海'),('#fff9e6','#e2eaf1'),('#bc432d','#374b5b'),('#bf4733','#b6c8d3'),('#a43e2e','#354b5b'),('#fff9dc','#bfced7'),('#245874','#192933'),('V(.34,.113,-1)','V(.32,.136,-1)'),('衔一石，入东海','长夜将尽，海仍无涯'),('0xffe4c5','0x98aebb'),('0xffcb68','0x97acba'),('rock(scene,.26,gold)','rock(scene,.26,0x8298a5)'),('color:ivory','color:0xc6d7de'),('RingGeometry(.90,1,60)','RingGeometry(.93,1,10)')]:sub(a,b)
section('vec3 horizon','function surface',r'''vec3 horizon(vec3 d){
 return mix(vec3(.43,.52,.59),vec3(.78,.822,.84),pow(max(0.,dot(d,sun)),6.));
}
float wave(vec2 p){
 return .58*sin(.126*p.x+.28*p.y+t*1.03)+.31*sin(.45*p.x-.186*p.y+t*1.49)+.17*sin(.18*p.x+.67*p.y-t*1.85)+.09*sin(-.87*p.x+.57*p.y+t*2.1);
}
float paperNoise(vec2 p){
 return .052*(hash(p)-.5)+.05*(noise(p*vec2(.21,.67))-.5)+.023*(noise(p*.034)-.5);
}
`
''')
sub('col+=(hash(gl_FragCoord.xy)-.5)*.032;', 'col+=paperNoise(gl_FragCoord.xy);')
section('surface(new T.SphereGeometry','function group',r'''surface(new T.SphereGeometry(2400,48,32),'wp=cameraPosition+position',`
 float h=max(0.,d.y);
 col=mix(horizon(d),vec3(.085,.135,.202),1.-exp(-4.25*h));
 col+=vec3(.18,.19,.19)*pow(g,38.)+.127*pow(g,210.);
 vec2 q=vec2(dot(d,normalize(cross(sun,vec3(0,1,0)))),dot(d,normalize(cross(cross(sun,vec3(0,1,0)),sun))));
 float a=atan(q.y,q.x);
 float disk=length(q)*cos(mod(a+.19635,.3927)-.19635);
 if(g>.95) col=mix(col,vec3(.916,.934,.922),1.-smoothstep(.049,.051,disk));
`)
// Each strip has a broken lower edge, a folded spine and a shaded top.
function cloud(layer,base,width,segments){
 let xyz=[],idx=[],seed=layer*1567+343
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 for(let i=0;i<segments;i++){
  let a=(i+.6*rnd())*2*PI/segments
  let y=base+width*(.19*sin(a*7+layer)+.3*cos(a*4+layer*3)+.32*rnd())
  let thick=width*(.15+.46*rnd()+.42*cos(a*5+layer))
  thick=max(.0005,thick)
  for(let [rad,off,da] of [[1,0,0],[.91,thick*.35,.023],[1,thick,0]]){
   xyz.push(rad*sin(a+da),rad*(y+off),-rad*cos(a+da))
  }
  let j=i*3,k=(j+3)%(segments*3)
  idx.push(j,k,j+1,j+1,k,k+1,j+1,k+1,k+2,j+1,k+2,j+2)
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setIndex(idx)
 surface(geo,`
 float a=t*.00${layer};
 wp=cameraPosition+${1700-layer*170}.0*vec3(position.x*cos(a)-position.z*sin(a),position.y,position.z*cos(a)+position.x*sin(a))`,`
 vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
 float l=dot(n,normalize(vec3(.4,.85,.35)));
 vec3 base=mix(horizon(d),vec3(.068,.115,.177),1.-exp(-5.*d.y));
 col=base+(.046+.045*g)*l+.11*pow(g,24.)-.023;
 col=mix(col,horizon(d),.46*exp(-7.*d.y));
 `)
}
cloud(1,.047,.032,93);cloud(2,.113,.054,69);cloud(3,.233,.154,53);cloud(4,.394,.29,41);cloud(5,.75,.51,38)
// Snap by whole cells so the folded wave faces stay anchored as the camera moves.
let grid=new T.PlaneGeometry(320,288,320,288)
surface(grid,`
 vec2 scale=vec2(2.65,1.84);
 vec2 cell=position.xy+floor(cameraPosition.xz/scale);
 vec2 p=(cell+.59*(vec2(hash(cell),hash(cell+73.))-.5))*scale;
 wp=vec3(p.x,wave(p),p.y)`,`
 vec2 p=wp.xz;
 float dist=length(wp-cameraPosition);
 vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));if(n.y<0.)n=-n;
 float l=clamp(.385+.2*wp.y+.83*n.z+.49*n.x,0.,1.);
 col=mix(vec3(.041,.094,.15),vec3(.30,.423,.50),l);
 float shine=max(0.,dot(reflect(d,n),sun));
 float path=pow(max(0.,dot(normalize(d.xz),normalize(sun.xz))),27.);
 col+=vec3(.38,.41,.42)*(path*.18+pow(shine,64.)*.47+smoothstep(.993,.998,shine)*.44);
 float edge=smoothstep(.77,.81,wp.y);
 col+=vec3(.17,.21,.22)*edge;
 vec2 delta=p-bird.xz;
 col*=1.-.41*exp(-dot(delta,delta)*.35)*exp(-.13*bird.y);
 col=mix(col,horizon(d),smoothstep(0.,255.,dist)*.61+.39*(1.-exp(-.013*dist)));
`)
''')
section('const ivory','function paper','''const ivory=0xff6755,shade=0xa50821,scarlet=0xfa1926,rust=0x830b21,gold=0xff9483
''')
section('scene.add(new T.HemisphereLight','function rock',r'''scene.add(new T.HemisphereLight(0xf5f6ff,0xb7aabc,1.86))
let light=new T.DirectionalLight(0xf4faff,2.3);light.position.set(5,8,-4);scene.add(light)
const head=group(body,0,.19,-.42)
for(let s of [-1,1]){
 let p=(x,y,z)=>[x*s,y,z]
 let a=p(0,.31,-.39),b=p(.243,.005,-.32),c=p(0,-.21,-.12),d=p(0,.02,.87),keel=p(.16,.14,.29),hip=p(.12,-.091,.42)
 paper(body,[[scarlet,a,b,keel],[0xe21726,a,keel,d],[rust,b,c,hip],[shade,hip,b,keel],[0xb10a20,hip,keel,d],[rust,c,hip,d],[ivory,a,p(.045,.28,-.32),d]])
 let neck=p(.191,-.146,.18),crown=p(0,.42,-.31),cheek=p(.174,.219,-.386),chin=p(0,.092,-.53),nape=p(0,.105,.19),bill=p(0,.143,-.935)
 paper(head,[[scarlet,nape,crown,cheek],[shade,nape,cheek,neck],[0xd71927,neck,cheek,chin],[rust,neck,chin,p(0,-.27,.25)],[ivory,crown,cheek,bill],[0x4c1726,cheek,chin,bill],[scarlet,crown,p(.116,.31,-.24),p(.205,.617,.31)],[rust,p(.116,.31,-.24),p(.205,.617,.31),nape],[0xff493e,crown,nape,p(0,.68,.23)]])
 let wing=group(body,.137*s,.09,-.11),tip=group(wing,1.05*s,.15,-.38),feathers=[]
 wings.push({s,wing,tip,feathers})
 let A=p(0,0,-.28),B=p(0,0,.62),C=p(1.05,.15,-.38),D=p(1.05,.15,.63),E=p(.41,.17,.13),F=p(1.05,.15,.23)
 paper(wing,[[0xff4437,A,C,E],[scarlet,A,E,B],[0xc8081d,E,C,F],[scarlet,E,F,D],[rust,B,E,D],[0xb5071d,B,p(.71,.02,.84),D],[ivory,A,C,p(.47,.102,-.245)]])
 let O=p(0,0,0),K=p(0,0,.61),L=p(0,0,1.01),N=p(.71,.165,.39)
 paper(tip,[[scarlet,O,N,K],[shade,K,N,L],[0xd11724,L,N,p(.42,-.01,1.18)]])
 // Pleated primaries pivot behind the wrist with staggered flex.
 for(let i=0;i<6;i++){
  let f=group(tip,0,0,0);feathers.push(f)
  let u=i/6,v=(i+1)/6
  let root=q=>p(.70*(1-q),.16*(1-q),.39+.62*q)
  let point=p(2.01-i*.215,.35-.069*i,.85+i*.121-.023*i*i*.52)
  let fold=p(.87-i*.086,.214-.039*i,.499+.103*i)
  paper(f,[[i%2?0xe21321:0xfc2429,root(u),fold,point],[i%2?0x8f091d:0xb60720,root(v),fold,point],[shade,root(u),root(v),fold]])
  if(!i)paper(f,[[0xff5341,O,N,point],[ivory,O,p(.38,.077,.177),point]])
 }
 let tail=group(body,0,0,.49);tails.push({tail,s})
 for(let i=0;i<3;i++){
  let end=p(.59-i*.25,-.135+.03*i,1.95-i*.36),fold=p(.245-i*.084,.012+.023*i,.71)
  paper(tail,[[i===0?scarlet:0xc90621,p(.14,-.06,.01),fold,end],[i===0?0x99081c:rust,p(0,.05,0),fold,end],[shade,p(.14,-.06,.01),p(0,.05,0),fold]])
 }
}
''')
sub('0,.25,-1.15','0,.285,-1.24')
sub('let last=','let effort=.18,sweep=0,nod=0\nlet last=')
sub('pebble.visible=false;low=0','pebble.visible=false;low=0;nod=1')
section(' let force=', ' cam.position.copy',r''' let boost=keys.ShiftLeft||keys.ShiftRight
 let urge=boost||tilt>.11?1:.055+.87*Math.pow(max(0,cos(t*1.09-2.45)),2)
 effort+=(urge-effort)*(1-exp(-5*dt))
 sweep+=(max(0,-tilt*1.85)-sweep)*(1-exp(-4*dt))
 beat+=dt*(6.12+effort*2.95)
 let phase=beat-.21*cos(beat),stroke=sin(phase),recovery=max(0,cos(phase))
 rig.rotation.y=yaw
 body.rotation.set(tilt*.86+.045*effort*cos(phase),-.085*bank,-bank*.89+.025*sin(t*1.7),'ZXY')
 body.position.y=.068*sin(t*2.25)-.123*effort*sin(phase-.47)
 nod*=exp(-4.3*dt)
 head.rotation.set(-.43*tilt-.43*nod+.045*effort*sin(phase),-.19*bank,.48*bank)
 for(let {s,wing,tip,feathers} of wings){
  wing.rotation.z=s*(.18+.69*effort*stroke+.064*sin(t*2.1)-s*bank*.11)
  tip.rotation.z=s*(-.145+.49*effort*sin(phase-1.18)-.18*recovery*effort)
  tip.rotation.y=-s*(.49*sweep+.19*effort*recovery)
  tip.rotation.x=.15*effort*cos(phase-.5)
  for(let [i,f] of feathers.entries()){
   f.rotation.z=s*(.062*effort*sin(phase-1.56-i*.12)+.009*sin(t*4+i*.4))
   f.rotation.y=-s*i*.014*(1-sweep+.48*effort*stroke)
  }
 }
 for(let {s,tail} of tails){
  tail.rotation.x=.088*sin(t*3+s*.33)+.19*tilt+.073*effort*sin(phase-1.75)
  tail.rotation.y=bank*.31+s*(.135*sweep-.049*sin(t*1.35)-.13*Math.abs(bank))
 }
 let back=first?-.91:max(9.6,6.9/cam.aspect),up=first?.5:back*.336
''')
sub('grain-.5)*.055','grain-.5)*.092')
sub('if(flying)fly(dt)','if(flying)fly(dt);uniforms.bird.value.copy(pos)')
Path('index.html').write_text(x,encoding='utf8')
sub('let u=i/6,v=(i+1)/6','let u=i/6,v=(i+1)/6')
section('  let point=p(', '  if(!i)paper', '''  let point=p(2.09-i*.233,.42-.072*i,.71+i*.178-.013*i*i)
  let edge=q=>p(1.51-q*1.17,.279-.355*q,.57+.858*q)
  let fold=p(1.52-i*.196,.31-.059*i,.643+.142*i)
  let outer=edge(u),inner=edge(v)
  paper(tip,[[i%2?0xd6081c:scarlet,root(u),outer,fold],[i%2?0xb00920:0xe01b27,root(u),fold,root(v)],[shade,root(v),fold,inner]])
  paper(f,[[i%2?0xfd2332:0xff3930,outer,fold,point],[i%2?0x8f091d:0xb60720,inner,fold,point]])
''')
sub('O,N,point','O,N,outer,point')
sub('s*i*.014','s*i*.006')
sub('let end=p(.59-i*.25,-.135+.03*i,1.95-i*.36),fold=p(.245-i*.084,.012+.023*i,.71)','let end=p(.55-i*.237,-.118+.024*i,1.94-i*.39),fold=p(.324-i*.115,.012+.023*i,.84)')
sub('p(0,.05,0),fold,end','p(.115-i*.07,-.045,.72),fold,end')
sub('[shade,p(.14,-.06,.01),p(0,.05,0),fold]', '[shade,p(.14,-.06,.01),p(0,.05,0),fold],[0xb51022,p(0,.05,0),p(.115-i*.07,-.045,.72),fold]')
sub('let effort=', 'let orbit=0;let effort=')
sub(' cam.position.copy(pos).add(V(sin(yaw)*back,up,cos(yaw)*back))',''' orbit+=((keys.KeyC&&!first?1:0)-orbit)*(1-exp(-4*dt))
 let angle=yaw+(first?0:orbit*1.24)
 if(!first){back*=1-.42*orbit;up=back*.336}
 cam.position.copy(pos).add(V(sin(angle)*back,up,cos(angle)*back))''')
sub('tilt*.38,yaw,-bank','tilt*.38*(first?1:1-orbit),angle,-bank')
sub('空格 投石　H','空格 投石　C 侧看　H')
sub('*.052','*.052') if False else None
sub('.052*(hash(p)-.5)+.05*','.038*(hash(p)-.5)+.037*')
sub('east','east') if False else None
sub('t+=dt;uniforms.t.value=t;uniforms.bird.value.copy(pos)','t+=dt;uniforms.t.value=t')
sub('let urge=boost','let urge=boost')
Path('index.html').write_text(x,encoding='utf8')
sub('  if(!i)paper(f,[[0xff5341,O,N,outer,point],[ivory,O,p(.38,.077,.177),point]])','''  if(!i)paper(tip,[[0xff5341,O,N,outer],[ivory,O,p(.38,.077,.177),outer]])
  f.position.fromArray(outer)
  f.children[0].geometry.translate(-outer[0],-outer[1],-outer[2])''')
sub('let head=', 'let head=') if False else None
sub('0xff9483','0xff9483')
Path('index.html').write_text(x,encoding='utf8')
