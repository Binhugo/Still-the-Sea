// Eight inks per plumage: darkest folds, mantle, blue-grey highlights,
// paper, warm paper shadow, crest, shaded crest, beak.
const garments={
 cinnabar:{name:'丹羽',price:0,blurb:'朱冠，玄尾，白羽。飞过灰蓝的海，翅间留着一点火色。',tones:[ink,blue,jade,snow,cream,red,wine,amber]},
 frost:{name:'霜翎',price:0,blurb:'背羽如新雪，翼尖透青。俯身时，翅下才露出一线朱砂。',tones:[0x455872,0x98b4c7,0xdaf2fc,0xfffdf2,0xddebfa,0xdb4230,0xa22222,0xf4c884]},
 celadon:{name:'青瓷',price:18,blurb:'水青色的翼尖，迎光时泛出淡淡的铜绿。',tones:[0x163738,0x25645c,0x459587,0xdeedd5,0x96c7b1,0xeeac59,0xbb6544,0xf6cc72]},
 rose:{name:'海棠',price:28,blurb:'翅根留白，次级飞羽染上薄绯。远看像一瓣花浮在海上。',tones:[0x3a243c,0x664051,0xba8589,0xffdfce,0xe2aaa2,0xe33c3c,0x8b123a,0xecbc70]},
 emperor:{name:'玄金',price:44,blurb:'浓墨染透双翼，折痕里藏着一层金箔。',tones:[0x111525,0x1e2230,0x413a3c,0x86735f,0x574738,0xfbc451,0x996025,0xffedb4]},
 deep:{name:'鲸蓝',event:'whale',blurb:'随浮鲸越过一道浪。深蓝的羽面和水白的翼尖，是它游过时留下的颜色。',tones:[0x112341,0x19385e,0x2b5681,0x8abccc,0x6196af,0xb2f3e6,0x46b5b4,0xe7c382]}
}
const trimmings={
 ribbon:{name:'双绶',place:'tail',label:'尾',price:10,blurb:'两带绯绸系在尾羽之间，转向时会在风里慢半拍。',tint:'#ed6c50'},
 branch:{name:'金枝',place:'crown',label:'冠',price:14,blurb:'一对细金枝向后舒展，枝端缀着两片折叶。',tint:'#edc583'},
 jadePin:{name:'玉扣',place:'back',label:'背',price:16,blurb:'深青玉韘嵌在背上。两道细细的鎏金边延伸到翼根。',tint:'#76c7b2'},
 pennant:{name:'帆尾',place:'tail',label:'尾',event:'sail',blurb:'轻舟上迎风的小旗，系到尾羽上便是一对长长的风帆。',tint:'#f6d396'},
 star:{name:'流金',place:'trail',label:'翼迹',event:'tide',blurb:'翼尖沾了金色潮沫，滑翔和急转时留下两缕金线。',tint:'#ffdf81'},
 plume:{name:'云簪',place:'crown',label:'冠',event:'wind',blurb:'将风门的三片白羽收在冠后，配一粒天青色的玉珠。',tint:'#ccedf8'},
 skiff:{name:'纸舟',place:'back',label:'背',price:12,blurb:'半张船票折成的小船。两道折痕之间，留着一线朱红。',tint:'#efd8ac'},
 foam:{name:'潮光',place:'trail',label:'翼迹',price:20,blurb:'翼尖拖着两缕浅青的海光，掠过夜海时最清楚。',tint:'#8dece9'},
 pinion:{name:'雁书',place:'back',label:'背',find:'geese',blurb:'雁群落下的一片长羽。用一小截红线缚住，向着海风。',tint:'#f0e7d0'},
 argent:{name:'月痕',place:'trail',label:'翼迹',find:'glass',blurb:'掠过镜海，翅尖留下一线淡银。',tint:'#daeaff'}
}
const dressSlots={crown:null,tail:null,back:null,trail:null}
function cleanWardrobe(record){
 const wardrobe={color:'cinnabar',owned:{},slots:{...dressSlots}}
 for(const [key,spec] of Object.entries({...garments,...trimmings})){
  const owned=record?.owned?.[key]===true||spec.price===0
  if(owned)wardrobe.owned[key]=true
  if(owned&&spec.place&&record?.slots?.[spec.place]===key)wardrobe.slots[spec.place]=key
  if(owned&&!spec.place&&record?.color===key)wardrobe.color=key
 }
 return wardrobe
}
function hasDress(key){
 const spec=garments[key]||trimmings[key]
 return !!journal.dress.owned[key]||!!(spec?.find&&journal.found[spec.find])||!!(spec?.event&&journal.records[spec.event]>0)
}
function wearDress(key){
 const cloth=Object.hasOwn(garments,key)
 if(!cloth&&!Object.hasOwn(trimmings,key))return false
 const spec=cloth?garments[key]:trimmings[key]
 const look=journal.dress
 if(!hasDress(key)&&(spec.find||!spend(spec.price)))return false
 look.owned[key]=true
 if(cloth)look.color=key
 else look.slots[spec.place]=look.slots[spec.place]===key?null:key
 setPlumage()
 markJournal()
 return true
}
