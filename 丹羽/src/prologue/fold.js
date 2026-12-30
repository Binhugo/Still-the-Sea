// From the printed voyage to a bird. The moving ridge and the sound of paper
// suggest the folds, leaving the child's gestures outside the close-up.
function fold(t){
 const f=S(5.91,6.53,t),g=S(7.16,7.61,t)
 const zoom=S(5.75,9.72,t),hold=S(9.68,11.03,t)
 const after=t>=9.765
 const focus=S(6.91,7.83,t),pull=S(8.11,9.08,t)
 const pan=after?1.21-.111*hold:1.04+.17*zoom
 const paper='#f9f2dd',gold='#e2c492'
 box(grad(0,0,1230,950,'#386174','#77949d','#244358'))
 tr(827-29*zoom,440+25*zoom,-.036+.05*zoom,pan)
 // Slender joints of a shipboard writing desk.
 for(let i=-3;i<=3;i++){
  const y=i*190-37
  line('#15385051',1.2,-1200,y,1200,y)
  line('#d4eeeb66',1.1,-1200,y+3,1200,y+3)
  for(let j=0;j<26;j++){
   const x=dice(10*i+j)*2000-1090,q=y+185*dice(15*j+i)
   poly('#14374c13',x,q,x+240*dice(j+i),q+1,x+136,q+2)
  }
 }
 // Ticket and stub.
 tr(-561,-151,-.265)
 box('#082b4161',-209,-108,432,248)
 box('#eae9d5',-220,-127,432,248)
 box('#25475d',-220,-127,432,55)
 label('东 海',-142,-99,32,'STKaiti','#f9efce',2)
 label('EAST SEA',-8,-98,14,'Georgia','#f6eed9',2.1)
 line('#af9869',1.6,-199,-47,53,-47)
 label('P A S S A G E',-54,43,14,'Georgia','#365167',2)
 for(let i=0;i<24;i++)box('#375265',76,-120+i*10,1.4,5)
 for(let i=0;i<42;i++)box('#345469',94+i*2.37,61,1+dice(i)*1.1,36)
 for(let i=0;i<3;i++)box('#66818a',-194,67+i*10,137+104*dice(i),2)
 tr(-62,-4,0,.83)
 poly('#375369',-137,4,-14,2,133,-2,127,15,-130,16)
 poly('#527284',-128,-15,85,-15,76,-7,111,-7,110,2,-129,5)
 poly('#1b4057',-55,-31,-28,-31,-20,-17,-47,-17)
 for(let i=0;i<24;i++)box('#f5e6be',-122+i*8.5,-10,5,3)
 end()
 label('07',146,5,54,'Georgia','#274b61')
 line('#567481',1,100,41,186,41)
 end()
 // A blue enamel pencil with a sharpened end and a brass ferrule.
 tr(506,18,.38)
 poly('#0a2e444b',18,-201,42,-270,49,-200,48,251,17,255)
 poly('#e4c8a3',-13,-219,1,-271,16,-219)
 poly('#223c4f',-3,-255,1,-271,6,-255)
 box('#122e49',-13,-219,29,474)
 box('#36536c',-12,-219,19,474)
 box('#698895',-12,-219,6,474)
 line('#a5c9c0',1,-7,-219,-7,252)
 for(const y of [186,192,223])box(gold,-13,y,29,3)
 box('#bea37a',-13,198,29,21);box('#f3dbae',-10,198,12,21)
 end()
 // A glancing strip of sun and the shadow between two cabin windows.
 const drift=68*sin(1+t*.59)
 poly('#f8f7d634',-1240+drift,-600,-711+drift,-600,347+drift,650,-148+drift,650)
 poly('#f7f5d74b',-610+drift,-600,28+drift,-600,934+drift,650,418+drift,650)
 line('#f4f4cd4a',14,-678+drift,-600,372+drift,650)
 if(!after){
  const angle=.091-.124*f-.085*pull
  tr(18-18*f,25-24*f+161*focus-51*pull,angle,1.024+.099*pull)
  const w=363
  // Islands, itinerary and windrose printed right across the first crease.
  function map(){
   poly(paper,0,-w,w,0,0,w,-w,0)
   poly(grad(-213,-140,158,209,'#42748b','#7eabb2'),0,-343,343,0,0,343,-343,0)
   tr(0,0,PI/4)
   for(let j=-6;j<=6;j++){
    line('#d8efe746',1,-242,j*36,242,j*36)
    line('#d8efe746',1,j*36,-242,j*36,242)
   }
   for(let j=-10;j<=10;j++){
    line('#467689',1.5,j*23,-249,j*23,-245)
    line('#467689',1.5,-249,j*23,-245,j*23)
   }
   end()
   poly('#a2c6bd',-342,0,-167,-176,-87,-168,-102,-110,-170,-63,-178,-17,-258,80)
   poly('#dedfc4',-342,0,-166,-176,-98,-159,-111,-121,-184,-72,-191,-24,-257,23,-269,73)
   poly('#e2e1c6',183,-156,343,0,230,113,179,76,191,11,159,-56,209,-52)
   poly('#c1ceba',183,-156,211,-90,279,-43,343,0,290,54,212,25)
   poly('#eee6c9',-60,281,51,192,121,221,0,342)
   for(const [x,y,r] of [[-83,-88,16],[58,-111,8],[142,-17,12],[-126,113,24],[123,162,8],[-188,77,5]]){
    poly('#9bbcb4',x-r*1.51,y+4,x,y-r*1.52,x+r*1.37,y,x,y+r*1.51)
    poly('#ecdcb9',x-r,y,x-3,y-r,x+r,y-3,x,y+r)
   }
   c.setLineDash([5,6])
   pen('#fff8df',2.7,'M-138 -122 Q-6 -95 55 -25 C121 41 115 124 49 223')
   c.setLineDash([])
   for(const [x,y] of [[-138,-122],[55,-25],[49,223]]){
    ellipse('#133855',x,y,8)
    circleStroke('#fdedc3',2.4,x,y,8)
    circleStroke('#fdedc366',1.5,x,y,14)
   }
   tr(-15,-188,.05)
   poly('#143a52',-60,-1,61,-4,52,9,-50,10)
   poly('#f7ebd0',-51,0,-47,-14,33,-14,47,-3)
   box('#e2d0aa',-30,-22,57,8);box('#344f64',-19,-32,9,10)
   for(let i=0;i<12;i++)box('#243e52',i*6-37,-10,3,3)
   for(let i=0;i<3;i++)line('#e3e3c8',1.3,-45+10*i,16+i*6,45-8*i,16+i*6)
   end()
   tr(-67,81,.08)
   circleStroke('#ecf0dcbc',1.6,0,0,39)
   circleStroke('#ecf0dc7d',1.4,0,0,45)
   for(let i=0;i<8;i++){
    tr(0,0,i*PI/4)
    poly('#fff4ce',0,-(i%2?30:62),0,0,8,-9)
    poly('#234159',0,-(i%2?30:62),0,0,-8,-9)
    end()
   }
   end()
  }
  const h=w*cos(g*PI)
  if(t<7.65)poly('#1a394e55',-w+13,19,15,-w+17,w+17,18,12,17+max(h,0))
  else {
   for(const s of [1,-1]){
    let m=(1-cos(S(8.18+.12*s,8.84+.12*s,t)*PI))*.5
    let b=w*(sqrt(2)-1)
    poly('#1a394e55',14,-w+17,14+s*w*(1-m),17+m*b,14+s*b,17)
    poly('#1a394e55',14,-w+17,14+s*b,17,14,17)
   }
  }
  if(t<7.65){
   tr(0,0)
   c.beginPath();c.moveTo(-w,0);c.lineTo(0,-w);c.lineTo(w,0);c.closePath();c.clip()
   map()
   end()
   if(h>0){
    tr(0,0,0,1,h/w)
    c.beginPath();c.moveTo(-w,0);c.lineTo(0,w);c.lineTo(w,0);c.closePath();c.clip()
    map()
    op(f);poly(grad(0,2,0,34,'#112c4959','#c1e0d600'),-w,0,w,0,0,w);end()
    end()
    line('#fff4dca4',2,-w,0,L(-w,w,f),0)
   }else{
    poly(grad(0,0,0,h,'#e9e4d3','#fffbeb'),-w,0,w,0,0,h)
    poly('#fcf8e6',0,h,-w,0,0,0)
    line('#fffdf6',2,-w,0,0,h,w,0)
   }
  }else{
   // Each leaf turns about a diagonal hinge. The unfolded and folded
   // vertices are reflections, preserving the length of the free edge.
   for(const s of [1,-1]){
    tr(0,0,0,s,1)
    const k=S(8.18+.12*s,8.84+.12*s,t)
    const m=(1-cos(k*PI))*.5
    const x=w*(1-m),y=w*(sqrt(2)-1)*m,b=w*(sqrt(2)-1)
    poly(s===1?'#ede8d7':'#fcf8e6',0,-w,b,0,0,0)
    if(m>.50){
     tr(0,0);c.beginPath();c.moveTo(0,-w);c.lineTo(b,0);c.lineTo(x,y);c.closePath();c.clip()
     poly('#18344940',1,-w+18,8+b,14,x+18,y+12)
     poly('#fff5d9',0,-w,b,0,x,y)
     poly(s>0?'#8ca9ac':'#6f909e',5,-334,b-9,-1,x+4,y-23)
     poly(s>0?'#7195a3':'#507185',5,-334,.73*b,-28,x+4,y-23)
     line('#d8e7d5',1.8,27,-263,39,-69,x+8,y-37)
     line('#cbdece',1.1,17,-241,b-44,-12,x+5,y-81);end()
    }else{
     poly(s===1?'#ede8d7':'#fcf8e6',0,-w,b,0,x,y)
     poly('#fcf3d47a',0,-w,x,y,x-18*m,y-9*m)
    }
    line('#fffff4',1.5,0,-w,b,0)
    end()
   }
   op(S(8.56,8.98,t));poly('#d7ebea45',0,-363,0,151,-46,26);end()
  }
  end()
 }else{
  // Match cut to a folded bird resting on the desk. All wing joints stay fixed.
  tr(93-15*hold,71-9*hold,-.04,1.65)
  poly('#182e405d',-252,73,-115,34,-69,22,-149,-16,-21,-30,63,-35,127,-14,43,28,-40,49,-89,41)
  ellipse('#1a3a4c3b',-18,33,117,11,-.079)
  fledgling(t,0,-20,.902,1.27,.265,-.068,.09,0,0,false,1330)
  end()
 }
 // A soft travelling shadow reaches in from the girl's side of the table.
 const sh=pulse(6.73,7.27,7.93,t)+pulse(8.02,8.42,9.07,t)+pulse(9.2,9.81,10.61,t)
 poly(grad(200,200,347,560,'#17385000','#1530475a'),-1120,683,-928,436-119*sh,-422,451-92*sh,450,214-113*sh,849,461,870,689)
 end()
 // Macro wipe inside the last crease, aligned with the white wing edge.
 if(abs(t-9.765)<.39){
  let slide=2350-4700*S(9.375,10.155,t)
  tr(800+slide,450,-.33)
  poly('#e8e1ce',-1540,-814,980,-930,1400,1000,-741,898)
  poly('#fff9e8',-1540,-814,980,-930,-180,756,-741,898)
  poly('#c2cecb',-1540,-814,-180,756,-741,898)
  poly('#728e9e',980,-930,1400,1000,381,884)
  line('#fdf9ed',3,-1540,-814,-180,756,980,-930)
  end()
 }
 box(halo(410,110,873,'#fff3c549','#fffbd300'))
 motes(t,41,.47)
}
