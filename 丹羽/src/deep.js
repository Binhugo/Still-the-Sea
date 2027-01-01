// Phase offsets, never unbounded world coordinates, enter the shader.
function depthOrigin(){
 const o=shelf.root.position,i=roadNumber(pos.x-o.x)
 const col=uniforms.trench.value
 const datum=-896+209*sin(i*731.9)
 col.set(i*deepSpacing+o.x,roadAngle(-o.z,i),bankAngle(-o.z,i),(datum+o.z)%694)
}
// Local bathymetric ink uses the very same centre line as the water.
// Plot it underneath a travelled route, with no numbered POIs or event pins.
function chartDepth(track,X,Z,w,h,scale){
 if(chartView.mode==='all'||scale<.115)return
 const root=shelf.root.position
 const gx=chartView.x-root.x,gz=chartView.z-root.z
 const limit=.5*w/scale,low=gz-(h*.5+23)/scale,high=gz+(h*.5+36)/scale
 const left=Math.ceil((gx-limit-368)/deepSpacing),right=Math.floor((gx+limit+368)/deepSpacing)
 for(let i=left;i<=right;i++){
  const curve=[]
  const n=min(124,max(16,Math.ceil((high-low)/28)))
  for(let j=0;j<=n;j++){
   const z=low+j*(high-low)/n
   curve.push([X(root.x+seaRoad(z,i)),Z(root.z+z)])
  }
  if(curve.every(a=>a[0]<-179*scale)||curve.every(a=>a[0]>w+117*scale))continue
  const path=(dx,reverse=false)=>{
   let line=''
   for(let j=0;j<curve.length;j++){
    const [x,y]=curve[reverse?curve.length-j-1:j]
    line+=' '+(x+dx*scale).toFixed(1)+','+y.toFixed(1)
   }
   return line
  }
  let ink='<g data-depth="'+i+'" pointer-events="none">'
  for(const [u,v,c] of [[-106,-51,'#469c9a21'],[-51,-15,'#5eafa939'],[-15,0,'#9edac74a'],[0,44,'#020e27a5'],[44,93,'#03152e70'],[93,174,'#02153135']]){
   ink+='<path d="M'+path(u)+path(v,true)+'Z" fill="'+c+'"/>'
  }
  ink+='<path d="M'+path(0)+'" fill="none" stroke="#a5e5dc" stroke-opacity=".74" stroke-width="1.3"/>'
  for(const d of [-38,62])ink+='<path d="M'+path(d)+'" fill="none" stroke="#86c3cb" stroke-opacity=".35" stroke-width=".85"/>'
  const mid=farWind(i*deepSpacing,gz).centre
  for(let z=mid-694*Math.ceil((mid-low)/694);z<=high;z+=694){
   const a=roadHeading(z,i)
   const x=X(root.x+seaRoad(z,i)+12/cos(a)),y=Z(root.z+z)
   if(x<16||y<15||x>w-16||y>h-15)continue
   ink+='<g transform="translate('+x+' '+y+') rotate('+(-a*180/PI)+')"><path d="M-6 14 Q-2 4 -5 -9 M-1 8 Q3 1 1 -12 M4 12 Q8 3 6 -6" stroke="#c4ebe7" stroke-width="1.5" stroke-linecap="round" fill="none"/></g>'
  }
  track.push(ink+'</g>')
 }
}
