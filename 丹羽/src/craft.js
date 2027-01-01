// Craft a permanent tool with drift materials, or buy one with shells.
Object.assign(patterns,{
 splitter:[['#517483','7,86 49,47 37,101'],['#a2c3c5','57,38 61,92 80,104'],['#d9b96f','77,43 92,88 121,81'],['#ecead6','42,42 65,12 91,37 61,58'],['#a88355','65,12 91,37 61,58']],
 foundation:[['#4f686e','8,86 50,64 109,72 122,91 50,110'],['#748684','21,53 72,30 101,52 108,86 56,96 26,72'],['#eee1c1','21,53 63,68 101,52 72,30'],['#e1ab69','60,11 69,5 71,77 56,84']],
 bell:[['#91aca8','43,22 74,22 93,69 32,69'],['#485e68','74,22 89,28 101,68 93,69'],['#f0cf8f','24,68 108,68 99,78 19,78'],['#9c5338','66,77 75,90 55,105 51,90'],['#dcc393','48,22 57,8 70,8 78,22']],
 vaneWing:[['#495975','15,99 70,37 119,11 85,68 45,76'],['#eaf2e6','76,16 105,18 20,97 30,53'],['#88a3aa','67,23 56,43 38,50 31,42'],['#ebc895','16,104 107,18 28,104']]
})
function makeTool(id){
 const s=toolshed[id],q=s?.part
 if(!q||journal.levels[id]||journal.cargo[q]<s.take||journal.shells<s.fee)return false
 journal.cargo[q]-=s.take;journal.shells-=s.fee
 journal.levels[id]=1
 return equipGear(id)
}
function artisan(key,item){
 const q=item.part,own=journal.levels[key],active=key===journal.tool
 $('rank').textContent=own?(active?'随身':'已制'):'可制'
 $('benefit').textContent=q+' '+journal.cargo[q]+' / '+item.take+'　·　另需 '+item.fee+' 贝'
 if(own)smallButton(active?'卸下':'携带',()=>{equipGear(active?null:key);drawPack()},$('applyRow'),'wear')
 else{
  const b=smallButton('制成并携带',()=>{if(makeTool(key))drawPack()},$('applyRow'),'wear')
  b.disabled=journal.cargo[q]<item.take||journal.shells<item.fee
  tradeButton('直接换取',item.cost[0],()=>buyGear(key))
 }
 $('packNote').textContent='行囊　'+Object.entries(journal.cargo).map(([name,n])=>name+' '+n).join('　')
}
function collectWork(data){
 const s=data?.stay
 if(!s||!['gull','swift'].includes(s.kind)||!data?.bonds?.[s.kind]||s.kind===data?.friend||!Number.isSafeInteger(s.id)||s.id<0)return null
 return {kind:s.kind,id:s.id,...(['青鳞','松枝','风羽','星砂'].includes(s.last)?{last:s.last}:{}),age:Number.isFinite(s.age)?min(23999,max(0,s.age)):0}
}
function assignWork(key){
 if(!['gull','swift'].includes(key))return false
 if(journal.stay?.kind===key){journal.stay=null;markJournal();return true}
 if(!onMadeLand()||!journal.bonds[key]||journal.stay)return false
 if(key===journal.friend){journal.friend=null;refreshFriend()}
 journal.stay={kind:key,id:isles.indexOf(coast.reef),age:0}
 markJournal();return true
}
function workButtons(key){
 const s=journal.stay
 if(!journal.bonds[key])return
 const on=s?.kind===key
 const task=key==='gull'?'每 14 秒向这座岛添三石':'每 24 秒拾回一份制作用料'
 if(on){
  const who=isles[s.id]
  $('rank').textContent='留守'+(who?'　'+siteName(who):'')
  $('benefit').textContent=task
  $('packNote').textContent='可随时唤回。远行期间照常工作，暂停时歇息。'
 }else if(onMadeLand()&&!s)$('packNote').textContent='可请它留下，'+task+'。'
 else if(s)$('packNote').textContent='已有一位伙伴在岛上。可召回后再安排。'
 else $('packNote').textContent='降落后可以请它留守，'+task+'。'
 if(on||onMadeLand()&&!s)smallButton(on?'结束留守':'留守本岛',()=>{assignWork(key);drawPack()},$('applyRow'),'wear')
}
const worker=group(scene),harvesters={}
function keepWatch(dt){
 worker.visible=false
 swiftGift.visible=false
 const s=journal.stay
 if(!s||!flying||!isles[s.id])return
 const target=isles[s.id],gull=s.kind==='gull',period=gull?14000:24000
 s.age+=dt*1000
 if(target.mesh&&metersTo(pos,target)<216){
  const model=harvesters[s.kind]||(harvesters[s.kind]=littleBird(s.kind,worker))
  for(const m of Object.values(harvesters))m.bird.visible=m===model
  worker.visible=true
  const reunion=reunions.get(target)
  const age=reunion?t-reunion.time:99
  const visit=gull?ease01(age/1.2)*bell(age-4,2):0
  const a=.36*t,d=min(25,reefSize(target.n)*.76+5)
  const swing=(reunion?.angle||0)+PI*(ease01(age/5)-.32)
  const radius=min(40,max(d*.85,metersTo(target,pos)-6))
  const x=target.x+d*sin(a)*(1-visit)+radius*sin(swing)*visit
  const z=target.z+d*cos(a)*(1-visit)+radius*cos(swing)*visit
  if(!gull&&s.last&&reunion)leaveGift(target,s.last,age)
  // The resident keeps its own orbit. Open a vertical lane only when the
  // two birds would meet, including the player's full wingspan.
  const height=max(10+sin(t*.9),overflight(x,z)+1.76)
  const avoid=(other,span)=>{
   const limit=Math.hypot(x-other.x,z-other.z,height-other.y)
   return (other.y+span)*bell(limit-span,10)
  }
  worker.position.set(x,max(height,avoid(pos,6.6),flock.visible?avoid(flock.position,4):0),z)
  nearLens(model,worker.position)
  worker.rotation.set(-.13*sin(t),a-PI*.5+visit*wrapAngle(swing-a),.28+.18*visit,'YXZ')
  for(const {w,hand,side} of model.leftRight){
   w.rotation.z=side*(.17+.41*sin(t*7))
   hand.rotation.z=side*(-.18+.25*sin(t*7-1.04))
  }
 }
 if(s.age<period)return
 s.age-=period
 if(gull){
  if(worker.visible)tossFrom(worker.position.clone(),3,target,'friend',.04)
  else{
   target.n+=3;count+=3;journal.assists+=3
   if(target.mesh)rebuildLand(target,target.n-3)
   else shapeCoast(target)
   markJournal()
  }
 }else{
  const item=['青鳞','松枝','风羽','星砂'][Math.floor(Math.random()*4)]
  s.last=item
  journal.cargo[item]=min(99999,journal.cargo[item]+1);markJournal()
  if(!encounter&&!mail&&!wonder)showLine('乌尾燕捎回了'+item,2)
 }
}
let bellDue=0
function signalFlock(land){
 if(!level('bell')||!journal.friend||t<bellDue)return
 bellDue=t+4
 const from=follow.ready?flock.position.clone():pos.clone()
 for(let i=-1;i<=1;i++)tossFrom(from.clone(),2,land,'friend',i*.19)
 follow.lastDrop=t
}
