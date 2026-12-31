// Every keepsake is the same folded object on a shelf, in the study and at sea.
const shoreObjects={
 geese:['一片雁羽','随雁同行','雁群往北飞去了。卷起的羽根里，夹着一小截红线。'],
 glass:['一面海镜','掠过镜海','迎光看，里面有片海。侧过来，又只剩下薄薄的一张纸。'],
 ticket:['旧船票','雨后纸船','背面有两排小字。上面那排是大人的字，下面那排只写了个歪歪的「海」。'],
 scale:['飞鱼鳞','贴海遇飞鱼','鳞片很轻，落在翅膀上，像一滴不肯滚下去的水。']
}
function foldKeepsake(key,root){
 const indigo=0x304b62,ivory=0xffedd0,pearl=0xb7dfdf
 if(key==='ticket'){
  const ridge=[0,.42,0],point=[-.88,.46,0],tail=[.88,.46,0]
  for(const s of [-1,1]){
   const a=[-.39,0,.16*s],b=[.39,0,.16*s],c=[0,.3,.31*s],e=[0,.82,0],f=[0,.12,.39*s]
   paper(root,[[0xf3dbb2,point,a,c],[0xe7c18f,a,c,b],[ivory,b,c,tail],[0xbf7050,point,c,ridge],[0xc4a575,ridge,c,tail],
    [0xfef4da,e,[-.42,.25,0],c],[0xdcb879,e,[.42,.25,0],c],[0xae3b2a,a,[0,.24,.32*s],b],
    [0xcd8b63,a,b,[0,-.07,0]]])
   for(let j=0;j<5;j++){
    const x=-.42+j*.039,y=.24-j*.009
    paper(root,[[indigo,[x,y,.183*s],[x+.017,y,.196*s],[x+.019,y+.071,.197*s]]])
   }
  }
  paper(root,[[0x7e593e,[-.39,0,.16],[.39,0,.16],[.39,0,-.16],[-.39,0,-.16]]])
 }else if(key==='geese'){
  const stem=u=>[-.67+1.27*u,.08+.25*u+.39*u*u,.02*sin(u*PI)]
  for(const s of [-1,1])for(let j=0;j<7;j++){
   const u=.12+j*.11,v=u+.11,p=stem(u),q=stem(v)
   const wing=w=>{
    const [x,y,z]=stem(w),d=.21*sin(PI*w)
    return [x+.14-s*.47*d,y+.09+s*.86*d,z-.071-Math.abs(d)*.39]
   }
   paper(root,[[s>0?ivory:0x8baab5,p,wing(u),q],[j>=5?indigo:s>0?0xc6d6d7:0x537183,q,wing(u),wing(v)]])
  }
  paper(root,[[0xb99268,stem(0),[-.46,.09,.033],stem(1)],[0xe45133,[-.47,.22,.05],[-.26,.09,.05],[-.47,.07,.07]]])
 }else{
  const mirror=key==='glass',c=[0,.51,.144]
  const point=j=>{const a=j*PI/6;return [(mirror?.51:.66)*cos(a),.51+.51*sin(a),0]}
  for(let j=0;j<12;j++){
   const a=point(j),b=point(j+1)
   const rim=p=>[p[0]*1.08,.51+(p[1]-.51)*1.08,-.08]
   paper(root,[[(mirror?[0x93b6ca,pearl,ivory,0x73a2b7]:[0x266d83,0x5d9f9b,0xade2d2,0x6ecdc8])[j%4],a,b,c],
    [j%2?0xd6ad72:0xb47e47,a,b,rim(b),rim(a)],[indigo,rim(a),rim(b),[0,.51,-.18]]])
  }
  if(mirror)paper(root,[[0xe24434,[-.37,.35,.11],[.29,.66,.18],[.13,.49,.19]]])
 }
}
function keptModel(key){
 return structureModel('keep-'+key)
}
function showcase(lot,key){
 if(!key||!shoreObjects[key])return
 const item=keptModel(key)
 const rack=lot.key==='cabinet'
 item.scale.setScalar(rack?.47:.91)
 item.position.set(0,rack?1.65:.47,rack?.04:.1)
 lot.model.add(item)
}
function displayPort(land,i){
 const here=hearth.displays[i]
 const key=shoreObjects[packState.key]?packState.key:here||hearth.keeps[0]||'geese'
 const known=hearth.keeps.includes(key),can=hasPlace(land,'cabinet')||!!hearth.stations[i]
 for(const [k,[title,tip]] of Object.entries(shoreObjects)){
  const have=hearth.keeps.includes(k)
  portPick(title,here===k?'此岛陈列':have?'已收下':tip,paperMark(k==='scale'?'fisher':k),key===k,
   ()=>{packState.key=k;drawPack()},k===here)
 }
 $('itemName').textContent=shoreObjects[key][0]
 $('rank').textContent=land?siteName(land):'海上拾遗'
 $('itemText').textContent=known?shoreObjects[key][2]:'在旅途中遇见后，可以放在岸上。'
 $('benefit').textContent=!known?shoreObjects[key][1]:!can?'请先建藏珍架或驿站':here===key?'已在此岛陈列':'可以在这里陈列'
 $('packNote').textContent='每座岛单独挑选。收回架子或驿站，会记住上次摆的东西。'
 portUse(here===key?'收起':'摆在此岛',()=>{
  if(!can||!known||land!==coast.reef)return
  portResult(commitHearth(h=>{
   if(h.displays[i]===key)delete h.displays[i]
   else h.displays[i]=key
  }),here===key?'已收起。':'已摆在'+siteName(land)+'。')
 },can&&known)
 yard.display=keptModel(key)
 showModel(yard.display,'structure')
}
function previousFinds(){
 for(const k of ['geese','glass','ticket','scale']){
  if((k==='scale'?journal.echoes.shoalFish:journal.found[k])&&!hearth.keeps.includes(k))hearth.keeps.push(k)
 }
}
// No more than half a bundle comes from chance sightings. There is no penalty for missing one.
function findThread(key){
 if(!['geese','glass','ticket','scale'].includes(key))return ''
 if(!hearth.keeps.includes(key))hearth.keeps.push(key)
 if(key==='scale')return ''
 if(key==='ticket')keepScrap('ticket')
 if(hearth.home<0||hearth.gifts>=2||ropeValue()>=8000)return ''
 hearth.gifts++
 return ropeValue()>=8000?'　·　红线成束':'　·　红线 '+Math.floor(ropeValue()/80)+'%'
}
