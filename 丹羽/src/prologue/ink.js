// Paper, light and ink. Layout units 1600 by 900.
const PI=Math.PI,TAU=PI*2,{sin,cos,pow,abs,max,min,sqrt,floor}=Math
const sat=x=>max(0,min(1,x)), smooth=x=>(x=sat(x),x*x*(3-2*x))
const S=(a,b,t)=>smooth((t-a)/(b-a)),L=(a,b,t)=>a+(b-a)*t,
pulse=(a,b,c,t)=>S(a,b,t)*(1-S(b,c,t))
const ch=(a,b,x)=>Math.round(L(a,b,sat(x)))
function ink(a,b,k){
 const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16)
 return '#'+(16777216+65536*ch(x>>16,y>>16,k)+256*ch((x>>8)&255,(y>>8)&255,k)+ch(x&255,y&255,k)).toString(16).slice(1)
}
const dice=n=>{let a=Math.sin(n*172.7401+63.12)*37613.219;return a-floor(a)}
const fract=x=>x-floor(x)
function stops(g,s){s.forEach((v,i)=>typeof v==='string'?g.addColorStop(i/(s.length-1),v):g.addColorStop(...v));return g}
const grad=(x,y,X,Y,...s)=>stops(c.createLinearGradient(x,y,X,Y),s)
const halo=(x,y,r,...s)=>stops(c.createRadialGradient(x,y,0,x,y,r),s)
function box(color,x=0,y=0,w=1600,h=900){c.fillStyle=color;c.fillRect(x,y,w,h)}
function tr(x,y,angle=0,s=1,sy=s){c.save();c.translate(x,y);if(angle)c.rotate(angle);c.scale(s,sy)}
function op(a){c.save();c.globalAlpha*=sat(a)}
function end(){c.restore()}
function ellipse(f,x,y,rx,ry=rx,a=0){c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fillStyle=f;c.fill()}
function circleStroke(col,w,x,y,r){c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function path(f,d){c.fillStyle=f;c.fill(new Path2D(d))}
function pen(f,w,d){c.strokeStyle=f;c.lineWidth=w;c.stroke(new Path2D(d))}
function poly(f,...coords){c.beginPath();c.moveTo(coords[0],coords[1]);for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);c.closePath();c.fillStyle=f;c.fill()}
function line(f,w,...coords){c.beginPath();c.moveTo(coords[0],coords[1]);for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);c.strokeStyle=f;c.lineWidth=w;c.stroke()}
function label(str,x,y,size,font='STKaiti',color='#fffcf0',spacing=0,align='center'){
 c.save();c.textBaseline='middle';c.fillStyle=color;c.font=size+'px "'+font+'"'
 if(!spacing){c.textAlign=align;c.fillText(str,x,y)}else{
  c.textAlign='left'
  const widths=Array.from(str,k=>c.measureText(k).width)
  let u=x-(align==='center'?.5:align==='right'?1:0)*(widths.reduce((s,k)=>s+k,0)+(widths.length-1)*spacing)
  Array.from(str).forEach((k,i)=>{c.fillText(k,u,y);u+=widths[i]+spacing})
 }
 c.restore()
}
function motes(t,n=100,strength=1,drift=1){
 for(let i=0;i<n;i++){
  let x=1660*fract(dice(i*4.435)+drift*.0032*t*(1+dice(i*3.4)))-30
  let y=960*fract(dice(i+1234)-(.005+dice(i+3)*.028)*t)-30
  let r=.65+pow(dice(i*.89),5)*4
  op((.1+.18*(1+cos(i*.47+t*.9)))*strength)
  ellipse('#ecf9f5',x+24*sin(i+t*.54),y,r*.78,r,.35);end()
 }
}
let paperTile
function finish(t){
 // Keep grain fixed in screen space like paper fibres laid over ink.
 if(!paperTile){
  const tex=makeCanvas(384,384),k=tex.getContext('2d'),d=k.createImageData(384,384)
  let seed=25
  function rand(){seed=Math.imul(48271,seed)>>>0;return seed/4294967296}
  for(let i=0;i<d.data.length;i+=4){
   let col=rand()>.5?255:0
   d.data[i]=d.data[i+1]=d.data[i+2]=col
   d.data[i+3]=rand()*11
  }
  k.putImageData(d,0,0)
  for(let i=0;i<780;i++){
   k.beginPath();let x=rand()*384,y=rand()*384
   k.moveTo(x,y);k.lineTo(x+rand()*9-3,y+rand()*4-2)
   k.lineWidth=.42;k.strokeStyle=i%2?'#fff5db14':'#10273511';k.stroke()
  }
  paperTile=tex
 }
 op(1-S(63,64.09,t))
 box(halo(800,447,973,'#020d1800',[.51,'#02112305'],[.85,'#00152831'],'#000e224f'))
 c.save()
 c.resetTransform()
 for(let i=0;i<canvas.width;i+=384)for(let j=0;j<canvas.height;j+=384)c.drawImage(paperTile,i,j)
 c.restore()
 end()
 const vis=S(0,1.05,t)
 if(vis<1){op(1-vis);box('#061422');end()}
}
function bird(x,y,a,scale,beat,color,view='side'){
 tr(x,y,a,scale);drawCrane(c,beat,color,view);end()
}
function sunbeam(x,spread,T,k=1){
 op(k)
 poly(grad(0,0,0,900,'#f3fff969','#effffe00'),x,0,x+spread,0,x+spread*2+T,900,x+T,900)
 end()
}
function flash(t,at,span,color='#fffced'){
 let a=pulse(at-.065,at,at+span,t)
 if(a){op(a);box(color);end()}
}
