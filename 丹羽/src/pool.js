// A patch of water between the two central outcrops of the slate shore.
// Nothing here owns a story flag, clock, control or prompt. Its image comes
// apart again with the viewing angle, even while composing a paused photo.
const waterglass=tideInk(1140)
function poolCentre(q){
 return {x:q.x-1.16*q.ca+1.72*q.sa,z:q.z-1.16*q.sa-1.72*q.ca}
}
function poolImage(){
 const q=seaMoment.near
 if(q?.kind!==1||!flying||opening.active||!journal.eventsOn||encounter||wonder||mail||
    family.pod||smallFold.visible||bowEcho.visible||redFragments.visible||
    (quietSince!=null&&t-quietSince>4.3&&!perchSeen))return 0
 const level=tidalLevel()
 if(!atEbb()||level<.14||level>.52)return 0
 const {x,z}=poolCentre(q),eye=cam.position
 const dx=eye.x-x,dz=eye.z-z,h=eye.y-level,r=Math.hypot(dx,dz),d=Math.hypot(r,h)
 if(d>31||r<.6||h<.76)return 0
 const facing=V(0,0,-1).applyQuaternion(cam.quaternion)
 const sight=-(dx*facing.x+h*facing.y+dz*facing.z)/d
 const visible=bell(.93-sight,.23)*bell(d-15,16)*ease01((d-2)/2.4)
 if(visible<.006||groundSurface(x,z)>level-.06)return 0
 const phase=bell(Math.abs(level-.32)-.042,.14)
 const angle=(-dx*q.sa+dz*q.ca)/r
 const light=bell(Math.abs(almanac-313)-32,55)
 // The crests arrive together on only one of three ordinary ebb tides.
 const join=phase*light*ease01((angle-.55)/.4)*bell(Math.abs(h/d-.68)-.14,.32)*ease01((sight-.82)/.13)
 const wet=visible*ease01((level-.14)/.073)*ease01((.52-level)/.1)
 const gleam=join*wet, shade=.34+.66*(1-uniforms.air.value.x)
 const add=waterglass.triangle
 function point(a,b){
  const row=Math.floor(b*13)
  const u=1.93*a+.029*sin(row*.83-t*2.31)+.032*sin(15*b+t*1.4),v=2.72*b+.036*cos(5*a+t*1.1)
  const X=x+q.ca*u-q.sa*v,Z=z+q.sa*u+q.ca*v
  return [X,swell(X,Z)+.028,Z]
 }
 function band(color,alpha,a,b,c,d){
  add(color,alpha,a,b,c);add(color,alpha,a,c,d)
 }
 // Softly tilted horizon seen through the water. Broken highlights run
 // along the folds, leaving the underlying wave texture visible.
 if(gleam>.009){
  const horizon=a=>a*.115-.045
  const sky=point(0,horizon(0)),sea=sky
  for(let k=0;k<18;k++){
   const rim=(i,s)=>{const w=PI*i/18;return point(cos(w)*.946,s*sin(w)*.946+horizon(cos(w)))}
   add(k%3?0xd9e8e0:0xf3f0d6,.51*gleam*shade,sky,rim(k,-1),rim(k+1,-1))
   add(k%4?0x224966:0x31617b,.54*gleam,sea,rim(k,1),rim(k+1,1))
  }
  const thin=(a,b,y,h,col,alpha)=>add(col,gleam*shade*alpha,point(a,horizon(a)+y),point(b,horizon(b)+y),point(a+.03,horizon(a)+y+h))
  thin(-.928,.855,0,-.026,0xeffbdb,.94)
  thin(.937,-.88,.009,.039,0x143147,.86)
  for(let i=0;i<10;i++){
   const b=(i+1)*.067-.36,a=.43+.08*sin(i*3.49+t*.79)
   thin(a-.28+.1*cos(i*2.7),a+.28,b,.019,0xffedb3,.79-.041*i)
  }
 }
 // These two shadows are fixed in the world, never screen-aligned.
 for(const s of [-1,1]){
  for(let j=0;j<8;j++){
   const a=(j-4)*.184+.025*sin(j*2+t),b=.76+.22*cos(a*1.6)
   add(j%3?0x0c354a:0x345b6b,wet*(.13+.053*sin(j*2.38+t)),point(s*b,a),point(s*(b+.1),a+.24),point(s*(2.62+j*.08),a+.4*s))
  }
  const arc=(i,width)=>{
   const w=(i/15-.5)*(PI-.68*(1-join)),edge=1-.036*sin(i*7.71+s*.72+t*.76)
   return point(s*(cos(w)*edge*width+.33*(1-join)),sin(w)*edge*width+s*.17*(1-join))
  }
  for(let i=0;i<15;i++){
   const w=(.29+.71*sin((i+.5)*PI/15))*(1-join)+join
   band(i%4===2?0x28435a:0x0b2b44,(.34+.18*join+.09*sin(t*1.7+i*1.47))*w*wet,arc(i,.91),arc(i+1,.91),arc(i+1,1.067),arc(i,1.067))
   if(i%6!==2)band(i%3===1?0xabc3bf:0xf8eac2,gleam*shade*(.45+.225*sin(t*1.3+i*1.46)),arc(i,.919),arc(i+1,.919),arc(i+1,.954),arc(i,.954))
   if(i%3===1)add(0xffefd4,gleam*.65*shade,arc(i+.31,.979),arc(i+.52,.988),arc(i+.38,1.011))
  }
 }
 // Swaying, torn silhouettes on the near left lip.
 for(let i=0;i<4;i++){
  const blade=(j,w)=>{
   const a=j/6,k=sin(t*1.19+i*.73+a*2.7)
   return point(-.92+.072*i+(.085*i+.21)*a+.15*k*a+w*sin(a*PI),.88-.064*i-a*(.42+.084*i)+.076*k)
  }
  for(let j=0;j<6;j++)band(j%3===2?0x49736e:0x163c47,wet*.79,blade(j,0),blade(j+1,0),blade(j+1,.072),blade(j,.072))
 }
 return gleam
}
function reflectedPort(){
 const f=poolImage()
 waterglass.flush()
 return f
}
