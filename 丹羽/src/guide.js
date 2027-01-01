// The guide is local to this screen. Do not import hints into another player's voyage.
const windKey='danyu.flight.hints.1'
// Existing voyagers can still discover the new wind signs. An explicit opt-out always wins.
const windHints={on:true,seen:new Set(saved?.reefs?.length?['fly','cast','land','map','fill','pack','help','tie','build','walk','ring','bank']:[]),active:'',seconds:0,quiet:.8}
try{
 const savedHints=JSON.parse(localStorage.getItem(windKey))
 if(typeof savedHints?.on==='boolean'&&Array.isArray(savedHints.seen)){
  windHints.on=savedHints.on;windHints.seen=new Set(savedHints.seen)
 }
}catch{}
function writeWind(save=true){
 const h=windHints
 $('fieldHints').textContent=h.on?'新手提示 · 开':'新手提示 · 关'
 $('fieldHints').setAttribute('aria-pressed',String(h.on))
 if(save)try{localStorage.setItem(windKey,JSON.stringify({on:h.on,seen:[...h.seen]}))}catch{}
}
function chooseWind(on,replay=false){
 Object.assign(windHints,{on,seconds:0,active:'',quiet:.6})
 if(replay)windHints.seen.clear()
 clearWindWord(replay)
 $('firstWind').hidden=true
 writeWind()
}
function teachFlight(dt){
 const h=windHints,strip=$('firstWind')
 if(windWord(dt))return
 if(!h.on)return
 if(t<lineEnd+.4||encounter||wonder||family.pod||mail||pending||lens.held||opening.active||
   document.body.classList.contains('hide')||coast.mode==='approach'||coast.mode==='leave'){
  if(!strip.hidden)strip.hidden=true
  return
 }
 const touch=isTouch(),seen=h.seen
 if(h.quiet>0){h.quiet-=dt;return}
 // Hints follow the current situation. A flight never waits for a task,
 // and an inapplicable hint gives way immediately without marking it read.
 let key='',text=''
 if(seaMoment.move){
  if(!seen.has('place')){key='place';text=touch?'对准水面轻点「放下」，或点「放回」取消':'滚轮调距，Y 放下，O 放回原处'}
 }else if(settled()&&coast.reef.wild){
  if(!seen.has('sand')){key='sand';text=coast.reef.kind===2?'天然孤岛可以歇脚。到海上投石，留下自己的岸。':'潮水近了，精卫会往干处走。投下的石头可以留住这片岸。'}
 }else if(settled()){
  if(wicks()&&!houseCount()&&!seen.has('wick')){key='wick';text='首送所得的灯芯，能在八石岛的「营造」里建驿站'}
  else if(hearth.home<0&&!seen.has('tie')){key='tie';text=(touch?'点顶部屋檐':'按 I 营造')+'，在「安家」里系下第一枚红结'}
  else if(!seen.has('walk')){key='walk';text=touch?'摇杆走动，点跳跃跨过矮石':'WASD 走动，空格跳跃，Shift 快走'}
  else if(coast.reef.n<3){
   if(!seen.has('grow')){key='grow';text=touch?'点绕岛，按住投石。筑到三石就能营造':'按 Q 绕岛，按住空格。筑到三石就能营造'}
  }else if(!seen.has('build')){key='build';text=touch?'点上方屋檐进入营造，寻址能帮你找平地':'按 I 营造，选好建筑后可用「寻址」找平地'}
 }else if(windTrip.to){
  if(!seen.has('return')){key='return';text='对准风痕就能借风。可以随时转向，靠近时记得栖息'}
 }else if(shelf.mode){
  if(!seen.has('bank')){key='bank';text=touch?'点米数移动白圈，沿岸按住投石铺路':'滚轮移动白圈，沿岸按住空格铺路'}
 }else if(coast.mode==='circle'){
  if(!seen.has('ring')){key='ring';text=touch?'按住投石沿岸扩岛，点离开结束绕岛':'按住空格沿岸扩岛，按 Q 结束绕岛'}
 }else if(!seen.has('fly')&&(!count||!seen.size)){
  key='fly';text=touch?'左摇杆上推爬升，下拉俯冲，右侧滑动环视':'移动鼠标改变航向，按住左键环视，W / S 调速'
 }else if(headland.started||headland.second>.3||riverBird.pass&&windFlight.glance==='bend'){
  // Leave the approach clear so a shore action cannot cover the turn.
 }else if(seaMoment.near&&metersTo(seaMoment.near,pos)<110&&!seen.has('shoals')&&seaMoment.near.kind!==2){
  key='shoals';text=isTouch()?'靠近浅滩可栖息，点筑堤选择想留下的位置':'F 在浅滩歇脚　·　T 筑堤选择落点'
 }else if(estuary.look?.d<38&&!seen.has('bay')){
  key='bay';text='退潮衔起堤石，给鱼群留个水口。也可以让海湾静下来。'
 }else if(!count&&pebble.visible&&!seen.has('cast')){
  key='cast';text=touch?'点右下方的投石，给自己留一处落脚的礁':'按空格投下第一石，给自己留一处落脚的礁'
 }else if(count&&!$('closeToLand').hidden&&!seen.has('land')){
  key='land';text=touch?'点栖息上岛，或点绕岛继续投石':'F 落岛歇脚，Q 绕岛继续投石'
 }else if(!pebble.visible&&!falls.length&&!seen.has('fill')&&!shorelineSupply()){
  key='fill';text=touch?'投石光圈正在补充，贴海飞能更快蓄满':'向下俯冲到海面，或飞近岛岸自动补石'
 }else if(count&&!guide&&$('closeToLand').hidden&&!seen.has('map')){
  key='map';text=touch?'点寻礁，顺着白菱飞回刚筑的岛':'按 G 寻礁，顺着白菱飞回刚筑的岛'
 }else if(journal.shells>=8&&!seen.has('pack')){
  key='pack';text=touch?'行囊里可用海贝添置器具、邀请同伴':'按 E 打开行囊，用海贝添置器具、邀请同伴'
 }else if(!seen.has('help')&&t-windFlight.start>54&&t-windFlight.last>15){
  key='help';text=touch?'暂停后可直接翻阅飞行指南':'按 / 查阅飞行指南，也可以关闭新手提示'
 }
 if(h.active!==key){h.active=key;h.seconds=0;$('windNote').textContent=text}
 if(strip.hidden!==!key)strip.hidden=!key
 if(!key)return
 h.seconds+=dt
 if(h.seconds>(key==='fly'?3.95:key==='cast'?2.86:key==='shoals'?3.2:5.5)){
  seen.add(key);h.active='';h.seconds=0;h.quiet=1.4;strip.hidden=true
  writeWind()
 }
}
$('windSkip').onclick=()=>chooseWind(false)
$('fieldHints').onclick=()=>chooseWind(!windHints.on)
$('fieldAgain').onclick=()=>{chooseWind(true,true);leaveField()}
writeWind(false)
let fieldPageIndex=0,fieldFromOptions=false
function fieldChapters(){
 const touch=isTouch()
 return [
  ['控向','先飞稳，再看远处',[
   ['航向',touch?'左摇杆左右转弯，上推爬升，下拉俯冲。松开摇杆就沿当前方向直飞。可在操作里改成动态摇杆。':'鼠标指向要飞的方向，停手就直飞。也可用 A、D 转弯，上下方向键升降。W 加速，S 减速。'],
   ['观察',touch?'右半屏滑动环视。默认松手回正，选「手动回正」后，点右侧「回正」才回到前方。':'按住左键环视，松开回正。滚轮调整距离，R 复位镜头。V 切换第一视角，右键或 P 暂停。'],
   ['跟飞',(touch?'按住「滑翔」，左摇杆轻转。':'按住 Shift 滑翔，移动鼠标或轻按 A、D 转向。')+'斜浪上，像纸鸥那样顺风滑。两道碎浪拐弯处，跟翠鸟贴低转弯。风丝上扬时，像归雁那样平飞，等风托起你。独飞也一样。'],
   ['翻滚',touch?'按住加速或减速，松开恢复巡航。离地 7 米以上，沿摇杆外圈快速画一圈翻滚。':'离地 7 米以上按 Z 翻滚。按 / 可以随时翻阅本册。']]],
  ['投石','从第一颗石头开始',[
   ['落石',touch?'亮圈充满就能投石，按住可连投。空中也会慢慢补，贴海或靠岸更快。':'按空格投一石，按住连投。石头耗尽时，把高度降到 2.85 米以下，或飞近岛岸。'],
   ['扩岛','投中的石头会长成礁。靠近已有岛屿，飞得再高也能补石、扩岛。'+(touch?'点「绕岛」再按住投石':'按 Q 绕岛，再按住空格')+'，就能绕着同一处岸线筑岛。'],
   ['水漂','离岸并收起航标，贴海平飞，保持 24 m/s 以上约一秒再投。每跳多添一石。']]],
  ['筑堤','把两处浅滩连起来',[
   ['落点',touch?'点「筑堤」减速，点米数键切换投石距离。白圈是下一颗石的落点。':'按 T 进入筑堤，滚轮调整前方的白圈。此时滚轮控制投石距离。'],
   ['铺路','从岛边起手，沿想走的方向慢慢连投。白圈与上次落点相接，就能铺出连续的岸。'+(touch?'点「收堤」':'再按 T')+'恢复巡航。'],
   ['器具','投石能攒海贝。行囊里有扩容的石篓、增加单投石量的磐石锤和能在高空补石的汲潮玉。分水石可以铺宽堤面。']]],
  ['洄游','听一听水从哪里来',[
   ['开口','把石头围成一弯岸，在两端之间留一道缝。碎浪会顺水而来，小鱼能穿窄口，鲸群还得有足够的水深和转身余地。'],
   ['重访','高水时依旧合拢的湾，会在你远行回来后长出芦苇。退潮衔回堤石，水会重新流动，旧巢和芦根留在岸边。'],
   ['转弯','翠鸟从弯岸掠过时，'+(touch?'按住「滑翔」，用左手摇杆转向':'按住 Shift，用鼠标或方向键转向')+'。贴低沿弧堤外侧的双浪纹入弯。内翼稍收，展翼时能接住第二股风。无需伙伴，也随时可以飞开。']]],
  ['远海','越过最后一点陆地',[
   ['升高','飞到长堤或岬角迎风的一面。'+(touch?'按住「滑翔」，沿着白色风丝飞。':'按住 Shift，沿着白色风丝飞。')+'翅膀抬起时，顺势越过岛脊。海上归雁也会借风升高。俯冲可以离开风带。'],
   ['辨向','深蓝的水道在浅色浪纹旁延伸。海图的「附近」能看清它的走向。在远海想回家，切到「全图」找红结。'],
   ['重逢','水面有时会升起两道水雾。看看尾鳍的边缘。隔了几片海，也许还能认出老朋友。']]],
  ['潮痕','留一段岸，也留一道水口',[
   ['识风','纸鸥展翼时，'+(touch?'按住滑翔':'按住 Shift')+'，顺着斜向移动的白色浪纹飞。翼尖微抬时，沿风滑行会更快。'],
   ['看潮','海图标出低潮、涨潮、满潮和退潮。沙洲和暗礁会露出，天然的长岬只供歇脚。点已见过的海域，再点左上角的「指向」就能沿航标返回。'],
   ['留岸','在浅滩上选一处落点。涨潮后，石头仍能站。两石之间留一段距离，水就能从中流过。原有石门、孤岛和建筑需要留出空间。'],
   ['移石',(touch?'退潮靠近石头，轻点「衔起」。点米数调距，选「放下」或「放回」。':'退潮靠近石头，Y 衔起。滚轮调距，Y 放下，O 放回。')+'归家的绳结和营造需要地基。旧岸只有记下落点的堤石可以搬动。']]],
  ['栖息','落脚，走到岸边',[
   ['收翼',touch?'靠近礁石，点「栖息」。左摇杆行走，点「跳跃」跨过矮石。点「起飞」回到空中。':'靠近岛屿按 F 栖息。WASD 行走，按住 Shift 快走，空格跳跃。再按 F 起飞。'],
   ['营造','三石成滩。'+(touch?'落地后点上方屋檐图标':'落地后按 I')+'，选地块和建筑，点「寻址」找一块平地。预览好位置和朝向，再确认安放。'],
   ['配合','采石轮会替本岛添石。承露台能让近岸补石更快，放在采石轮 8 米以内，采石轮每 6 秒就能送来两石。']]],
  ['同伴','一只鸟，或两只',[
   ['随飞',(touch?'点行囊':'按 E 打开行囊')+'，在「同伴」中结伴。白翎鸥每三投添三石，乌尾燕每两投带回一石一贝。一次带一位同行。'],
   ['滑翔','翠鸟擅长随飞。'+(touch?'按住滑翔':'按住 Shift 滑翔')+'，每 1.6 秒能补一石。已有更快的补给时，按快的一种计算。'],
   ['打扮','在「羽衣」换配色，去「佩饰」试戴背饰、尾饰或翼迹。拖动模型看背面，双击回正。同一部位可戴一件。']]],
  ['奇遇','看见海上的来客',[
   ['赴约','海上有动静时，顺着指示靠近。遇见飞鱼群，降到 12 米以下，'+(touch?'按住滑翔':'按住 Shift')+'掠过鱼群，能带回两枚青鳞。'],
   ['潮石','带着奇遇收获的潮石飞近岛岸，'+(touch?'点「散投」':'按 X 散投')+'，一次投出五颗石头。行囊的「奇遇」里可查看记录或关闭奇遇。'],
   ['拾遗','偶尔回到去过的岸上，或安静看一会儿海。旅途中遇见的片段，会留在海图的「航记」里。']]],
  ['安家','打一个认得回来的结',[
   ['系结',(touch?'在岛上点顶部的屋檐':'在岛上按 I 营造')+'，选「安家」。哪怕只有一块礁石，也能免费系下红结。海图上只会有一个家。'],
   ['归航','打开海图，点红结「家」再选「归航」。迎着标记向家飞，风会托着你。靠近岛岸后风渐弱。转向可随时离开。'],
   ['搬家','飞行八公里攒一束红线。归雁、镜海、雨后的纸船都可能捎来线头，最多抵一半。在另一座岛的「迁居」里确认。']]],
  ['驿站','一条路，来回多飞几次',[
   ['灯芯','上岛后打开海图，选另一座岛，点「传灯出发」。抵达后栖息。每两岛间首次传灯得一枚灯芯，来回算同一条。'],
   ['营造','八石岛上，用一枚灯芯建驿站。点岛面选址，调整檐纸、栖杆和风幡。八石岛越多，可建的站越多。收回会退灯芯。'],
   ['风路','家和驿站之间，传过灯便能乘风，飞得越多风越强。新旧家自动连通。旧家保留褪色结和已有风路，升级才占名额、开新路。']]],
  ['重访','岸上悄悄变了些',[
   ['离岛','在岛上落过脚再飞远些。下次回来，看看堤后的水、岸边的芦苇。常去的岛，也许有鸟在等你。'],
   ['留守','在岛上请白翎鸥或乌尾燕留下。白翎鸥为岛添石，乌尾燕拾来用料。回到行囊可以随时召回。一位留守，一位随飞。'],
   ['陈列','在「营造」里点「陈列」，把海上带回的小物放到驿站或藏珍架上。每座岛记住自己的选择。海图的「航记」里还有「拾遗」。']]],
  ['海图','找回曾经的岛',[
   ['返航',(touch?'点海图':'按 M 打开海图')+'，用「附近」看脚下，「全图」看远方。选中岛屿，设为航标，循白菱飞回。'+(touch?'也可点「寻礁」。':'按 G 可开关航标。')],
   ['留影',touch?'上方相机可拍下不带界面的画面。天色可选流转或固定。画面吃力时，打开操作，画质选「流畅」。':'K 保存无界面画面，H 收起界面，J 开关流转，B 切换天色。操作里可调画质和灵敏度。'],
   ['存档','进度自动保存在本机。换浏览器或换设备前，记得到海图里导出进度，收起的选项在「更多」里。']]]
 ]
}
function readField(index){
 const pages=fieldChapters()
 fieldPageIndex=(index+pages.length)%pages.length
 const [,title,lines]=pages[fieldPageIndex]
 $('fieldCounter').textContent=String(fieldPageIndex+1).padStart(2,'0')+' / '+String(pages.length).padStart(2,'0')
 const nav=$('fieldIndex')
 if(!nav.children.length)pages.forEach(([name],i)=>{
  const b=document.createElement('button')
  b.textContent=name
  b.onclick=()=>readField(i)
  nav.append(b)
 })
 ;[...nav.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===fieldPageIndex)))
 nav.children[fieldPageIndex].scrollIntoView({block:'nearest',inline:'nearest'})
 const page=$('fieldPage')
 page.replaceChildren()
 const heading=document.createElement('h3')
 heading.textContent=title
 page.append(heading)
 for(const [topic,detail] of lines){
  const row=document.createElement('p'),label=document.createElement('strong')
  label.textContent=topic
  row.append(label,document.createTextNode(detail))
  page.append(row)
 }
 page.scrollTop=0
 $('fieldNext').textContent=fieldPageIndex===pages.length-1?'回到首页 ‹':'下一页 ›'
}
function enterField(){
 fieldFromOptions=!$('veil').hidden
 if(!fieldFromOptions)openPanel()
 $('options').hidden=true
 $('fieldBook').hidden=false
 readField(fieldPageIndex)
 $('fieldExit').focus({preventScroll:true})
}
function leaveField(){
 $('fieldBook').hidden=true
 if(!fieldFromOptions){closePanel();if(!flying||paused)$('quickField').focus({preventScroll:true});return}
 $('options').hidden=false
 $('openField').focus({preventScroll:true})
}
$('quickField').onclick=()=>{
 // The book is available without taking off, and from pause without resuming.
 fieldPageIndex=0
 enterField()
}
$('openField').onclick=enterField
$('fieldExit').onclick=leaveField
$('fieldNext').onclick=()=>readField(fieldPageIndex+1)
