// 22–33.54 | Profile. In this drawing the torso runs horizontally left to right.
// Hips carry the descent. The hair, the flared coat and the shoes lag separately.
function passenger(t,loss){
 const u=t-22, relax=S(.54,8,u), gust=sin(1.28*u), lag=sin(.98*u-1.4)
 const tint=(start,finish,lo=0,hi=1)=>ink(start,finish,S(lo,hi,loss))
 const silk=tint('#ef3226','#365a72',.18,.78),sun=tint('#ff6040','#55859a',.11,.69)
 const scarlet=tint('#db1e26','#254963',.3,.76),wine=tint('#9d152a','#16314f',.36,.84)
 const hem=tint('#ffa075','#769aaa',0,.48),low=tint('#5e1430','#112440',.23,.77)
 const pin='#fb3927'
 const flesh=tint('#f6dfcb','#9bbcc4'),light=tint('#fff0d8','#c3d7d6'),half=tint('#d9b8ad','#698b9d')
 const white=tint('#ffefd7','#92adba'),shadow=tint('#aebdc4','#4f7089')
 const hair='#0b1931',steel='#283d57',streak='#445f76'
 // Soft single contour along the resting fingertips. The near thumb is on the inside.
 function sleeve(far){
  tr(far?91:88,far?13:39,(far?.56:-.189)+(far?.08:.49)*relax+.083*lag)
  const red=far?wine:scarlet,red2=far?scarlet:silk
  path(red,'M-20 -6 Q-16 -33 -17 -81 L19 -84 Q14 -44 22 -9 Q22 19 4 19 Q-18 18 -20 -6')
  poly(red2,-20,-6,-17,-81,17,-81,9,-29,19,-1,4,12)
  poly(far?silk:sun,-17,-81,-12,-69,-8,-18,-19,-2)
  poly(wine,0,-49,14,-37,20,-7,10,-16)
  tr(0,-76,far?-.06-.12*relax:-.19-.1*relax+.077*gust)
  path(red,'M-17 3 L-16 -57 L17 -58 L18 6 7 15Z')
  poly(red2,-16,5,-16,-57,16,-58,2,-21,8,2)
  poly(far?scarlet:sun,-14,-28,-16,-57,-8,-57)
  poly(far?shadow:white,-15,-50,16,-52,15,-69,-15,-68)
  line('#2c4054',1.8,-15,-60,15,-61)
  line('#2c4054',1,-15,-56,15,-57)
  // Relaxed hands seen edge-on, fingers floating at slightly different angles.
  tr(0,-65,(far?1:-1)*(.23+.096*lag),far?-1:1,1)
  const pad=far?half:flesh,lit=far?flesh:light,soft=far?shadow:half
  path(soft,'M-9 0 L-9 -8 C-11 -15 -11 -21 -8 -25 L-11 -35 -10 -41 Q-9 -43 -8 -40 L-7 -36 -3 -29 6 -25 10 -16 8 -7 8 0Z')
  path(pad,'M-8 0 Q-7 -7 -9 -14 L-9 -23 -12 -35 -12 -42 Q-10 -45 -9 -41 L-8 -36 -4 -28 -8 -42 -7 -47 Q-5 -50 -4 -46 L-3 -41 0 -32 0 -43 2 -49 Q5 -50 5 -47 L4 -41 6 -29 9 -41 Q11 -44 12 -41 L10 -31 10 -21 Q12 -20 15 -29 Q17 -31 18 -28 L16 -20 Q13 -15 9 -12 L7 -5 8 0Z')
  path(lit,'M-8 0 Q-8 -8 -9 -14 L-9 -23 -12 -35 -12 -42 -10 -43 -7 -33 -3 -25 0 -26 0 -19 -5 -10 -6 0Z')
  path(lit,'M-4 -29 L-8 -42 -7 -47 Q-5 -50 -4 -46 L-3 -41 0 -32 0 -25Z')
  path(soft,'M9 -20 Q5 -16 3 -16 L6 -8 7 -5 10 -14 13 -16Z')
  line(soft,.66,-3,-32,-2,-26)
  line(soft,.68,5,-31,5,-26)
  end();end();end()
 }
 // Knee, sock top and the edge of a shoe move together.
 function shoe(far){
  tr(216,46,far?-1.19+.38*relax+.07*lag:-.83+.4*relax+.05*gust)
  const shade=far?'#7997ac':shadow
  path(shade,'M9 -18 L119 -11 Q130 -10 131 1 Q129 15 116 15 L4 24Z')
  tr(118,1,far?.066+.54*relax+.095*gust:.12+.43*relax-.095*lag)
  path(shade,'M-8 -11 Q8 -16 34 -13 Q64 -8 100 -7 L105 8 Q69 7 43 12 Q25 17 -3 13Z')
  poly(far?'#89aabb':white,-9,-11,26,-14,72,-9,96,-7,97,1,52,1,8,8)
  poly(far?'#688397':'#97b4c4',53,1,96,1,96,8,46,11)
  line('#496580',2.5,14,-13,13,14)
  tr(93,.5,far?.05:-.1+.12*gust)
  path('#0c1b32','M-3 -8 L1 -15 17 -31 Q28 -39 35 -31 Q40 -24 32 -11 L16 10 Q8 16 -3 10Z')
  path(far?'#839daf':white,'M3 -9 L15 -24 13 -10 5 1 -1 3Z')
  line('#1e2c44',4.5,7,-18,18,-13)
  path('#334a62','M-1 9 L13 7 31 -12 37 -24 34 -11 17 11 5 14Z')
  path('#5f7b8c','M14 -27 Q25 -39 31 -33 L25 -32Z')
  end();end();end()
 }
 sleeve(true)
 shoe(true);shoe(false)
 // The inside of the pleated skirt folds around the legs, while the hem floats.
 const a=10*lag,b=8*gust,h=28*relax
 path(low,'M166 15 L250 -63 L306 -40 Q344 -8 324 48 Q313 89 245 105 L172 78Z')
 poly(wine,156,16,203,-82+a,263,-91+b,295,-68+h,307,-15,300,51,286,81,206,94,151,59)
 poly(sun,158,30,203,-82+a,263,-91+b,226,-43)
 poly(scarlet,169,41,226,-43,263,-91+b,293,-45+h,251,-6)
 poly(silk,154,30,278,-55+h,317,-54+h,293,1+h,315,21+h,293,47+h,315,53+h,293,74+h,261,72+h,244,99,190,83,147,60)
 poly(wine,171,43,278,-55+h,276,-11+h,225,11+h)
 poly(sun,171,45,278,-55+h,317,-54+h,272,-33+h)
 poly(scarlet,176,45,317,-54+h,273,-7+h,298,-5+h,252,23+h)
 poly(wine,160,45,293,1+h,315,21+h,247,37+h)
 poly(sun,164,48,315,21+h,264,42+h)
 poly(scarlet,157,42,293,47+h,265,53+h,315,53+h,236,64+h,220,60)
 poly(wine,151,58,235,62+h,261,72+h,244,99,199,88)
 poly(low,157,68,195,74,244,99,195,88)
 line(hem,1.6,201,-75+a,254,-83+b,273,-56+h)
 line(hem,1.6,274,-47+h,304,-46+h,284,2+h,305,22+h,285,50+h,302,58+h,288,69+h,257,69+h,238,94,212,88)
 // Neckline and sailor collar
 poly(half,15,30,29,-8,91,22,81,56)
 path(scarlet,'M68 8 Q90 -6 124 7 L167 18 159 74 Q98 75 68 47 L47 24Z')
 poly(sun,63,9,118,3,167,18,145,25,110,19,89,18)
 poly(silk,91,17,109,19,155,24,157,55,100,45)
 poly(wine,89,26,121,47,156,47,159,74,97,65,66,49)
 poly(low,155,17,170,18,159,77,143,72)
 poly(white,61,1,102,5,139,23,111,22,74,40,53,34)
 poly(shadow,54,23,109,22,74,40,53,34)
 line('#475970',2,56,29,72,34,109,18,122,19)
 poly('#20334a',113,19,134,-7,137,6,159,-2,139,17,116,23)
 poly(sun,108,18,115,13,123,20,117,26)
 // Bow and two silk streamers left in the wake of the fall.
 tr(161,19,.21*gust,.51,.52)
 path(wine,'M-1 0 Q-18 -27 -37 -29 L-56 -74 Q-27 -47 -18 -45 L7 -8Z')
 poly(sun,-56,-74,-18,-45,7,-8,-37,-32)
 path(silk,'M0 3 Q-16 -37 9 -65 Q25 -91 6 -119 L37 -99 33 -110 Q42 -78 22 -58 Q-3 -36 11 -1Z')
 poly(hem,7,-118,37,-99,35,-86,22,-91)
 poly(sun,10,-1,19,-26,34,-40,21,-8)
 poly(wine,-4,-22,12,-9,24,-45,-1,-29)
 end()
 // Long dark locks bend in the current around a single pale profile.
 tr(0,0,-1.14+.067*gust+.16*relax)
 tr(-27,11,.99-.18*lag-.36*relax)
 path(hair,'M14 -67 C-29 -104 -81 -79 -129 -134 Q-118 -77 -71 -58 C-115 -70 -122 -97 -157 -101 Q-122 -82 -124 -53 Q-108 -6 -41 8 L-68 19 Q-41 26 -36 45 L-29 81 Q-14 69 -15 48 L22 26Z')
 path(steel,'M-121 -113 Q-86 -79 -48 -82 L2 -47 Q-89 -52 -121 -113')
 path('#172c45','M-139 -91 Q-120 -68 -92 -54 L-43 -19 Q-107 -30 -139 -91')
 pen('#527b8a',1.1,'M-136 -137 Q-96 -88 -55 -91 L-10 -82')
 end()
 path(hair,'M-54 35 Q-91 3 -57 -48 C-43 -72 23 -79 49 -34 L8 40 -19 61 -47 73Z')
 path(flesh,'M-13 -48 L41 -31 46 -8 53 -1 48 3 46 14 42 24 Q38 35 23 34 L-10 31 -28 1Z')
 poly(light,19,-25,41,-31,46,-8,53,-1,48,3,45,17,37,29,33,19)
 poly(half,-10,4,18,-29,10,28,32,34,-7,42)
 line('#916460',1.3,42,11,47,11)
 path(steel,'M-57 31 Q-88 -40 -28 -62 Q19 -80 51 -31 L52 -18 32 -24 35 -14 18 -19 Q4 -4 -1 28 L-14 53 -22 33 -48 54Z')
 poly(streak,-60,-28,-28,-62,8,-64,38,-47,49,-35,16,-46,-17,-33)
 poly('#1c304d',-51,-13,12,-53,32,-24,19,-19,-9,18)
 poly(hair,-50,-32,-4,-43,-18,-15,-16,19,-44,36,-59,27)
 path(hair,'M7 -26 Q5 37 -37 56 Q-5 56 9 10 L8 -4Z')
 pen('#9abcc2',1.45,'M-55 -41 Q-7 -99 45 -39')
 tr(-17,-41,-.53)
 poly(pin,0,1,-28,-15,-19,5,0,6,19,17,21,-4)
 poly('#ff7444',-28,-15,-19,5,1,3)
 poly('#b91826',0,5,19,17,21,-4)
 poly('#f2debb',0,-3,5,2,0,7,-5,2)
 end();end()
 sleeve(false)
}



// Finely cut edges, pale layers of paper, then small detached specks of foam.
function fallWater(t,L){
 const u=t-22,fade=S(1,9.7,u)
 box(grad(0,0,0,920,'#164665','#082b48','#061930','#041126'))
 box(halo(883,-123,1170,'#defff5','#52b2c286','#1655774a','#0c314a00'))
 op(1-.6*fade)
 for(let i=0;i<27;i++){
  const x=-155+dice(i)*1960+16*sin(i+.39*u),d=(x-913)*.51+32*cos(i+.31*u)
  const H=730+773*dice(i+427),w=4+88*dice(i+51)
  op(.041+.2*dice(i*5.74))
  poly(grad(x,0,x+d,H,'#bef4ea','#bdfaf000'),x,0,x+w,0,x+2*w+d,H,x+d-50,H)
  end()
 }
 end()
 // Surface broken into planar shards; recedes as the camera sinks.
 const top=112-108*S(.27,10.7,u),height=45-34*fade
 box(grad(0,0,0,top+140,'#8ae0dd73','#96eeec00'),0,0,1600,top+148)
 for(let i=0;i<312;i++){
  const x=2010*fract(dice(23+i)+.009*t)-200,k=dice(i*29+2.4)
  let y=k*(top+height)+11*sin(x*.009+t*1.4)+7*cos(.018*x+i+t)
  const w=(20+144*dice(i+61))*(.52+.48*k),h=1+height*dice(i*18.17)*.56
  op((.08+.44*dice(i+239))*(1-.86*fade))
  poly(['#002f4a','#e2fff3','#7ee5e7','#206886','#befffa'][i%5],x-w,y,x+w*.12,y-h,x+w,y+7,x+.37*w,y+h*.35)
  end()
 }
 motes(t,119,.67,-1)
 // Rare broad, darker folded silhouettes at the edges of the water.
 for(let side of [-1,1]){
  tr(side<0?0:1600,0,0,-side,1)
  for(let i=0;i<8;i++){
   let x=50+i*17+11*sin(.79*u+i),y=i*126-110-165*fade
   poly(i%2?'#010b220e':'#2655710f',-40,y+210,-40,y-265,x+30,y-153,x+12,y-55,x+195,y-293)
  }
  end()
 }
 box(grad(0,0,0,900,'#08203b00','#05102200','#04091c6e'))
}
function wake(t,front){
 const u=t-22,k=S(0,1.77,u),stay=1-S(1.45,7.9,u)
 if(!stay)return
 const depth=528*k*stay+87
 op(.99*stay)
 for(let j=0;j<(front?3:8);j++){
  const seed=j+18*front
  let x=414+144*j+69*sin(seed*17.35)
  if(front)x=478+374*j
  const w=(front?71:95)+dice(37+seed)*96
  const y=depth*(.53+.47*dice(seed+34))
  const dir=(j%2?1:-1)
  if(!front){
   // Empty pockets in a column of white water.
   tr(x,52,.24*sin(j+2),w/100,y/440)
   op(.75)
   path(grad(0,-30,0,412,'#ddfffbc4','#8df2ee7c','#e6fff110'),'M-78 -45 C-230 48 52 162 -37 279 Q-68 362 12 441 Q180 338 76 197 C6 118 183 100 143 -55 Z')
   end();end()
  }
  // A chain of miniature polygons along two uneven bands of turbulence.
  for(let i=0;i<(front?168:410);i++){
   const n=i+299*seed,g=dice(n+.1)
   const a=fract(g-u*(.058+.058*dice(n+240)))
   let r=dice(n*1.61),b=(2*dice(n+10)-1),dx=w*(b*.69+sin(a*7+seed+t*.89)*.41)
   const sx=x+dx+32*sin(u*1.9+a*18+seed)*dir,sy=16+y*a+28*pow(a,2)*sin(u+n*3.13)
   const s=.9+r*r*r*(front?7:14)*(1.27-a*.77)
   const lum=sin(n*.237+t*2)*.16+.49
   const clr=front?'#ddfff7':i%3===0?'#afffff':i%3===1?'#92e5e7':'#edfff6'
   op(lum*(front?.7:1.27)*(1-.55*a))
   poly(clr,sx-s,sy,sx-.3*s,sy-.73*s,sx+s*.85,sy-s*.35,sx+s,sy+s*.3,sx,sy+s,sx-.8*s,sy+.65*s)
   end()
  }
 }
 end()
}
function pearly(t,n,speed=1){
 for(let i=0;i<n;i++){
  const z=dice(i*2.67)
  const p=fract(dice(i*13.9)-(t-22)*(.043+.093*z)*speed)
  const y=1250*p-162
  const x=100+1460*dice(i+380)+32*sin(i*16.1+t*1.01+p*3)
  const r=1.3+12*z*z*z*z
  bubble(x,y,r,.19+.39*z)
 }
}
// Both the camera pullback and the bird are still travelling at the cut.
// Keep the initial hand clearance, then retain a linear component in the rise.
function separation(t){
 const u=t-22,w=S(.05,1.86,u),slow=S(1.5,11.98,u)
 const f=1-Math.exp(-max(0,u)*1.84)
 const drift=S(.35,11.82,u)
 const y=-172+640*f+73*w+126*slow+16*sat(u/11.54)
 const x=504-68*w-107*drift+7*cos(.73*u)
 const z=2.12-.32*w-.91*slow
 const a=-.155+.19*S(1.1,5.3,u)+.05*slow+.024*cos(.95*u)
 const travel=max(0,u-1.86),run=travel-.73*(1-Math.exp(-travel/.73))
 const bx=696+173*S(1.96,5.97,u)+38.25*run
 const by=-61+241*S(.29,2.18,u)+30*S(2.5,4.25,u)-9.5*max(0,u-4.1)*S(4.1,5.5,u)+3*cos(u*.82)
 const bs=.691-.105*slow
 return {x,y,z,a,bx,by,bs,slow}
}

// Only the pleats and cuffs lose their colour in this wide shot.
const transfer=Array.from({length:24},(_,i)=>{
 const start=26.3+4.98*i/23+.046*sin(i*2.56)
 const due=start+1.52+.115*dice(1.4*i)+.375*(i/23)**2
 return {start,due}
})
function scarlet(t,rig,tail){
 const {x,y,a,z}=rig
 for(let i=0;i<transfer.length;i++){
  const {start,due}=transfer[i]
  if(t<=start||t>=due)continue
  const p=(t-start)/(due-start),h=sin(PI*p)
  const dx=i<14?161+103*dice(i):108+60*dice(i)
  const dy=i<14?-47+71*dice(i+4):-81-39*dice(i)
  const x0=x+z*(dx*cos(a)-dy*sin(a)),y0=y+z*(dx*sin(a)+dy*cos(a))
  const r=.28*smooth(p)+.72*p
  const v=L(x0,tail[0],r)+h*(33*sin(4*p+i)-3)
  const j=L(y0,tail[1],r)-h*(52+20*sin(5*p+2*i))
  const scale=.57+.61*dice(4.3*i)
  op(min(1,h*4))
  tr(v,j,i*1.626+p*3.32,scale*h*(.77+.28*cos(6*p+i)),scale*h)
  poly('#ee3028',-5,17,5,-3,-2,-17,-8,8)
  poly('#ff7954',-5,17,-2,-17,-8,8)
  end();end()
 }
}
function fall(t){
 const u=t-22,rig=separation(t)
 const {x,y,z,a,bx,by,bs,slow}=rig
 const loss=S(26.07,32.11,t)
 const received=transfer.reduce((r,p)=>r+S(p.due-.24,p.due,t),0)/transfer.length
 fallWater(t,slow)
 wake(t,0)
 op(1-.16*loss)
 tr(x,y,a,z)
 passenger(t,loss)
 end();end()
 if(u>.35){
  const tail=fledgling(t,bx,by,bs*.92,1.27-.17*slow,.195,-.225-.091*slow,.025,received*.56,0,false,1500)
  scarlet(t,rig,tail)
 }
 for(let i=0;i<26;i++){
  const p=fract(dice(i*51.6)+.194*u)
  bubble(x+z*29+41*sin(1.87*t+i)+75*p,y-z*54-444*p,1+6*pow(dice(i+49),3),.78*(1-p)*(1-S(6.9,11,u)))
 }
 wake(t,1);pearly(t,66)
 op(1-S(0,.53,u));box('#061321');end()
}
