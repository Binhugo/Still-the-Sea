// Layered paper seascape. Different parallaxes for distance and swell.
function sky(t,h,night=0,dawn=0,pan=0,sunOffset=0){
 const top=ink(ink('#54879f','#526b81',dawn),'#0b172e',night)
 const low=ink(ink('#ffe6ba','#e0e9e8',dawn),'#8191a2',night)
 box(grad(0,-30,0,h,top,[.63,ink(ink('#c8dedb','#acc2d0',dawn),'#334960',night)],low),-320,-450,2260,2170)
 let sx=1180+55*dawn+sunOffset,sy=h-219+108*dawn
 op(1-night)
 box(halo(sx,sy,587,'#fff7d8da','#f8fbf33b','#fce9c300'))
 const r=72-15*dawn
 ellipse('#fffdef',sx,sy,r)
 circleStroke('#fff7d88a',1.4,sx,sy,r*1.22)
 circleStroke('#fffffc4b',1,sx,sy,r*1.60)
 end()
 const w=night?.35:.21
 for(let i=0;i<13;i++){
  const cloud=dice(i+42)-t*(.0018+.00027*i)
  const x=arguments.length>4?-820+3240*fract((420+2480*cloud-pan)/3240):-400+2480*fract(cloud)
  let y=h-(.05+.86*dice(i+872))*h
  if(i%3===1)y+=50
  let d=180+470*dice(i+67),a=d*(.047+.05*dice(i*2))
  tr(x,y,0,(i%2?1:-1),1)
  op(w+.32*dice(i-13))
  const A=ink('#f8f6e7','#1c2b47',night),B=ink('#d2e3e0','#344763',night)
  poly(A,-d,3,-.65*d,-a*.28,-.54*d,-a*.96,-.18*d,-a*.87,.15*d,-a*.22,.41*d,-a*.25,d,2)
  poly(B,-.54*d,-a*.96,-.18*d,-a*.87,.33*d,5,-.1*d,3)
  poly(ink('#ebf4ef','#1a2c43',night),-.54*d,-a*.96,-.65*d,-a*.28,-.32*d,1)
  poly(A,-d*1.22,10,-.4*d,7,.55*d,10,-.56*d,13)
  end();end()
 }
 for(let j=0;j<4;j++){
  const w=550+j*60
  const x=((j%2)?1620:0)-cos(t*.08)*42-.24*pan,y=h-49-j*76
  tr(x,y,j%2?0:.034,j%2?-1:1,1)
  op(.32+.17*night)
  poly(ink(ink('#b5cace','#879fb3',dawn),'#15263b',night),-330,0,-180,-162,-12,-68,w*.2,-78,w*.42,-32,w*.59,-30,w+42,19,w*.46,0,w*.27,23)
  poly(ink('#f8f6e8','#3a5366',night),w*.42,-32,w*.27,23,w+42,19)
  line(ink('#f6fffa','#8097a5',night),1.5,-45,39,w*.83,32)
  end();end()
 }
 if(night<1){
  op(1-night)
  sunbeam(1140+sunOffset,106,-556,.66);sunbeam(1286+sunOffset,36,-485,.48)
  end()
 }
}
function waters(t,h,night=0,dawn=0,drift=0){
 const base=ink(ink('#467f8e','#3b5a70',dawn),'#10243a',night)
 const deep=ink(ink('#184760','#1c334b',dawn),'#050f20',night)
 const far=ink(ink('#c3d6ce','#a4b9bf',dawn),'#47677b',night)
 box(grad(0,h,0,930,far,[.23,base],deep),-300,h,2220,1600)
 const height=max(380,1000-h)
 let row=[]
 for(let j=0;j<=13;j++){
  let next=[],v=j/12
  let y=h+v*v*height
  for(let i=0;i<24;i++){
   const a=j*638+i*489
   const x=-575+i*120+87*dice(a)+sin(t*.48+a)*17+sin(drift*.21)*v*v*107
   const Y=y+(dice(a*3+18)-.5)*v*78+v*(night*39+11)*sin(t*(night*1.4+1.8)+x*.007+j*2)
   next.push([x,Y])
   if(j&&i){
    const col=ink(ink(far,base,min(1,v*2.25)),deep,v*v)
    const k=dice(a+63),r=dice(a+72)
    const f=k<.53?ink(col,'#051b31',.45*k):ink(col,'#b5d5df',(k-.53)*(.4-.14*night))
    const g=r<.36?ink(col,'#deebe5',r*.33):ink(col,'#021933',r*.16)
    poly(f,...row[i-1],...next[i-1],...next[i])
    poly(g,...row[i-1],...row[i],...next[i])
   }
  }
  row=next
 }
 op(1-night*.5)
 for(let i=0;i<144;i++){
  const a=dice(i+63),r=dice(i+91),d=fract(dice(i*33.73)+drift*.008),k=d*d
  const x=(i%3===0?1195+(r-.5)*(100+680*d):1720*r-90)+32*sin(t*.7+i)
  const y=h+2+k*height+4*k*sin(i+t)
  let l=(.25+1.35*d)*(12+62*a)*(1+.52*sin(t*1.8+i*2))
  op((.53+.27*sin(i+t*.9))*(i%3===0?.86:.43))
  poly(i%3===0?'#fffae2':'#defff9',x-l,y,x+2,y-1.5-d*2,x+l,y-3*d,x-l*.35,y+d*2)
  end()
 }
 end()
 box(grad(0,h-4,0,h+145,ink('#e8efe8','#6d8492',night)+'88',far+'00'),-300,h-4,2300,151)
}
function sail(t,storm=false){
 const v=storm?sat((t-17)/5):sat(t/5.75)
 const h=storm?433:522
 const n=+storm
 tr(800,450,storm?-.08+.117*sin(v*4.9):0,storm?1.16:1.04+v*.07)
 c.translate(-800,-450)
 sky(t,h,n)
 waters(t,h,n)
 const X=storm?756-75*v:659+154*v,Y=storm?530+205*v+35*sin(v*8):575+3*sin(t*1.8)
 const s=storm?1.29:1.02
 if(!storm){
  op(.28)
  poly('#08283c',X-495*s,Y,X+460*s,Y,X+335*s,Y+36,X-445*s,Y+16)
  end()
  for(let i=0;i<6;i++){
   const x=1110-107*t+i*137,y=171+40*sin(i*45)+21*sin(t*.75+i)
   const arm=-7-11*sin(t*3.1+i)
   tr(x,y,0,.72+dice(i*39)*.85)
   poly('#416277',-19,arm,-8,arm*.68,0,-1,10,arm*.71,19,arm,9,arm*.48,0,4,-7,arm*.5)
   end()
  }
 }
 const roll=storm?.044+.57*S(.15,.89,v)+.038*sin(t*3):.003*sin(t)
 tr(X,Y,roll,s)
 if(!storm){c.beginPath();c.rect(-555,-340,1110,342);c.clip()}
 drawLiner(c,t,n,1-S(17.8,20.65,t))
 end()
 if(!storm){
  for(let i=0;i<84;i++){
   let u=fract(i*.032-t*.09),y=Y+dice(i)*16+u*4,x=X-730+u*1200
   let w=7+dice(i+31)*64
   poly('#d9f2ee99',x-w,y,x,y-1-dice(i+481)*4,x+w*.28,y,x-w*.3,y+3)
  }
 }
 for(let l=0;l<4;l++){
  let col=ink(ink('#478597','#1c4560',l/3),ink('#334d64','#0b1e34',l/3),n)
  let x=-410,y=Y-2+31*l
  for(let i=0;i<28;i++){
   let px=x,py=y
   x+=95
   let a=(x-X)*.007+l*7+t*(storm?2.85:1.8)
   y=(storm?539:577)+l*11+l*l*(storm?31:13)+sin(a*(storm?1.27:3))*(storm?69+21*cos(l*5.78+t):4+2*l)+sin(a*3.1)*n*19
   if(storm)y-=S(20.4,22.1,t)*1220*(l===3?1:l*.14)
   let d=storm?340:7+5*l
   if(storm)poly(col,px-1,py,x+1,y,x+1,1590,px-1,1590)
   poly(ink(col,'#bcdce1',(storm?.14:.23)*dice(i*l+8)),px,py,x,y,x+(storm?77:65),y+d*(storm?.54:1))
   if((i+l)%3!==1){
    const v=storm?12:4
    poly(ink('#e3eeee','#94aabb',n),px-1,py,x,y,x-65,py*.62+y*.38+v)
    if(storm){
     poly('#bdd6df7e',px,py,x,y,px+8,py-10)
     poly('#658395',x,y,px+18,py+8,x+44,y+34)
     poly('#435d764d',x,y+12,px+27,py+19,x-79,y+153)
     // Wind tearing spray from each moving crest.
     for(let j=0;j<6;j++){
      let u=fract(t*1.66+dice(i*31+l*72+j)),xx=x-u*143-27*dice(i*j+l),yy=y+(py-y)*u-95*u*(1-u)*(1+dice(8*l+i*37+j))
      op(.69*(1-u));poly('#dde4dd',xx-8,yy-4,xx+8,yy+1,xx+19,yy+4,xx,yy+1);end()
     }
    }
   }
  }
 }
 if(storm){
  for(let i=0;i<600;i++){
   const x=2480*fract(dice(i*4.2)-t*.152)-428,y=1660*fract(dice(i*34+7)+t*.825)-376
   let d=dice(i)*46+10
   line('#d8f4ff32',.48+dice(31+i),x,y,x-d*.32,y+d)
  }
  op(pulse(18.16,18.23,18.56,t)*.34+pulse(18.44,18.52,18.87,t)*.14)
  box('#daeeff',-400,-300,2500,1700);end()
 }
 end()
 if(storm){op(S(21.3,21.99,t));box('#061321');end()}
}
function deep(t,light=1,zoom=1){
 const sx=836+41*sin(.38*t)
 box(grad(0,0,0,902,'#235372','#153756','#081a32','#040e21'))
 op(light)
 box(halo(sx,-65,1040,'#f0f6ec',[.2,'#90c4ccce'],[.6,'#4375934a'],'#182d5000'))
 for(let i=0;i<23;i++){
  const x=860+(dice(i)-.51)*1550+sin(.52*t+i)*15
  const h=dice(4*i+50)*900+270,w=6+dice(i+47)*59
  const d=.84*(x-860)+Math.cos(.33*t+i)*91
  op(.09+.32*dice(i*1.53))
  poly(grad(x,0,x+d,h,'#d6fefa99','#d2f7ff00'),x,0,x+w,0,x+d+2.7*w,h,x+d,h)
  end()
 }
 for(let i=0;i<125;i++){
  const x=1810*fract(dice(i*7.34)+t*.013)-100,y=pow(dice(i*87+28),2)*128
  let w=54*dice(i*42)+11
  op(.11+.45*(1-y/136)*(.5+.5*cos(i+t*2)))
  poly('#e6ffff',x-w,y+2,x,y-5,x+w,y-1,x+22,y+dice(i)*9+3)
  end()
 }
 for(let s of [-1,1]){
  tr(s<0?0:1600,0,0,-s,1)
  for(let i=0;i<8;i++){
   const y=56+i*147+21*cos(t*.38+i)
   op(.09+.06*(i%3))
   poly('#091832',-8,y-122,275-16*i,y+33,370-i*39,y*1.63,65+20*i,y+160,0,y+253)
   end()
  }
  end()
 }
 end()
 motes(t,165,.81,1.2)
}
function bubble(x,y,r,k=1){
 op(k)
 ellipse('#588eab2d',x,y,r,r*.91)
 circleStroke('#c8f5fd70',max(1,r*.043),x,y,r)
 ellipse('#ddffffaa',x-.35*r,y-.68*r,r*.33,r*.104,-.43)
 ellipse('#8ed8eb99',x+.59*r,y+.53*r,r*.235,r*.059,-.76)
 end()
}
function bubbles(t,level=1){
 for(let i=0;i<56;i++){
  const n=dice(6.15*i),x=(i%2===0?-1:1)*(270+560*dice(i+37))
  const y=1100*fract(dice(i+35)-t*(.075+.055*n))-100
  bubble(800+x+28*sin(2*t+i),y,1.2+12*n*n,level*(.25+.7*n))
 }
}
