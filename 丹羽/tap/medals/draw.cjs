// Original folded-paper marks for Still the Sea.
// Run with Node and @napi-rs/canvas. Only the five PNGs are distribution assets.
const {createCanvas}=require('@napi-rs/canvas')
const fs=require('node:fs'),path=require('node:path')
const tau=Math.PI*2
const night='#0d2039',ink='#132a46',blue='#254360',slate='#486882',ice='#7ca3b6',
 pearl='#bbd1d2',ivory='#fff4d8',white='#fffde9',sand='#e6d4b2',gold='#ffbe75',
 red='#ef3523',scarlet='#ff6441',wine='#a82432'
const art=createCanvas(1536,1536),g=art.getContext('2d')
g.scale(3,3)
let seed=391
function rnd(){return (seed=Math.imul(seed,16807)>>>0)/4294967296}
function paint(c,...p){
 g.beginPath();g.moveTo(p[0],p[1])
 for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
 g.closePath();g.fillStyle=c;g.fill()
 if(c.length===7){g.lineJoin='bevel';g.lineWidth=.45;g.strokeStyle=c;g.stroke()}
}
function line(c,w,...p){
 g.beginPath();g.moveTo(p[0],p[1])
 for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
 g.lineWidth=w;g.strokeStyle=c;g.stroke()
}
function disk(c,x,y,r,b=r){g.beginPath();g.ellipse(x,y,r,b,0,0,tau);g.fillStyle=c;g.fill()}
function fill(c){g.fillStyle=c;g.fillRect(0,0,512,512)}
function local(x,y,s,a,f){g.save();g.translate(x,y);g.scale(s,s);g.rotate(a);f();g.restore()}
function gradient(q,colors){colors.forEach((c,i)=>q.addColorStop(i/(colors.length-1),c));return q}
const linear=(y,Y,...a)=>gradient(g.createLinearGradient(0,y,0,Y),a)
const radial=(x,y,r,...a)=>gradient(g.createRadialGradient(x,y,0,x,y,r),a)
function flake(x,y,r,col=ivory){paint(col,x-r*.65,y,x-r*.13,y-r*.17,x,y-r,x+r*.13,y-r*.17,x+r*.65,y,x+r*.13,y+r*.17,x,y+r,x-r*.13,y+r*.17)}
function strand(x,y,w,c=scarlet){paint(c,x,y,x+w*.7,y-w*.34,x+w,y-w*.75,x+w*.43,y-w*.64);paint(red,x,y,x+w*.43,y-w*.64,x+w*.7,y-w*.34)}
function sky(y=341){
 fill(linear(0,y,'#0b1933','#254e6c','#6996ab'))
 fill(radial(254,203,245,'#b0cfcc5a','#96c6d400'))
 for(let i=0;i<45;i++){
  let x=rnd()*620-90,b=rnd()*y,w=25+rnd()*125
  paint(i%2?'#8db2ce13':'#b2cdcb10',x,b,x+w,b-10*rnd(),x+w*2,b-6)
 }
 for(let i=0;i<140;i++)disk(i%4?'#f0f0d440':'#f3f1d494',rnd()*512,rnd()*y,.3+rnd()**4*1.3)
 for(let i=0;i<3;i++){
  let x=153+i*88
  paint('#f9f9c709',x,-2,x+21,-2,x-115,y,x-204,y)
 }
}
function sun(x,y,r){
 fill(radial(x,y,r*1.65,'#fff5c89f','#ffedbb45','#fee9bd00'))
 disk(linear(y-r,y+r,white,ivory,'#ffcb96'),x,y,r)
 for(let i=0;i<5;i++){
  let u=x+r*(i%2?-.96:.91),b=y+r*(rnd()-.1)
  paint('#b9d0c936',u-r*.56,b,u+r*.93,b-8,u+5,b+1)
 }
}
function ocean(y,sunX){
 g.save();g.beginPath();g.rect(0,y,512,512-y);g.clip()
 fill(linear(y,512,'#66879b','#234d69','#11334f','#081932'))
 for(let k=0;k<9;k++){
  const v=y+(512-y)*k*k/65
  for(let j=0;j<11;j++){
   let x=rnd()*650-100,w=45+rnd()*132
   paint(k%2?'#6da2b442':'#09233d36',x,v+1,x+w*.65,v-(k+1)*rnd()*3,x+w,v+5,x+w*.23,v+rnd()*(k+1)*2)
  }
 }
 for(let j=0;j<96;j++){
  const q=rnd(),v=y+(512-y)*q,w=6+Math.pow(rnd(),3)*90,x=512*rnd()-w*.5
  paint(j%3?'#a1d6e13e':'#e1f5e68c',x,v,x+w*.6,v-q*4,x+w,v-1,x+w*.3,v+q*2)
 }
 if(sunX)for(let i=0;i<52;i++){
  const v=rnd(),x=sunX+(rnd()-.5)*(35+v*134),b=y+(512-y)*v,w=rnd()*52
  paint(i%2?'#fef6d6a1':'#ffbb7597',x-w,b,x+w,b-1,x+.4*w,b+v*5)
 }
 g.restore()
}
function ring(){
 fill(radial(256,248,343,'#0d1b3000','#0d1b3000','#08162921','#041328ae'))
 for(let i=0;i<4;i++)local(256,256,1,i*tau/4,()=>{
  g.beginPath();g.arc(0,0,222,.062,Math.PI/2-.062);g.strokeStyle='#f4ddaba8';g.lineWidth=1.35;g.stroke()
  g.beginPath();g.arc(0,0,226,.13,.67);g.strokeStyle='#efe1b856';g.lineWidth=.82;g.stroke()
  paint('#fde2a8',216,0,222,-7,228,0,222,7);paint('#c99d68',222,0,222,-7,228,0,222,7)
 })
}
function finish(name){
 ring()
 const target=createCanvas(512,512),c=target.getContext('2d')
 c.imageSmoothingQuality='high';c.drawImage(art,0,0,512,512)
 const pic=c.getImageData(0,0,512,512)
 for(let i=0;i<pic.data.length;i+=4){
  const noise=(rnd()+rnd()-1)*13
  for(let j=0;j<3;j++)pic.data[i+j]+=noise
  if(pic.data[i+3]!==255)throw Error('Nonopaque pixel in '+name)
 }
 c.putImageData(pic,0,0)
 fs.writeFileSync(path.join(__dirname,name+'.png'),target.toBuffer('image/png'))
}
function first(){
 sky(219);ocean(219)
 fill(radial(250,231,215,'#addadb89','#82c4cd28','#448fb100'))
 for(let i=0;i<5;i++){
  const rx=202-i*36,ry=rx*.33
  for(let j=0;j<9;j++){
   const a=tau*j/9+.17*i,b=a+tau/9-.07*rnd()
   let points=[]
   for(let k=0;k<=12;k++){
    let angle=a+(b-a)*k/12
    points.push(256+Math.cos(angle)*rx,325+Math.sin(angle)*ry)
   }
   for(let k=12;k>=0;k--){
    let angle=a+(b-a)*k/12,h=(i*1.4+2)*Math.sin(k*Math.PI/12)
    points.push(256+Math.cos(angle)*(rx-h*1.6),325+Math.sin(angle)*(ry-h))
   }
   paint(['#9bc5d4','#f5f6e0','#b5e7e7'][j%3],...points)
  }
 }
 for(let s of [1,-1])local(256,318,1,0,()=>{
  g.scale(s,1)
  paint(ice,0,0,123,7,161,-17,97,-13,144,-97,77,-51,74,-132,13,-44)
  paint('#c6e3e4',12,-2,79,-33,144,-97,120,-24)
  paint(ivory,55,-20,144,-97,77,-51)
  paint('#91c1cb',45,-18,77,-51,74,-132)
  paint('#fffdef',43,-67,74,-132,62,-40)
  paint('#d2e9e4',82,-10,161,-17,115,6)
  paint(white,143,-108,157,-152,159,-123)
  paint('#def2e9',157,-71,177,-96,169,-72)
  for(let n=0;n<17;n++)disk('#f3f8e4',56+rnd()*113,-rnd()*135,1+rnd()*2)
 })
 paint('#385975',154,235,174,166,241,118,310,137,351,197,326,263,261,292,196,282)
 paint(white,174,166,241,118,258,186)
 paint(ivory,241,118,310,137,258,186)
 paint(pearl,310,137,351,197,258,186)
 paint(sand,174,166,258,186,208,244)
 paint('#e7ebdc',154,235,174,166,208,244)
 paint('#cad8d7',258,186,351,197,305,233,208,244)
 paint('#90aebb',154,235,208,244,261,292,196,282)
 paint(ice,351,197,326,263,305,233)
 paint(slate,208,244,305,233,261,292)
 line('#fffbf1',1.5,174,166,258,186,351,197)
 line('#f2f2e4',1.5,258,186,208,244)
 paint('#cff1e6',137,309,204,300,245,317,325,293,377,315,274,336)
 paint(white,154,285,234,308,227,322)
 paint(pearl,200,338,234,308,266,328,315,319,336,328)
 paint(white,243,333,331,296,314,328)
 strand(270,113,65);strand(182,126,35);strand(225,93,23)
 flake(166,160,17);flake(378,173,9);flake(132,366,6)
}
function rocks(){
 paint(night,6,459,95,420,181,379,307,330,401,347,516,437,516,514,0,514)
 paint(blue,95,420,181,379,307,330,262,412)
 paint(slate,95,420,262,412,168,447)
 paint(ice,181,379,307,330,401,347,298,391)
 paint(pearl,245,355,307,330,401,347,337,355)
 paint('#658b9a',401,347,516,437,356,422)
 paint(blue,262,412,298,391,401,347,356,422)
 paint('#142b47',356,422,516,437,465,480)
 paint('#31526a',298,391,356,422,256,464)
 paint('#e3ead7',181,379,286,350,221,376)
}
function rest(){
 sky(304);sun(316,173,108);ocean(304,121);rocks()
 paint('#314659c0',241,355,284,341,341,342,297,354)
 paint('#192435',269,298,295,310,289,340,325,343,277,347)
 paint(gold,283,339,307,344,278,344)
 paint(ink,307,301,331,300,327,337,350,344,315,343)
 paint(sand,315,343,350,344,324,338)
 paint(night,42,423,190,272,250,280,180,343)
 paint(wine,68,385,205,267,234,278,152,341)
 paint(red,68,385,177,303,208,287,152,341)
 paint(red,114,394,201,303,246,289,179,356)
 paint(blue,76,426,204,310,235,317)
 // Upright folded silhouette, from brow to the raised shoulder.
 paint(ink,155,287,214,215,275,190,284,147,321,121,365,139,384,166,351,204,361,256,339,309,290,334,206,312)
 paint('#1a354f',284,147,321,121,365,139,338,154)
 paint(slate,321,121,365,139,338,154)
 paint(blue,284,147,338,154,275,190)
 paint(night,338,154,365,139,384,166,339,181)
 paint('#0c1b31',338,154,339,181,318,209,275,190)
 paint(blue,339,181,384,166,351,204)
 paint(slate,275,190,339,181,318,209)
 paint(gold,368,162,431,161,380,175)
 paint('#b27846',368,162,380,175,362,179)
 paint(wine,284,147,242,94,321,121,349,137)
 paint(red,284,147,236,114,302,126,349,137)
 paint(scarlet,263,81,321,121,310,139)
 paint(red,263,81,278,129,310,139)
 paint(wine,236,114,284,147,271,128)
 paint('#47657b',318,209,351,204,361,256,320,245)
 paint('#7796a3',320,245,361,256,339,309)
 paint(pearl,339,309,290,334,320,245)
 paint('#203957',206,312,290,334,320,245,271,273)
 paint(night,106,340,225,227,272,274,206,312)
 paint(ice,174,251,269,190,313,230,291,266,225,282)
 paint(white,174,251,269,190,251,239)
 paint(ivory,269,190,313,230,251,239)
 paint(pearl,313,230,291,266,251,239)
 paint(sand,174,251,251,239,225,282)
 paint(white,251,239,291,266,225,282)
 paint(slate,174,251,225,282,139,302)
 paint(blue,139,302,225,282,177,321)
 paint(night,85,337,174,251,183,267)
 paint('#ef422f',76,351,189,272,205,283)
 paint('#a31d2a',76,351,205,283,161,310)
 paint('#0e1e37',94,365,205,283,218,291)
 line(ivory,1.3,85,337,174,251,269,190)
 flake(125,157,12);flake(89,247,7);strand(120,232,33)
}
function build(){
 sky(305);sun(371,131,37);ocean(305,362)
 fill(radial(255,237,220,'#ffb453c2','#ffc47845','#ffa24600'))
 rocks()
 paint(blue,144,409,190,357,216,340,222,263,293,263,302,340,347,364,377,405,267,431)
 paint('#668595',144,409,190,357,256,372,267,431)
 paint(pearl,190,357,222,335,306,335,347,364,256,372)
 paint(ice,222,335,306,335,256,372)
 paint(slate,215,341,222,263,268,277,260,353)
 paint(ink,268,277,293,263,302,340,260,353)
 paint('#ffa95a',213,338,222,263,242,277)
 paint(night,177,254,335,254,299,296,260,314,217,298)
 paint(slate,177,254,260,275,260,314,217,298)
 paint('#d58a43',154,251,267,263,359,245,336,269,263,286,176,269)
 paint('#ffd689',154,251,264,259,263,286,176,269)
 paint('#582e2d',173,155,341,154,334,249,261,268,185,254)
 paint('#ffac4c',180,177,252,190,251,257,188,247)
 paint('#ffda71',186,231,252,208,251,257,188,247)
 paint('#fff2a8',264,183,331,177,326,246,264,256)
 paint(white,264,221,331,177,326,246,264,256)
 paint('#ad4931',207,176,214,177,218,255,212,252)
 paint('#ad4931',304,176,310,173,308,253,301,255)
 fill(radial(262,223,129,'#fffa9bc1','#ffb0464c','#ff994200'))
 paint(wine,142,151,260,177,366,149,332,192,253,205,171,188)
 paint(red,144,154,254,170,253,205,171,188)
 paint(night,119,158,183,150,254,89,341,148,392,151,350,177,252,196,162,177)
 paint(blue,119,158,183,150,254,89,252,184)
 paint(slate,119,158,254,89,187,163)
 paint('#92b6c2',119,158,183,135,254,89,177,155)
 paint(ink,254,89,341,148,392,151,252,184)
 paint(blue,254,89,392,151,339,161)
 paint('#ffb964',119,158,252,184,392,151,354,169,252,191,160,172)
 paint(white,119,158,252,184,163,171)
 paint(wine,239,96,253,54,273,95,255,117)
 paint(red,239,96,253,54,255,117)
 paint(gold,246,79,253,54,260,78,253,89)
 paint(ivory,246,79,253,54,253,89)
 for(let i=0;i<43;i++){
  const x=rnd()*360+74,y=rnd()*274+116
  if(Math.abs(x-250)>91)disk('#ffcd79',x,y,1+rnd()*2)
 }
 flake(135,223,14,gold);flake(380,272,11);flake(90,291,5)
}
function bird(x,y,size,a,gull=false){
 local(x,y,size,a,()=>{
  const wing=gull?ivory:pearl,dark=gull?'#99b9c5':night,mid=gull?pearl:blue
  g.save()
  if(gull)g.scale(1,.74)
  paint(gull?ivory:dark,-37,-4,-72,-74,-154,-153,-40,-111,38,-22)
  paint(wing,-37,-4,-72,-74,-40,-111,38,-22)
  paint(white,-72,-74,-40,-111,-9,-48)
  paint(gull?ice:scarlet,-148,-132,-74,-82,-64,-65)
  paint(dark,-170,-151,-111,-116,-95,-89)
  g.restore()
  paint(mid,-83,16,-118,57,-225,90,-138,41)
  paint(dark,-225,90,-112,47,-118,57)
  paint(gull?sand:red,-169,97,-111,37,-47,20,-115,75)
  paint(dark,-89,7,8,-37,64,-32,94,-60,136,-47,149,-26,100,-8,67,29,5,45)
  paint(gull?white:slate,8,-37,64,-32,84,-15,9,4)
  paint(gull?ivory:mid,84,-15,100,-8,67,29,9,4)
  paint(gull?sand:ice,9,4,67,29,5,45)
  paint(gull?pearl:mid,-89,7,9,4,5,45)
  paint(gull?white:blue,64,-32,94,-60,136,-47,94,-39)
  paint(gull?ivory:night,136,-47,149,-26,100,-8,94,-39)
  paint(gold,143,-37,196,-43,149,-26)
  if(!gull){
   paint(red,37,-91,94,-60,121,-50,77,-47)
   paint(scarlet,37,-91,95,-57,77,-47)
   paint(wine,29,-64,77,-47,65,-36)
   paint(red,29,-64,77,-47,59,-46)
  }
  paint(wing,38,3,-54,75,-154,79,-206,56,-118,14,-29,-23)
  paint(sand,38,3,-54,75,-29,-23)
  paint(white,38,3,-54,29,-29,-23)
  paint(ivory,-54,29,-54,75,-118,14,-29,-23)
  paint(white,-118,14,-54,29,-138,55)
  paint(pearl,-138,55,-54,29,-54,75)
  paint(slate,-54,75,-226,95,-167,52,-138,55)
  paint(dark,-245,38,-118,14,-138,55)
  paint(gull?mid:red,-245,64,-138,43,-115,59)
  paint(dark,-236,88,-116,57,-85,67)
  paint(mid,-194,107,-103,67,-54,75)
 })
}
function friend(){
 sky(388);sun(293,208,130);ocean(388,331)
 bird(306,180,.81,-.08)
 bird(279,353,.68,-.1,true)
 strand(114,334,40);strand(160,317,17)
 flake(92,177,12);flake(141,138,6);flake(412,247,11)
}
function thousand(){
 sky(325);sun(294,187,116);ocean(325,104)
 paint(night,58,360,114,299,198,271,235,222,294,246,348,314,414,325,456,368,286,390,172,384)
 paint(blue,58,360,114,299,198,271,147,327)
 paint('#294c60',114,299,198,271,235,222,205,302)
 paint('#78949c',58,360,114,299,147,327)
 paint('#bfd2ce',58,360,114,299,102,326)
 paint('#425971',147,327,205,302,173,365,111,366)
 paint('#385978',205,302,235,222,263,320,243,363)
 paint('#8eb9c0',198,271,235,222,205,302)
 paint('#e2e4ce',235,222,294,246,265,274,205,302)
 paint('#fdf5d8',235,222,265,274,243,265,205,302)
 paint('#4c7388',205,302,265,274,243,363)
 paint('#7094a3',294,246,348,314,265,274)
 paint('#2e485a',265,274,348,314,286,351)
 paint('#21384b',265,274,286,351,243,363)
 paint('#365064',348,314,414,325,340,357)
 paint('#7b9fa6',414,325,456,368,340,357)
 paint(slate,243,363,340,357,286,390)
 paint('#203e57',111,366,173,365,243,363,286,390,172,384)
 paint('#628297',148,359,183,340,229,377,174,372)
 paint('#a8c1c3',148,359,183,340,196,353)
 paint('#1b3849',329,366,347,341,387,350,406,373)
 paint('#92a8ab',329,366,347,341,387,350)
 paint('#475e6d',387,350,406,373,372,371)
 paint('#dfefe0',66,378,202,385,320,396,221,394)
 paint('#a5c6ca',155,406,326,412,388,403,316,417)
 paint('#eaf5eb',304,391,385,380,441,377,402,384)
 // Wind-carved pine, made from stacked angular sheets.
 paint(ink,213,257,235,208,209,165,227,118,236,111,227,160,260,202,242,237)
 paint('#684747',216,252,241,205,219,161,233,129,226,160,260,202,242,237)
 paint(night,240,211,293,178,304,179,244,231)
 paint(night,231,200,183,191,156,168,185,183,224,184)
 function pine(x,y,s){
  local(x,y,s,0,()=>{
   paint('#11344a',-79,10,-54,-10,-28,-12,1,-33,35,-27,78,9,45,13,30,24,-25,17)
   paint('#26545b',-79,10,-54,-10,-28,-12,2,-32,31,5)
   paint('#427a78',-79,10,-54,-10,2,-32,-31,-3)
   paint('#81aba0',-79,10,-54,-10,-28,-12,-49,1)
   paint('#204356',2,-32,31,5,78,9,35,-27)
   paint('#5d9082',2,-32,35,-27,78,9)
   paint('#92b6a7',-28,-12,2,-32,35,-27,0,-24)
  })
 }
 pine(163,167,.92);pine(226,115,.92);pine(267,136,.69);pine(290,175,.73)
 local(382,219,.46,-.23,()=>{
  paint(wine,-55,-3,-127,-83,-42,-53,0,1)
  paint(red,-139,60,-33,-18,43,-20,99,-43,114,-19,155,-21,36,11,-46,7)
  paint(scarlet,-26,-14,-166,5,-65,-35,14,-11)
  paint(wine,24,-8,-111,32,-66,-32)
  paint(red,-111,32,-42,-4,-65,-35)
  paint(scarlet,39,-60,84,-33,57,-21)
 })
 flake(146,242,9);flake(365,128,11);strand(359,264,24);strand(342,278,11)
}
for(const scene of [first,rest,build,friend,thousand]){seed=391;scene();finish(scene.name)}
