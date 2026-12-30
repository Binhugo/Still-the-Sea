// The camera begins behind the girl's temple, slides along her sight line, then
// stays under the surface as the bird leaves the sea. XY is centred on the light.
function rimPoint(x,y,r,a,t,stretch){
 const d=r*(1+.054*cos(3*a+.28*t)+.025*sin(7*a+.64*t)+.034*cos(15*a-t)+.018*sin(27*a+t*.61))
 return [x+d*cos(a),y+d*stretch*sin(a)]
}
function throughWater(t,x,y,r,stretch,k){
 const breath=t-36.4
 box(grad(0,0,0,900,'#103957','#041b35','#020f25'))
 box(halo(x,y,r*1.74,'#9ce1e0','#42819f','#0d395a','#061d32'))
 // Long, translucent facets fan out from the sun.
 for(let i=0;i<47;i++){
  const a=i*2.399+.045*cos(.29*t+i),da=.013+dice(i*73.173)*.083
  const h=1200*dice(41+i)+480
  op(.045+.09*dice(i+84))
  poly(grad(x,y,x+h*cos(a),y+h*sin(a),'#d2fff8','#9ee5ef00'),x,y,x+h*cos(a-da),y+h*sin(a-da),x+h*cos(a+da),y+h*sin(a+da))
  end()
 }
 const fg=halo(x,y,r*.95,'#ebf6ed','#b9e8e5','#69bbca','#176184')
 const ring=(d,a)=>rimPoint(x,y,d,a,t,stretch)
 function loop(d,fill){
  c.beginPath()
  for(let i=0;i<=136;i++){let q=ring(d,TAU*i/136);if(i)c.lineTo(...q);else c.moveTo(...q)}
  c.closePath();c.fillStyle=fill;c.fill()
 }
 loop(r*1.14,'#67b8ca2d')
 loop(r*1.076,'#c7f8ee65')
 loop(r*1.05,'#5597ad6c')
 loop(r,fg)
 c.save();c.clip()
 const sunX=x+86-37*k,sunY=y-132+60*k
 box(halo(sunX,sunY,1.36*r,'#fffde4','#f4ffefcf','#cff7ec4c','#6da9bf00'))
 ellipse('#fffdeaac',sunX,sunY,112-17*k,94-19*k)
 // The same folded cloud shelves as above the water, slowed and refracted.
 for(let i=0;i<24;i++){
  const a=dice(i+1)*1.9-.95,b=dice(i+351)*1.94-.97
  const cx=x+a*r-2.6*breath,cy=y+b*r*stretch+21*sin(.27*t+i)
  const w=(.18+.53*dice(i+17))*r,h=(.012+.056*dice(i+32))*r
  op(.16+.3*dice(i+912))
  poly('#fcffef',cx-w,cy,cx-w*.32,cy-h*.55,cx-.15*w,cy-h,cx+w*.23,cy-h*.83,cx+w*.74,cy,cx,cy+h*.17)
  poly('#72afc7',cx-.15*w,cy-h,cx+w*.23,cy-h*.83,cx+w*.74,cy,cx+.11*w,cy)
  poly('#d4ebe8',cx-w,cy,cx+.08*w,cy,cx+.4*w,cy+h*.14,cx-w*.4,cy+h*.25)
  end()
 }
 c.restore()
 // Veins of reflected light drift in strips. Each travels horizontally
 // at its own phase, repeated on the folded plane immediately below it.
 for(let i=0;i<147;i++){
  const a=i*1.313,s=dice(714+i*.78),w=14+216*dice(i*20.37)
  const cy=y+r*stretch*((s-.5)*2.24+.021*sin(t*1.61+a))
  const cx=x+r*(2.74*fract(dice(31+i*63.11)+t*(.012+.009*dice(i+51)))-1.37)
  const h=(3+24*dice(i+8))*(.81+.31*cos(t*1.89+a)),m=.013*sin(t*1.51+i)
  const k=min(1,abs(s-.5)*1.73+abs(cx-x)*.00044)
  tr(cx,cy,m)
  op((.18+.49*k)*(.71+.24*sin(t*2.14+i)))
  poly(i%3===0?'#5dabc0':i%2?'#a3dbe0':'#edfff6',-w,0,-w*.23,-h*.47,w*.11,-h*.78,w,0,w*.2,h*.36,-w*.21,h*.2)
  poly(i%2?'#e6fff4':'#12618173',-w,0,-w*.23,-h*.47,w*.11,-h*.78,-w*.05,-h*.24)
  end();end()
 }
 // Separate broken arcs with a shared wavering boundary, like doubled edges in water.
 for(let i=0;i<392;i++){
  const seed=295+i*.519
  const a=i*2.391+.05*sin(i+t*.437)+breath*(dice(seed)*.032-.016)
  const q=.66+1.05*pow(dice(seed+41),1.7),d=r*q
  const h=(.006+pow(dice(seed+74),3)*.11)*r
  const l=.026+dice(seed+3)*.296
  const near=1-abs(q-1)
  const A=ring(d,a-l),B=ring(d+h,a-.3*l),C=ring(d+1.3*h,a),D=ring(d-h*.2,a+l*.64),E=ring(d-h*.35,a)
  op((.08+.41*dice(seed*2))*(q<.85?.44:1)*(.28+near*.69)*(.81+.19*sin(1.5*t+i)))
  poly(['#3a7c9e','#fbfff5','#96e0df','#e2fff8','#267398','#c6f5ef'][i%6],...A,...B,...C,...D,...E)
  if(i%4===2)poly('#f5fff8',...A,...E,...C)
  end()
 }
 box(halo(x,y,1.81*r,'#27567900',[.53,'#19466600'],[.79,'#0015386e'],'#01091cd9'))
 motes(t,143,.66,1.2)
}
// Two folded lobes and the last red crumb leave the pin in distinct beats.
// Use the pin transform at release, so a free fleck never drags with her head.
function profileFrame(t){
 const v=sat((t-33.54)/5.86),q=.57*v+.43*smooth(v)
 const hx=344-115*q,hy=728+65*q,a=-.84-.18*q,scale=4.26+.66*q
 function pin(x,y){
  const X=-25+.77*(x*cos(-.32)-y*sin(-.32)),Y=-40+.77*(x*sin(-.32)+y*cos(-.32))
  return [hx+scale*(X*cos(a)-Y*sin(a)),hy+scale*(X*sin(a)+Y*cos(a))]
 }
 return {q,hx,hy,a,scale,pin}
}
const bowFlecks=[
 // departure, landing, attachment on pin, curl, size
 [33.87,37.52,17,0,175,.72],[34.28,37.94,12,8,112,.93],
 [34.64,38.29,-21,-6,160,.73],[35.02,38.64,-14,-2,102,.84],
 [35.39,38.97,-2,2,130,1.02]
].map(([start,due,x,y,arch,size])=>({start,due,origin:profileFrame(start).pin(x,y),arch,size}))
function lastRed(t,tail){
 bowFlecks.forEach(({start,due,origin,arch,size},i)=>{
  const p=(t-start)/(due-start)
  if(p<=0||p>=1)return
  // Ease away from the pin and keep climbing into the moving tail.
  // Taper the upward current gently so the red flecks never fall back down.
  const h=sin(PI*p),r=.62*p+.38*smooth(p)
  const x=L(origin[0],tail[0],r)+h*(20*sin(p*5.1+i)-41)
  const y=L(origin[1],tail[1],r)-h*(1-p)*(arch+18*cos(i+4*p))
  const s=size*(.56+.52*h)
  op(S(0,.084,p)*(1-S(.91,1,p)))
  tr(x,y,-.97+.78*p+.32*sin(i+5*p),s,s*(.78+.28*sin(i+7*p)))
  poly('#d62223',-19,1,-4,-7,18,-2,5,5,-7,6)
  poly('#ff4e29',-19,1,-4,-7,18,-2,2,.5)
  poly('#ffaf60',-19,1,-4,-7,2,.5)
  end();end()
 })
}
// A cut in to her profile. Its diagonal is repeated in the following eyeline cut.
function lastProfile(t){
 const {q,hx,hy,a,scale}=profileFrame(t)
 const waterTime=33.54+(t-33.54)*2.86/5.86
 throughWater(waterTime,1123-120*q,4+110*q,584+41*q,.51+.12*q,.35)
 tr(hx,hy,a,scale)
 const hair='#0a172d'
 path(hair,'M-17 66 Q-73 69 -89 30 L-155 -16 Q-120 -14 -92 4 Q-146 -92 -186 -147 Q-138 -122 -120 -104 Q-69 -62 -20 -68 Q18 -74 43 -49 Q59 -34 50 -17 L-2 30 -7 96Z')
 tr(-33,-22,.11*cos(waterTime*1.29))
 path('#152841','M20 -38 Q-33 -56 -67 -122 Q-69 -71 -56 -53 C-73 -54 -96 -100 -137 -161 Q-132 -80 -75 -15 L-13 24Z')
 path('#213852','M-136 -158 Q-128 -111 -43 -47 L-110 -90Z')
 pen('#46607a',.6,'M-156 -126 Q-91 -46 -39 -33')
 end()
 poly('#658598',-1,18,17,10,23,34,35,76,-3,83,-29,39)
 path('#aecbd0','M-4 -51 L37 -38 Q46 -30 47 -12 L54 -3 49 0 47 11 43 25 Q34 35 25 36 L4 36 -17 23Z')
 poly('#83a8b5',-1,0,18,-28,6,13,24,36,0,37,-9,26)
 poly('#d8e5dd',36,-34,47,-12,54,-3,49,0,45,11,33,33,39,12)
 line('#526276',.78,42,10,47,10)
 path('#182d47','M-73 66 L18 56 Q49 51 56 81 L77 169 -74 189Z')
 poly('#3c586f',10,62,46,60,54,78,55,119,37,88)
 poly('#a1b9be',-38,61,-12,48,24,51,56,73,31,71,16,97)
 poly('#7695a3',-38,61,31,71,16,97)
 line('#284059',2,-22,64,13,86,41,68)
 poly('#20334b',41,68,69,65,58,74,68,82,51,78)
 path('#203653','M-66 16 C-81 -71 22 -102 54 -20 L35 -28 37 -15 15 -24 Q12 15 -8 46 L-26 57 -36 24 -53 61Z')
 poly('#3e5670',-67,-17,-31,-58,4,-66,26,-55,50,-30,9,-44,-17,-33)
 poly('#162843',-46,-24,9,-44,-8,-9,3,-2,-18,39,-52,4)
 path(hair,'M-73 -4 Q-49 1 -1 -37 Q-9 15 -38 31 Q-24 38 -23 71 L-64 48Z')
 pen('#accfd5',.91,'M-39 -54 Q15 -90 51 -27')
 pen('#b7dfde',.49,'M-48 -55 Q-18 -80 14 -68')
 tr(-25,-40,-.32,.77)
 const left=S(34.65,35.81,t),right=S(33.99,35.17,t)
 const low=ink('#f63220','#4c667d',left),high=ink('#f1321c','#4c667d',right)
 poly(low,0,0,-27,-17,-19,5,0,7)
 poly(high,0,0,0,7,20,20,21,-4)
 poly(ink('#ff7134','#758ea1',left),-27,-17,-19,5,0,4)
 poly(ink('#b81526','#314961',right),0,4,20,20,21,-4)
 poly('#efdbbd',-4,2,0,-2,5,3,0,7)
 end();end()
 const x=978+132*q,y=311-110*q
 const received=bowFlecks.reduce((k,f)=>k+S(f.due-.22,f.due+.21,t),0)/bowFlecks.length
 const tail=fledgling(t,x,y,.79-.11*q,.89,.33,-.25,.025,.56+.286*received,0,false,1340)
 lastRed(t,tail)
 pearly(waterTime,56)
}
// The bottom edge of her field of view holds two loose strands, then only bubbles.
function driftHair(t){
 const u=S(36.4,40.65,t)
 tr(-40-162*u,918+238*u,.04*sin(2*t)-.17*u,1.2)
 path('#07192d','M-35 -495 Q76 -176 267 -157 Q381 -132 463 -7 L431 81 -40 55Z')
 path('#10243d','M-50 -522 Q93 -140 354 -101 Q418 -96 515 -14 Q392 -89 319 -79 Q72 -69 -50 -522')
 pen('#1d3750',6,'M-7 -496 Q69 -181 253 -156 Q474 -134 529 -8')
 end()
}
function lid(t){
 const close=pulse(36.01,36.4,36.84,t)
 if(close<.0001)return
 const h=1-close
 op(min(1,close*4))

 for(let i of [1,-1]){
  tr(800,442,0,1,i)
  for(let j=0;j<9;j++){
   const v=603*h-9*j
   path('#0210214a','M-820 -1000H820 V'+(-v+224*h)+' Q0 '+(-v-225*h)+' -820 '+(-v+224*h)+'Z')
  }
  end()
 }
 end()
}
function eye(t){
 const q=S(36.4,46,t),f=S(37.69,40.15,t)
 const x=800,y=319+108*q+11*sin(.86*t),r=791-158*q
 const stretch=.465+.129*q
 throughWater(t,x,y,r,stretch,q)
 const kinematic=diveBeats.map((at,j)=>S(at-.23,at+.58,t))
 const asc=kinematic.reduce((a,b)=>a+b,0)/4
 const push=diveBeats.reduce((v,at)=>v+pulse(at-.23,at+.27,at+.85,t),0)
 // Fixed optical axis. Changes of size and height are the only camera-relative motion.
 const bx=800
 const by=445+32*S(36.4,39.62,t)-231*asc+15*q-12*push
 const dist=.227*S(36.52,40.3,t)+.086*kinematic[0]+.15*kinematic[1]+.205*kinematic[2]+.23*kinematic[3]
 const scale=1.36/(1+dist*2.03+asc*asc*3.36)
 fledgling(t,bx,by,scale,0,.205,0,f,.846+.154*S(37.4,39.09,t),S(39.55,45.47,t)*.81+.086,true,1000/scale+215)
 // Short, displaced strings of air are shed by the last third of each wing.
 for(let j=0;j<diveBeats.length;j++){
  const a=t-diveBeats[j]
  if(a<-.08||a>1.36)continue
  for(const s of [-1,1])for(let i=0;i<13;i++){
   const r=S(-.08,1.36,a),b=(.795-.144*j)
   const X=800+s*(284+dice(i+31*j)*115+r*111)*b
   const Y=474-j*62+55*dice(i+13)-165*r+34*r*sin(i)
   bubble(X,Y,b*(1.6+5.7*dice(i+84)),.82*pulse(-.08,.26,1.36,a))
  }
 }
 driftHair(t)
 // Rising exhalation. It passes from the near field to the surface,
 // crossing in front of the glint on the crests.
 for(let i=0;i<46;i++){
  const p=(t-36.56-dice(i*11.6)*4.7)/(2.38+1.7*dice(i))
  if(p<0||p>1)continue
  const q=smooth(p),g=pow(dice(i*19+6.8),3)
  const bx=847+(i%3?1:-1)*(214+188*dice(78+i))+54*sin(i+q*3.8)
  const by=1000-(631+285*dice(38+i))*p
  const r=3+(1-q)*(9+39*g)
  op(.79*(1-S(.71,1,p)))
  ellipse('#26446445',bx,by,r*1.02,r*.99)
  bubble(bx,by,r,1)
  pen('#f3fffbdf',max(.98,r*.055),'M'+(bx-r*.95)+' '+by+'q'+(.14*r)+' '+(-.91*r)+' '+r+' '+(-.92*r))
  end()
 }
 // Tiny arcs drift from the viewer into the opening overhead.
 for(let i=0;i<67;i++){
  const u=fract(dice(31+i)+(t-36.4)*(.067+.071*dice(41+i)))
  const a=i*2.399+.085*sin(t+i)
  let R=1082-766*u+130*sin(i*6.78)
  const s=1.9+39*pow(dice(i*47.21),4)*(1-u)
  bubble(x+R*cos(a),y+R*.82*sin(a),s,(.43+.5*dice(i+8))*sin(PI*u))
 }
 box(halo(805,423,949,'#05172900',[.52,'#05172900'],'#020c22e9'))
}
function submerged(t){
 if(t<33.54)fall(t)
 else if(t<39.4)lastProfile(t)
 else eye(t-3)
 // Keep the established first-person wingbeat cues intact after the longer close-up.
 lid(t-3)
}
