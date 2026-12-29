// A level, fast skim over open water readies up to two real bounces.
// Each contact has its own velocity and moving-wave intersection.
let skimCharge=0
function skimming(){
 return !boundToCoast()&&!shorelineSupply()&&!guide&&pos.y<2.85&&speed>=24&&Math.abs(tilt)<=.16
}
function chargeSkim(dt){
 const last=skimCharge
 skimCharge=skimming()?min(1,skimCharge+dt/.8):0
 if(last<1&&skimCharge===1&&!journal.skips&&t>lineEnd){
  showLine(isTouch()?'投石打水漂　·　每跳添一石':'空格打水漂　·　每跳添一石',2.7)
 }
}
function bounceAt(fall,clock){
 const {o,v}=fall,p=o.position
 splashAt(p)
 fall.left=0
 fall.amount++
 fall.skips--
 const k=fall.skips
 const slide=k?.85:.78
 v.x*=slide;v.z*=slide;v.y=k?5.97:4.83
 p.y=max(p.y+.095,.12)
 const over=u=>p.y+u*(v.y-7*u)>max(0,swell(p.x+u*v.x,p.z+u*v.z,clock+u))
 const end=(v.y+Math.sqrt(v.y*v.y+28*p.y))/14
 let lo=0
 for(let hi=.025;hi<end+.025;hi+=.025){
  if(!over(hi)){
   for(let i=0;i<11;i++){
    const mid=(lo+hi)*.5
    if(over(mid))lo=mid
    else hi=mid
   }
   fall.left=hi
   break
  }
  lo=hi
 }
 if(fall.left<.12){
  // On a steep incoming crest, let the stone deflect up the wave face.
  p.y=1.25
  let a=0,b=(v.y+Math.sqrt(v.y*v.y+28*p.y))/14
  for(let i=0;i<13;i++){
   const m=(a+b)/2
   if(over(m))a=m
   else b=m
  }
  fall.left=b
 }
 o.scale.multiplyScalar(1.15)
 o.material.color.setHex(k?0xdfbc6e:0xffdc8b)
}
function requestApproach(kind){
 const f=[...falls].reverse().find(v=>v.source==='player')
 if(!f)return false
 const cancel=f.coastAction===kind
 for(const v of falls)v.coastAction=null
 f.coastAction=cancel?null:kind
 showLine(cancel?'已取消':kind==='rest'?'成礁时落地　·　再按一次取消':'成礁时环飞　·　再按一次取消',2.3)
 return true
}
function finishThrow(fall,land){
 if(fall.skipped){
  journal.skips+=fall.skipped
  markJournal()
  if(!fall.coastAction)showLine('打水漂　·　多添 '+fall.skipped+' 石',2)
 }
 if(!fall.coastAction||boundToCoast()||!flying||paused)return
 if(metersTo(pos,land)>approachOf(land)+22){
  goal=land;guide=true
  showLine('落点已标记　·　靠近后可落地或绕岛',2.9)
  return
 }
 if(fall.coastAction==='rest')landOrFly(land)
 else circleIsland(land)
}
function supplyMeter(){
 const canSkip=skimCharge>=1&&skimming()&&pebble.visible
 const hud=$('stoneHUD')
 hud.classList.toggle('skip',canSkip)
 const amount=skimCharge>0?skimCharge:carryCount()<capacity()&&low>0?min(1,low):0
 $('stonePower').hidden=amount<=0
 if(amount>0)$('stonePower').style.transform='scaleX('+amount.toFixed(3)+')'
 return canSkip
}
