// A remembered shoal has no island number, building slots or achievement.
// Keep its bearing separate from all user-made ports and delivery routes.
function visitedSeas(){
 return ocean.known.map(([i,j])=>seaPatch(i,j)).filter(Boolean)
}
function mapTide(track,X,Z,w,h,scale){
 const records=visitedSeas(),same=seaMoment.way?.key
 const layer=chartView.sand=[]
 let nearest=null,best=Infinity
 for(const q of records){
  const x=X(q.x),y=Z(q.z),d=metersTo(q,pos)
  if(d<best){best=d;nearest=q}
  if(x< -60*scale-30||x>w+60*scale+30||y< -60*scale-30||y>h+60*scale+30)continue
  layer.push({q,x,y,delta:d})
  const ink=q.kind===2?'#abbdae':q.kind===1?'#8dafc4':'#f2ddab'
  const radius=max(8,min(62,39*scale))
  const chosen=chartView.sea?.key===q.key||same===q.key
  const at=(a,b)=>'translate('+a.toFixed(1)+' '+b.toFixed(1)+')'
  track.push('<g data-sea="'+q.key+'" transform="'+at(x,y)+'">')
  if(scale>.29&&layer.length<=12){
   const level=tidalLevel()
   const section=(depth)=>{
    let d=''
    const step=q.kind===2?2.35:1.5,actual=seaMoment.near?.key===q.key?seaMoment.near:null
    for(let v=-33;v<=33;v+=step){
     let from=null
     for(let u=-59;u<=61;u+=step){
      const land=actual?floorAtPatch(actual,q.x+u*q.ca-v*q.sa,q.z+u*q.sa+v*q.ca):patchProfile(q,u,v)
      if(u<59&&land>depth){if(from==null)from=u}
      else if(from!=null){
       const width=(scale*(u-from)).toFixed(1)
       d+='M'+(scale*from).toFixed(1)+' '+(scale*v).toFixed(1)+'h'+width+'v'+(scale*step+.16).toFixed(1)+'h-'+width+'Z'
       from=null
      }
     }
    }
    return d
   }
   track.push('<g transform="rotate('+(q.angle*180/PI)+')"><path d="'+section(-.15)+'" fill="#8ed7dd" opacity=".19"/><path d="'+section(level+.13)+'" fill="'+ink+'" opacity=".65"/></g>')
  }else{
   track.push('<path d="M-9 2L-1 -5 10 0 1 4 -9 2M-7 7Q-2 4 6 6" stroke="'+ink+'" fill="none"/>')
  }
  const label=scale>.06||chosen||records.length<6
  if(label){
   const dy=y<72?radius*.6+22:-radius*.6-17
   track.push('<g transform="'+at(0,dy)+'"><rect x="-22" y="-12" width="44" height="23" rx="10" fill="#0a2638" opacity=".84" stroke="'+ink+'" stroke-opacity="'+(chosen?1:.35)+'"/><text text-anchor="middle" y="4" style="fill:'+ink+';font-size:13px">'+q.name+'</text></g>')
   layer.at(-1).tag=y+dy
  }
  track.push('</g>')
 }
 const pin=$('markTide')
 const current=chartView.sea||nearest
 pin.hidden=!current||!!mail
 if(current&&!mail){
  pin.textContent=(same===current.key?'收起':'指向')+current.name
  pin.title=tidalPhase()+' · '+distanceText(metersTo(current,pos))
  chartView.nearestSea=current
 }
 const home=namedHome()
 if(home&&chartView.mode==='local'){
  const dx=X(home.x)-w/2,dz=Z(home.z)-h/2,f=max(Math.abs(dx)/(w/2-28),Math.abs(dz)/max(14,h/2-49))
  if(f>1)track.push('<g transform="translate('+(w/2+dx/f)+' '+(h/2+dz/f)+')"><circle r="12" fill="#3a2932" stroke="#ffbda3"/><text y="4" text-anchor="middle" style="fill:#ffcab4;font-size:13px">家</text></g>')
 }
}
function tapWater(x,y,closest){
 for(const v of chartView.sand||[]){
  const d=Math.hypot(x-v.x,y-v.y),tag=Math.abs(x-v.x)<24&&Math.abs(y-v.tag)<13
  if(tag||d<min(closest,max(14,chartView.scale*37))){
   chartView.sea=v.q;return
  }
 }
 chartView.sea=null
}
$('markTide').onclick=()=>{
 const target=chartView.nearestSea
 if(!target||mail)return
 guide=false;endBreeze()
 seaMoment.way=seaMoment.way?.key===target.key?null:target
 closePanel()
 msg.textContent=seaMoment.way?'循着方向，回到'+target.name:'航标已收起'
}
function bearingSea(){
 const q=seaMoment.way
 if(!q)return
 if(guide||mail||windTrip.to||metersTo(pos,q)<32){seaMoment.way=null;return}
 return q
}
