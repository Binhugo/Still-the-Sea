// Paper ocean liner, 1000 units from transom to stem. The caller owns
// placement, roll, haze and the water mask. The origin is on the waterline.
function drawLiner(ctx,time,night=0,lights=1){
 const t=Number.isFinite(time)?time:0
 const dusk=Math.max(0,Math.min(1,night)),electric=Math.max(0,Math.min(1,lights))
 const blend=(a,b,u)=>{
  const channel=k=>Math.round(((a>>k)&255)*(1-u)+((b>>k)&255)*u)
  return 'rgb('+channel(16)+','+channel(8)+','+channel(0)+')'
 }
 const ink=(a,b)=>blend(a,b,dusk)
 const snow=ink(0xfffdf1,0x9cb8c5),paper=ink(0xe5edef,0x6c879e),edge=ink(0xcddde1,0x516a83)
 const shade=ink(0x9fbac3,0x374e66),steel=ink(0x71939f,0x2a4057),strut=ink(0x4f6c7d,0x1b3148)
 const dark=ink(0x263e55,0x112035),deep=ink(0x172c43,0x091528),black=ink(0x102136,0x06101f)
 const sky=ink(0xc2e0dc,0x506e84),blue=ink(0x7095a7,0x284158),glass=ink(0x39576d,0x172940)
 const trim=ink(0xe2cca1,0x847f70),boat=ink(0xc99e71,0x655e54),keel=ink(0x526f7c,0x283f53)
 const lamp=(v)=>blend(0xb9cdd1,0xffe9b1,v)
 const glow=lamp(dusk)
 const poly=(fill,...p)=>{
  ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1])
  ctx.closePath();ctx.fill()
 }
 const line=(color,width,...p)=>{
  ctx.strokeStyle=color;ctx.lineWidth=width
  ctx.beginPath();ctx.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1])
  ctx.stroke()
 }
 const rect=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 const rail=(x,end,y,h=4,b=y)=>{
  line(paper,.86,x,y+h,end,b+h)
  line(shade,.48,x,y+h*.46,end,b+h*.46)
  const count=Math.ceil((end-x)/8.3)
  for(let i=0;i<=count;i++){
   const q=i/count,px=x+(end-x)*q,py=y+(b-y)*q
   line(edge,.62,px,py,px,py+h)
  }
 }
 // Stable cabin occupancy. A few banks of lights fade separately as the
 // power fails, without per-frame randomness or flashes across the ship.
 const cabin=(index,x,y,w,h,day,rate=.56)=>{
  let seed=Math.imul(index+31271,0x9e3779b1)
  seed=Math.imul(seed^(seed>>>16),0x7feb352d)
  const occ=(seed>>>0)/4294967296
  const v=(seed>>>16)&15
  const group=(index>>2)&7
  const u=electric*(1+group*.62)-group*.62
  const level=Math.min(1,Math.max(0,u))*dusk
  const on=occ<rate&&level>0
  rect(day,x,y,w,h)
  if(on){
   const lum=(.55+v*.026)*level*(.963+.037*Math.cos(t*.74+v*2.41))
   const alpha=ctx.globalAlpha
   ctx.globalAlpha=alpha*lum
   rect(v%3?glow:v===0?paper:'#d3eff0',x,y,w,h)
   ctx.globalAlpha=alpha
  }
 }
 ctx.save();ctx.scale(1,-1)
 ctx.lineCap='butt';ctx.lineJoin='miter'

 // Raked transom, underwater bulb and the facets of the flared bow.
 poly(deep,-500,66,-283,64,310,65,500,84,466,20,451,0,455,-19,467,-27,466,-39,436,-49,264,-54,-345,-54,-390,-44,-437,-16,-447,0,-482,23)
 poly(black,-447,0,451,0,455,-19,467,-27,466,-39,436,-49,264,-54,-345,-54,-390,-44,-437,-16)
 poly(dark,-447,0,-268,-28,-169,0,390,-1,264,-54,-345,-54,-390,-44,-437,-16)
 poly(keel,-441,-6,-132,-10,-191,-31,-344,-45,-395,-39)
 poly(deep,-283,-54,82,-22,443,-4,263,-54)
 poly(strut,451,0,455,-19,467,-27,466,-39,421,-44,298,-47)
 poly(dark,-500,66,85,70,320,69,500,84,466,20,451,0,-447,0,-482,23)
 poly(glass,-500,66,-282,64,-451,5,-482,23)
 poly(strut,-500,66,-337,64,-476,37)
 poly(deep,-482,23,-252,54,85,70,141,1,-447,0)
 poly(dark,-320,24,213,66,383,60,266,0,156,0)
 poly(glass,60,0,171,26,500,84,466,20,451,0)
 poly(strut,312,0,500,84,466,20,451,0)
 poly(steel,417,0,500,84,466,20,451,0)
 poly(blue,465,23,500,84,485,60)
 poly(black,-482,23,-447,0,-213,0,-323,10)
 poly(keel,-450,2,-160,1,195,1,455,6,451,0,195,-3,-160,-3,-447,-2)
 poly(trim,-490,42,-337,40,248,41,427,52,486,62,485,60,429,50,248,39,-337,38,-489,40)
 poly(edge,-497,61,-344,57,258,57,476,76,500,84,498,78,479,72,260,54,-344,54,-496,58)
 for(let row=0;row<2;row++){
  for(let j=0;j<76;j++){
   const x=-425+j*10.6+(row?4.8:0)
   if((j+row*2)%17===0||Math.abs(x+205)<13||Math.abs(x-183)<8||(row&&x>309))continue
   const y=(row?29:17)+Math.pow(Math.abs(x)/450,4)*3.2
   cabin(900+row*100+j,x,y,3.3,2.6,shade,.36)
  }
 }
 for(const [x,y] of [[-212,15],[-201,15],[180,15]]){
  rect(black,x,y,7,18);rect(steel,x+1.4,y+.5,5,16.6);rect(dark,x+2,y+10,3.8,4.4)
 }
 // Chain pocket, individual hawse holes and a short ladder on the stem.
 poly(deep,428,40,450,45,443,32,432,30)
 poly(blue,428,40,450,45,441,42,432,30)
 line(steel,1.4,440,40,438,32)
 line(steel,1.4,433,36,438,32,443,37)
 for(let i=0;i<5;i++)rect(edge,447+i*.94,4+i*2.3,i%2?2.4:5,.78)
 for(let i=0;i<7;i++)rect(deep,395+i*8.2,55+i*.9,5,3.3)
 // A seam-shaped wing, embossed on the forward hull.
 poly(paper,311,38,337,33,366,42,345,30,335,23,330,30)
 poly(shade,311,38,335,30,335,23,330,30)
 poly(sky,335,23,337,33,366,42,345,30)

 // Open ends of the promenade, then the inhabited decks.
 poly(paper,-500,66,-355,68,321,70,500,84,498,79,289,60,-355,59,-498,61)
 poly(shade,-500,66,-373,68,-417,60,-498,61)
 rail(-498,-399,66,4,68);rail(336,494,71,4.2,84)
 line(strut,1.25,484,84,484,101);line(paper,.6,483.9,89,483.9,101)
 poly(edge,484,101,469,98,484,95)
 for(const x of [357,374,389,433,449])rect(steel,x,70+(x-335)*.09,6,3)
 line(strut,1.5,-493,66,-493,88)
 poly(sky,-493,88,-499,87,-497,84,-499,81,-493,81)
 poly(paper,-467,68,-450,85,331,85,345,69,319,58,-423,57)
 poly(shade,-469,68,-443,86,-408,83,-423,58)
 poly(strut,-410,61,-410,82,272,82,282,61)
 rect(black,-401,63,654,14)
 // Suspended lifeboats and triangular davits.
 for(let j=0;j<14;j++){
  const x=-399+j*45.6+(j>=7?25:0)
  poly(shade,x,61,x+4,81,x+6,81,x+4,61)
  poly(edge,x+5,65,x+9,79,x+33,79,x+39,68,x+32,62,x+11,62)
  poly(boat,x+4,70,x+39,70,x+32,62,x+11,62)
  poly(trim,x+4,70,x+39,70,x+11,66)
  poly(snow,x+7,71,x+12,77,x+31,77,x+38,71)
  rect(glass,x+13,72,18,3)
  for(let k=0;k<3;k++)rect(edge,x+16+6*k,72,.9,3)
  poly(shade,x+34,80,x+37,80,x+43,61,x+41,61)
 }
 poly(edge,-80,61,-73,81,-59,81,-53,61)
 for(let k=0;k<7;k++)rect(glass,279+7*k,66,4.1,10)
 line(snow,1.6,-461,82,337,82)
 poly(paper,-458,82,-386,153,364,153,317,80)
 poly(steel,-452,92,-395,145,-345,145,-345,86)
 poly(shade,-455,82,-389,150,-276,150,-372,82)
 poly(edge,241,82,185,151,293,151,339,82)
 poly(shade,268,82,316,135,350,129,318,82)
 // Long glass galleries. Slanted cuts through the glass follow folds in
 // the larger sheets, while each bank of cabins keeps its own light rhythm.
 for(let k=0;k<5;k++){
  const y=84+12.6*k,x=-459+14.5*k,b=323+7*k
  const blocks=[[x,-346],[-335,-163],[-152,34],[57,218],[231,b]]
  for(let m=0;m<blocks.length;m++){
   const [left,right]=blocks[m],width=right-left
   rect(steel,left,y,width,9.5)
   const n=Math.floor(width/10.6),w=width/n
   for(let j=0;j<n;j++){
    const ix=left+j*w
    cabin(100*k+m*24+j,ix+.6,y+2.5,w-1.5,6.5,(j+m)%5?glass:strut)
    rect(edge,ix,y,1.28,9.8)
   }
   rect(edge,left,y+2,width,.8)
   rect(shade,left,y+8.8,width,.83)
  }
  poly(paper,x-10,y+11.2,x+20,y+11.2,x+17,y+8,x-9,y+8)
  rail(x-8,x+8,y+11.1,3.8)
  poly(snow,x-12,y+7.7,b+4,y+7.7,b+5,y+10.4,x-12,y+10.4)
  poly(shade,b-8,y+7.7,b+4,y+7.7,b+5,y+10.4,b-12,y+10.4)
 }
 poly(edge,31,82,42,145,66,145,55,82)
 poly(glass,36,82,47,145,61,145,50,82)
 for(let i=0;i<5;i++)line(steel,1.1,38+2*i,91+i*12.5,52+2*i,91+i*12.5)
 poly(sky,39,82,46,116,47,88)
 poly('rgba(216,244,245,.16)',-294,82,-224,146,-196,146,-275,82)
 poly('rgba(216,244,245,.12)',110,82,163,146,211,146,138,82)
 poly('rgba(216,244,245,.18)',240,82,289,146,307,146,252,82)

 // Overhanging bridge with a band of sloped, tinted windshields.
 poly(shade,-408,145,353,145,389,158,278,160,-408,150)
 poly(snow,-415,151,387,160,377,151,318,146,-415,146)
 poly(paper,-391,151,-376,165,301,169,381,168,370,154)
 poly(glass,-389,153,-379,162,296,165,378,167,369,155)
 for(let j=0;j<43;j++){
  const x=-370+15.4*j
  cabin(1200+j,x,154+(x+370)*.003,12,7,steel,.66)
 }
 poly(blue,304,155,320,166,360,166,339,155)
 for(let i=0;i<7;i++)line(edge,1.35,306+10*i,154,312+10*i,167)
 poly(snow,-383,165,385,169,381,165,-385,162)
 rail(-384,-244,165,4);rail(-49,60,167,4);rail(223,307,168,4)
 poly(shade,-318,165,-288,177,-204,177,-177,166)
 rect(glass,-288,168,81,5)
 poly(edge,-298,177,-207,177,-200,175,-304,175)
 for(const x of [-374,-355,-342,-327,-10,9,27,235,251,269,293]){
  rect(steel,x,x<0?165:168,6,5);rect(paper,x,x<0?169:172,6,1.5)
 }
 // Observation lounge and its forward sun shield.
 poly(paper,48,167,79,183,186,183,204,179,210,167)
 poly(steel,68,170,82,180,203,180,202,170)
 poly(sky,133,170,151,180,173,180,150,170)
 for(let i=0;i<10;i++)line(edge,1.1,93+11.5*i,170,96+11.5*i,180)
 poly(snow,71,183,212,183,207,180,68,180)

 function dome(x,y,s){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s)
  rect(strut,-5,0,10,13)
  poly(edge,-11,9,-14,17,-10,26,-3,30,6,29,13,22,13,14,9,9)
  poly(snow,-14,17,-10,26,-3,30,6,29,-3,17)
  poly(shade,6,29,13,22,13,14,9,9,1,12)
  poly(paper,6,29,-3,17,1,12,13,22)
  poly(steel,-11,9,-14,17,9,9)
  ctx.restore()
 }
 dome(-259,177,.81);dome(-76,166,.89);dome(124,183,.87);dome(172,183,.64)
 // Service masts and fine stays. Kept inside the profile for easy masking.
 function mast(x,y,s){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s)
  line(steel,.8,-63,0,-12,47,41,0)
  poly(paper,-14,0,-12,64,2,0)
  poly(steel,-7,0,-12,64,2,0)
  line(strut,1.15,-12,38,-12,81)
  line(edge,1.4,-21,38,4,38,4,45)
  rect(steel,-18,53,15,2.5);rect(snow,-23,56,24,2)
  line(shade,.85,-16,70,-7,70)
  for(const px of [-21,3,-16])line(strut,.8,px,38,px,47)
  rect(electric>.3?glow:steel,-13.1,80,2.2,2.1)
  ctx.restore()
 }
 mast(-301,176,.51);mast(256,168,1)
 // A folded funnel with the same small wing insignia as the bow.
 rect(deep,-193,230,15,11);rect(dark,-174,227,14,17)
 poly(strut,-158,235,-158,245,-144,243,-144,230)
 poly(dark,-186,166,-209,239,-151,236,-121,222,-90,166)
 poly(glass,-177,166,-209,239,-189,232,-145,166)
 poly(blue,-209,239,-151,236,-121,222,-188,227)
 poly(steel,-141,166,-186,227,-121,222,-90,166)
 poly(dark,-115,166,-121,222,-90,166)
 poly(edge,-202,219,-122,212,-110,193,-192,193)
 poly(shade,-202,219,-179,217,-156,193,-192,193)
 poly(glass,-182,211,-162,206,-140,213,-156,204,-163,198,-167,204)
 for(let j=0;j<4;j++)line(deep,2,-160+j,188-j*4,-131+j,188-j*4)
 poly(edge,-211,166,-190,173,-98,173,-76,166)
 poly(snow,-211,166,-190,173,-128,173,-172,166)
 ctx.restore()
}
