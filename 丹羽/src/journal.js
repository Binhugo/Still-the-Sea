// All durable progress belongs to the voyage, including the rewards for
// legacy saves. The price tables are the single source for menus and rules.
const toolshed={
 basket:{name:'采石篓',cost:[8,28,68],unit:'枚',power:[3,5,7],
  blurb:'把细石藏在苇篓里。贴着海面飞一阵，攒足一篓，一口气投出去。'},
 hammer:{name:'磐石锤',cost:[12,32,76],unit:'石',power:[2,3,5],
  blurb:'将碎石捣合成沉甸甸的一颗。每一投都能拓开更多岸线，补石稍慢。'},
 jade:{name:'汲潮玉',cost:[14,36,80],unit:'秒',power:[2.2,1.55,1.05],
  blurb:'雾气在玉上凝为石粒。远离陆地，在云层下也能慢慢补石。'},
 splitter:{name:'分水石',cost:[56],part:'松枝',take:3,fee:10,blurb:'碎石向两翼分开。一投三枚，在筑堤时可把小路铺得更宽。'},
 foundation:{name:'定海石',cost:[68],part:'青鳞',take:2,fee:12,blurb:'在远离旧岛的海面立下一块基石。新岛第一投按八石起算。'},
 bell:{name:'引石铃',cost:[74],part:'星砂',take:2,fee:15,blurb:'投中时唤同行的鸟向同一座岛添六石。四秒后可再响一次。'},
 vaneWing:{name:'乘风羽',cost:[59],part:'风羽',take:2,fee:12,blurb:'按住 Shift 借风前行，滑翔时加快航速，乘上升气流爬得更快。'}
}
const friends={
 gull:{name:'白翎鸥',cost:16,benefit:'每三投　额外 3 石',blurb:'跟随你的航迹盘旋。你每投中三次，它便循着落点，衔来三石。'},
 swift:{name:'乌尾燕',cost:20,benefit:'每两投　补充 1 石和 1 贝',blurb:'擅长在浪间寻宝。每两投捎来一石和一枚海贝，途中的奇遇也会多得四枚海贝。'},
 fisher:{name:'翠鸟',cost:24,interval:1.6,benefit:'滑翔时　每 1.6 秒补 1 石',blurb:'它一头扎进浪里，衔着石子追上你。远离岛岸，滑翔时也能在高空补石。'}
}
const natural=(v,limit=1e9)=>Number.isSafeInteger(v)&&v>=0&&v<=limit?v:0
function cleanBook(data,legacy=0){
 const book={...cleanLeaves(data),...memoryOfSea(data),stay:collectWork(data),
  stamps:Object.fromEntries(['first','rest','build','event','chain','pine'].map(k=>[k,data?.stamps?.[k]===true])),
  dress:cleanWardrobe(data?.dress),
  shells:data?natural(data.shells):min(90,legacy?legacy+6:0),
  throws:data?natural(data.throws):legacy,
  skips:natural(data?.skips),deliveries:natural(data?.deliveries),mills:natural(data?.mills),assists:natural(data?.assists),rests:natural(data?.rests),hits:natural(data?.hits),
  best:natural(data?.best),gullBeat:natural(data?.gullBeat,2),swiftBeat:natural(data?.swiftBeat,1),
  tool:null,friend:null,levels:{},bonds:{},eventsOn:data?.eventsOn!==false,
  charges:natural(data?.charges,6),
  records:Object.fromEntries(['wind','sail','whale','tide'].map(k=>[k,natural(data?.records?.[k])]))
 }
 for(const key of Object.keys(toolshed)){
  book.levels[key]=natural(data?.levels?.[key],toolshed[key].cost.length)
  if(key===data?.tool&&book.levels[key])book.tool=key
 }
 for(const key of Object.keys(friends)){
  book.bonds[key]=data?.bonds?.[key]===true
  if(key===data?.friend&&book.bonds[key])book.friend=key
 }
 return book
}
let journal=cleanBook(),journalDirty=false
const level=key=>journal.tool===key?journal.levels[key]:0
const capacity=()=>level('basket')?toolshed.basket.power[level('basket')-1]:1
const throwPower=()=>level('hammer')?toolshed.hammer.power[level('hammer')-1]:1
const carryCount=()=>Number(pebble.visible)+cargo.reserve
function storeStones(n){
 n=max(0,min(capacity(),Math.floor(n)))
 pebble.visible=n>0
 cargo.reserve=max(0,n-1)
}
function resupply(seconds,ground,sea){
 const jade=level('jade'),bag=level('basket')
 let delay=settled()?.4:sea?.65:ground?1.22:Infinity
 if(jade)delay=min(delay*.74,toolshed.jade.power[jade-1])
 if(bag)delay*=[1,.6,.43,.31][bag]
 // Away from water the touch button still recharges. A basket adds slots
 // but only accelerates gathering near shore. Jade retains its aerial bonus.
 if(!Number.isFinite(delay)&&isTouch())delay=3.6
 if(level('hammer'))delay*=1.31
 // The faster source wins. Keep the same fractional charge through a
 // shoreline crossing so the touch ring and the actual stone agree.
 const fishing=journal.friend==='fisher'&&coast.mode==='free'&&(keys.ShiftLeft||keys.ShiftRight)&&delay>friends.fisher.interval
 if(fishing)delay=friends.fisher.interval
 if(ground&&hasPlace(ground,'dew'))delay/=1.5
 if(carryCount()<capacity()&&Number.isFinite(delay)){
  low+=seconds/delay
  if(low>=1){
   storeStones(carryCount()+1)
   if(fishing)follow.lastDrop=t
   notice=t+1.2;low=max(0,low-1);nod=.57
  }
 }else low=0
}
function gainShells(amount){
 journal.shells=min(1e9,journal.shells+amount)
 if(amount>0&&flying){
  const node=$('shellDelta')
  node.textContent='+'+(amount+(shellUntil-t>1.56?(Number(node.textContent)||0):0))
  node.classList.add('show')
  shellUntil=t+1.6
 }
}
let shellUntil=0
function markJournal(){
 journalDirty=true
 saveSea()
}
function restedAt(reef){
 journal.rests++
 if(!reef.visited){
  reef.visited=true
  gainShells(4)
  showLine('初歇此地　·　拾得 4 海贝　·　'+(reef.n>=3?(isTouch()?'轻触营造':'I 进入营造'):(isTouch()?'轻触行囊':'E 打开行囊')),4)
 }else showLine('蓄势已足　·　下 '+coast.boost+' 投各多一石',2.5)
}
function earnImpact(reef,was,amount,source){
 if(source==='player'){
  journal.throws++
  let payment=1
  if(journal.throws===1)payment+=5
  for(const mark of [3,8,20,50,100,200,500])if(was<mark&&reef.n>=mark)payment+=mark<10?3:mark<50?5:10
  gainShells(payment)
  if(journal.friend)assistPlayer(reef)
  signalFlock(reef)
 }else if(source==='mill'){
  journal.mills+=amount
 }else if(source==='friend'){
  journal.assists+=amount
 }
}
function spend(price){
 if(!Number.isSafeInteger(price)||price<0||price>journal.shells)return false
 journal.shells-=price
 return true
}
function buyGear(key){
 const spec=toolshed[key]
 if(!Object.hasOwn(toolshed,key))return false
 const current=journal.levels[key]
 if(!spend(spec.cost[current]))return false
 journal.levels[key]++
 return equipGear(key)
}
function equipGear(key){
 if(key!==null&&(!Object.hasOwn(toolshed,key)||!journal.levels[key]))return false
 journal.tool=key
 storeStones(carryCount())
 low=0;markJournal()
 return true
}
function chooseFriend(key){
 if(key!==null){
  if(!Object.hasOwn(friends,key))return false
  if(!journal.bonds[key]&&!spend(friends[key].cost))return false
  journal.bonds[key]=true
 }
 if(journal.stay?.kind===key)journal.stay=null
 journal.friend=key
 refreshFriend()
 markJournal()
 return true
}
function journalHud(){
 const count=$('shellValue'),value=String(journal.shells)
 if(count.textContent!==value)count.textContent=value
 if(t>=shellUntil)$('shellDelta').classList.remove('show')
 $('shells').hidden=!journal.throws&&!journal.shells
 const name=journal.tool?toolshed[journal.tool].name:''
 const beat=journal.friend==='gull'?journal.gullBeat+'/3':journal.friend==='swift'?journal.swiftBeat+'/2':''
 const friend=journal.friend?friends[journal.friend].name+(beat?' '+beat:''):''
 const text=[name,friend].filter(Boolean).join(' · ')
 if($('joined').textContent!==text)$('joined').textContent=text
}
