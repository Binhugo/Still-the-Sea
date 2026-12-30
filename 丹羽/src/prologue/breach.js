// 47.625 to end. Side-on breach, rear tracking, then a coordinated left turn.
function emergeBeat(t){
 return -.72+.58*S(47.57,48.31,t)+.668*S(48.31,49.09,t)-.425*S(49.09,50.72,t)
}
const sideAngle=1.772,exitHeading=-1.135
const rear=t=>S(49.6,53.06,t)
const steering=(()=>{
 const hz=240,step=1/hz,start=53.61,finish=66.5
 const speed=252,rows=[]
 let bank=0,velocity=0,tail=0,heading=0
 for(let n=0;n<=Math.ceil((finish-start)*hz);n++){
  const t=start+n*step
  // The bank is local to the body. The camera is already behind the tail.
  const target=-.655*S(start,54.74,t)*(1-S(56.18,57.59,t))
  const omega=abs(target)>abs(bank)?14:8.5
  const a=bank-target,b=velocity+omega*a,decay=Math.exp(-omega*step)
  bank=target+(a+b*step)*decay
  velocity=(velocity-b*omega*step)*decay
  tail+=(bank-tail)*(1-Math.exp(-8*step))
  const roll=.85*bank
  heading+=Math.tan(roll)*S(53.82,54.49,t)*step
  rows.push({roll,tail:.85*tail,heading})
 }
 // Integrate the curved ground track in world space. After the pull-back
 // the camera tracks the same negative heading, lagging by only 0.20 s.
 let X=0,Z=(start-48.7)*speed,last=0
 const delay=Math.round(.20*hz)
 rows.forEach((r,n)=>{
  r.heading*=exitHeading/heading
  if(n){
   const bearing=(r.heading+last)*.5
   X+=step*speed*sin(bearing)
   Z+=step*speed*cos(bearing)
  }
  last=r.heading
  r.X=X;r.Z=Z
  const lag=rows[max(0,n-delay)]
  r.camera=lag.heading
  r.horizon=-.069*lag.roll
 })
 return t=>{
  if(t<=start)return {X:0,Z:(t-48.7)*speed,heading:0,camera:-sideAngle*(1-rear(t)),horizon:0,roll:0,tail:0}
  const n=min((t-start)*hz,rows.length-1),j=floor(n),p=rows[j],q=rows[min(j+1,rows.length-1)]
  const r={}
  for(const k in p)r[k]=L(p[k],q[k],n-j)
  return r
 }
})()
function breachRig(t){
 const d=t-48.7
 const lift=42*pulse(49.14,49.58,50.44,t)
 const water=151+710*S(47.27,50.08,t)+258*S(49.5,50.94,t)+lift
 const track=steering(t)
 const yaw=track.heading-track.camera,arc=rear(t)
 // Let the lens fall behind the bird and rise past the near wing.
 // Stay centered for a beat, then leave space ahead of the left turn.
 const elevation=.336*S(49.62,51.97,t)+.198*pulse(49.7,50.72,52.21,t)+.055*pulse(50.85,51.9,53.08,t)-.144*S(62,64.05,t)
 const follow=S(50.02,53.02,t),out=S(58.46,65.9,t)
 const lean=pulse(53.74,55.77,58.25,t)
 const lateral=L(751+d*238-d*d*43,800,follow)-91*lean
 const align=S(62.04,64.08,t)
 const x=lateral+169*S(58.43,62.02,t)*(1-align)
 const sideY=400+13*cos(1.85*d)+lift
 const backY=L(478-25*out+10*sin(.69*(t-53.2))+17*lean,530,align)
 const y=L(water-573*d+15*pulse(48,48.37,48.79,t),L(sideY,backY,S(50.27,53.23,t)),S(49.25,49.9,t))
 const size=L(1.5+.18*S(47.8,48.59,t)-.735*S(49,53.06,t)+.045*S(56.7,58.78,t)-.192*out,.703,align)
 const climb=.736-.70*S(48.75,50.65,t)-.033*pulse(53.78,55,57.68,t)
 const H=142+lift+319*S(47.99,50.21,t)-114*S(50.24,54.38,t)+37*out
 const ox=x-480*d
 const focus=2350*1.68/size
 return {d,x,y,water,size,climb,H,ox,arc,yaw,elevation,focus,track}
}

// The foreground edge is sampled once per x for the meniscus, the foam cap
// and the coloured water that veils the submerged portion of the paper.
function waterline(t,R,X){
 const {ox,d,water}=R,xx=X-ox,spread=88+126*max(0,d),t0=t-47.625
 const swell=9*sin(xx*.008+1.6*d)+5*sin(xx*.019-d*3)+2*cos(xx*.046-5*t0)
 const bulge=31*pulse(48.06,48.43,48.88,t)*Math.exp(-(((xx-22)/99)**2))
 const impact=S(48.35,48.81,t)*(1-S(48.89,49.82,t))
 const arc=(abs(xx)-spread)/77
 const rebound=impact*(41+19*sin(.064*xx+t*4))*Math.exp(-arc*arc)
 return water+swell-bulge-rebound+impact*17*cos(xx*.008)*Math.exp(-((xx/139)**2))
}
function waterEdge(t,R){
 const top=[]
 for(let i=-2;i<=162;i++){let X=i*10;top.push(X,waterline(t,R,X))}
 c.beginPath();c.moveTo(-20,1210)
 for(let j=0;j<top.length;j+=2)c.lineTo(top[j],top[j+1])
 c.lineTo(1620,1210);c.closePath();c.clip()
}
function underWave(t,R){
 const {d,water:B,ox}=R
 if(B>1020)return
 c.save();waterEdge(t,R)
 box(grad(0,B-78,0,B+729,'#6dbec9',[.17,'#237a91'],[.56,'#124468'],'#06213c'))
 box(halo(ox,B-99,908,'#bbfffedd','#49b8ca54','#0d345300'))
 for(let i=0;i<33;i++){
  let x=2090*dice(i+37)+d*27-206
  const dx=120+(x-1117)*.41,w=12+84*dice(i*34),k=5+45*dice(i*3)
  op(.09+.21*dice(i*4.501))
  poly(grad(x,B,x+dx,B+692,'#d0fcf9af','#82dbea00'),x,B-50,x+w,B-53,x+dx+w*2,B+812,x+dx-k,B+817)
  end()
 }
 for(let i=0;i<206;i++){
  const u=fract(dice(i*3.839)-d*(.091+.07*dice(i+9)))
  const x=u*2320-345,y=B+11+375*pow(dice(i+93),3)
  const w=11+197*dice(i*3.717),h=2+14*dice(i*.91+2),f=sin(d*4+i)
  op(.14+.33*(1-(y-B)/420)*(.5+.5*f))
  poly(['#80d6dd','#b0edf0','#4aaabc','#164f70','#c9f7ef'][i%5],x-w,y,x,y-h,x+w*.8,y+4*f,x+13,y+10*f)
  end()
 }
 for(let i=0;i<128;i++){
  let k=dice(i*17+7),v=fract(dice(i+38)-d*(.19+.18*k))
  const X=1830*fract(dice(i*21.66)-d*.14)-100
  bubble(X+12*sin(i+d*2),B+v*922,.98+7.9*k**4,.21+.58*dice(i+71))
 }
 // Disturbance from the last underwater wingbeat. Narrower near the head.
 for(let i=0;i<107;i++){
  let z=fract(dice(i*61.811)-d*.19)
  let w=(48+138*z)*(2*dice(i*27)-1)
  let X=R.x-375*z+w,Y=R.y+z*481+19*sin(d+i)-.42*w
  bubble(X,Y,1.3+7*dice(i*25.13)**3,.11+.69*sin(PI*z))
 }
 c.restore()
}
function filmOfWater(t,R){
 if(R.water>1020)return
 const {d,ox,water:B}=R
 c.save();waterEdge(t,R)
 box(grad(0,B-100,0,B+630,'#8cd8df56','#12507487','#052e529f'))
 for(let i=0;i<23;i++){
  let x=ox+(dice(i+15)-.5)*2230,y=waterline(t,R,x)
  let w=26+231*dice(i+63)
  poly(i%2?'#bbfff23c':'#11527838',x-w,y+4,x,y-49,x+w,y+37,x+15,y+52)
 }
 for(let i=0;i<101;i++){
  let p=fract(.3536*i+.66*d),r=2.5+13*dice(i*55+9)
  const x=ox+121*sin(i*63)+p*119*cos(i+6*d)+d*76
  const y=B+4+p*(307+dice(i)*68)
  bubble(x,y,r*(1-.7*p),pulse(48.12,48.72,49.88,t)*(1-p)*.72)
 }
 c.restore()
 for(let i=-3;i<163;i++){
  const a=i*10,b=a+10,y0=waterline(t,R,a),y1=waterline(t,R,b)
  const thickness=X=>9+3*cos(X*.018+d*3)+3*sin(X*.047-d*4)
  poly('#9fd9dfad',a,y0,b+.3,y1,b,y1+thickness(b),a,y0+thickness(a))
  poly('#effcf3',a-.1,y0-2,b+.4,y1-2,b,y1+2,a,y0+2)
 }
 for(let i=0;i<72;i++){
  const x=2050*fract(dice(i*4.83)-d*.22)-175,w=6+95*dice(i*12.3),Y=waterline(t,R,x)+28*dice(199+i)
  poly('#e6fff59c',x-w,Y, x,Y-3, x+w*.56,Y+1,x+5,Y+3.1)
 }
}
// A sheet of water rises in a set of curved ribbons before breaking up into drops.
// Each fan has an onset, width and kinetic energy. The tail leaves the surface last.
const fans=[[48.35,16,12,.55],[48.565,-72,24,1.08],[48.68,59,23,.93],[48.86,-126,15,.79],[49.18,11,12,.52]]
function spraySheet(t,R,near){
 const {d,ox,water:B}=R
 for(const [at,xc,n,energy] of fans){
  const age=t-at
  if(age<0||age>1.18)continue
  for(let i=0;i<n;i++){
   const seed=xc*19+i*3.783,front=i%3===1
   if(front!==near)continue
   let a=age-.128*dice(seed+38)
   if(a<=0)continue
   const sign=i%2?-1:1
   const x0=ox+xc+sign*(12+71*dice(seed-1))
   const impulse=energy*(.45+.65*dice(seed+34))*(near?.74:1)*(sign===1?.83:1)
   const Xv=sign*(188+566*dice(seed+12))*energy-36
   const Yv=802*impulse+61
   const g=864
   const k=a*g/Yv
   if(k>=1)continue
   const p=(u,s=0)=>{
    const v=u*a
    const width=(1-u)**1.36*(24+44*dice(seed+3))*(1-k)
    return [x0+Xv*v*(.38+.62*u)+s*width, B+8-Yv*v+g*v*v+16*sin(PI*u)*(1-u)]
   }
   const tip=p(1),a0=p(0,-1),a1=p(0,1),b0=p(.35,-.83),b1=p(.35,1.06)
   const c0=p(.68,-1),c1=p(.69,1),m=p(.51)
   op(S(.0,.077,a)*(1-S(.49,.87,k))*(near?.91:.83))
   poly(near?'#69b3c9d9':'#92cbd7cf',...a0,...b0,...c0,...tip,...c1,...b1,...a1)
   poly('#c3edee',...a0,...b0,...m,...a1)
   poly('#effff8',...b0,...c0,...tip,...c1,...m)
   poly('#e8fffcaa',...c1,...b1,...a1,...m)
   if(near)poly('#3386a47a',...a0,...b0,...m)
   end()
  }
 }
}
// A detached droplet follows a parabolic arc. Its long edge follows velocity.
function drop(x,y,vx,vy,r,cold){
 const v=sqrt(vx*vx+vy*vy)
 tr(x,y,Math.atan2(vy,vx),r*(.85+min(1.75,v*.0024)),r)
 poly(cold?'#72b0c9cd':'#c2ecf1e0',-1.84,.08,-.21,-.76,.7,-.62,1,0,.5,.71,-.48,.59)
 poly('#fbfff9',-1.84,.08,-.21,-.76,.7,-.62,.38,-.18,-.18,.05)
 poly('#ecffec',.17,.61,.63,.25,.94,.04,.55,.68)
 end()
}
function spray(t,R,near){
 const {d,ox,water:B}=R
 for(const [at,xc,n,energy] of fans){
  const age=t-at
  if(age<0||age>1.73)continue
  for(let i=0;i<n*6;i++){
   if((i%4===0)!==near)continue
   const seed=xc*37+i*4.156
   let a=age-.27*dice(seed+93)
   if(a<=0)continue
   const speed=energy*(near?1.16:1)
   const vx=(.5-dice(seed+438))*1430*speed+21,vy=-(253+dice(46+seed)*803)*speed
   const g=624,rx=(dice(seed+29)-.5)*137
   const X=ox+xc+rx+a*vx,Y=B+a*(vy+g*a)+9
   if(Y>B+12||X<-30||X>1630||Y>927)continue
   const r=(1+dice(seed+33)**3*(near?9.2:5.96))*(1-S(.91,1.6,a)*.74)
   op(S(0,.052,a)*(.58+.4*dice(seed+68)))
   if(r<2.5)ellipse('#eafffe',X,Y,r)
   else drop(X,Y,vx,vy+2*g*a,r,i%3===0)
   end()
  }
 }
}

// Ripples flatten against the far plane. Their edges brighten in the sunlight.
function contact(t,R,near){
 const {d,ox,water:B}=R
 for(let i=0;i<6;i++){
  const a=t-48.37-i*.135
  if(a<0||a>1.54)continue
  const z=a/1.54,rad=31+560*(1-(1-z)**2)
  op(.67*sin(PI*z)**.67)
  for(let j=0;j<53;j++){
   const ang=(near?1:-1)*(j*PI/53)
   const w=9+5*sin(7*ang+4*d+i)
   const at=(p,r)=>[ox-18+r*cos(p),B+r*sin(p)*.17-5-7*cos(8*p+t*3+i)]
   poly(j%5?'#e2ffff':'#87becb',...at(ang,rad),...at(ang+.039,rad+w),...at(ang+.068,rad),...at(ang+.04,rad-w*.68))
  }
  end()
 }
 const gate=pulse(48.28,48.77,49.96,t)
 if(!gate)return
 for(let i=0;i<176;i++){
  const n=dice(i*.92+8),x=ox+(n-.5)*(228+868*S(48.44,49.72,t))
  const y=waterline(t,R,x)+(near?1:-1)*(17*dice(i*9.57)+5*sin(i+9*t))
  const r=1+13*pow(dice(i*5.43),2)
  op(gate*(.56+.41*sin(i+t*13)))
  poly(i%3?'#f0fff8':'#98d9e3',x-r*2,y,x,y-r,x+1.5*r,y-1,x-r*.3,y+r*.66)
  end()
 }
}
// Tangential droplets shed from the rising tail fan and the outer quills.
function shed(t,R){
 if(t<48.7)return
 for(let i=0;i<108;i++){
  const j=i*2.71,tail=i%3!==1
  const ti=tail?49.02+.66*dice(j+24):48.72+.65*dice(j-21)
  const a=t-ti
  if(a<0||a>1.17)continue
  const F=breachRig(ti)
  const az=F.climb,along=tail?260+80*dice(j+29):247+42*dice(j+19)
  const px=tail?-along*cos(az):-along*.86,py=tail?along*sin(az)+28:-56-204*emergeBeat(ti)
  const dx=-218-222*dice(i+90),dy=-100-163*dice(i+4)
  const X=F.x+F.size*px+a*dx,Y=F.y+F.size*py+a*dy+669*a*a
  if(Y>R.water||X<0||Y<0)continue
  op(pulse(0,.11,1.15,a)*.93)
  drop(X,Y,dx,dy+1338*a,1.45+5.56*dice(j+852.2)**3,i%4===0)
  end()
 }
}
function flight(t){
 const R=breachRig(t),{x,y,size,yaw,climb,focus,elevation,track}=R
 tr(800,450,track.horizon,1+1.86*abs(track.horizon))
 c.translate(-800,-450)
 panorama(t,R)
 // Clear the painted sea before drawing the bird. This lets the two skies
 // blend independently, without ghosting either set of wingtips.
 if(t>62.83){
  op(S(62.83,64.09,t))
  c.globalCompositeOperation='destination-out'
  box('#000');end()
 }
 if(t<51){
  underWave(t,R)
  contact(t,R,false);spraySheet(t,R,false);spray(t,R,false)
 }
 fledgling(t,x,y,size,yaw,climb,0,1,1,0,emergeBeat,focus,elevation,track)
 if(t<51){
  filmOfWater(t,R)
  spraySheet(t,R,true);contact(t,R,true);spray(t,R,true)
  shed(t,R)
 }
 end()
 viewfinder(.74*pulse(57.94,58.87,60.05,t))
 op(1-S(62.24,63.82,t))
 op(S(58.5,60.6,t))
 box(grad(0,0,704,0,'#0e253c81','#152c4600'),0,0,724,900)
 end()
 title(t)
 end()
 motes(t,43,.47*(1-S(63,64.1,t)),-3.1)
}
