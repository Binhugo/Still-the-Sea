const head=group(body,0,.211,-.57)
const ink=0x122038,blue=0x253957,jade=0x44637a,snow=0xfff4d9,cream=0xe4d9bf,red=0xf32b20,wine=0x9b1321,amber=0xf6b85c
// Transverse paper folds define the breast, mantle and crown.
for(let s of [-1,1]){
 const p=(x,y,z)=>[s*x,y,z]
 function loft(parent,rows){
  let last
  for(let [z,y,w,h,colors] of rows){
   let ring=[[0,1],[.68,.77],[1,.17],[.89,-.48],[.55,-.86],[0,-1]].map(([a,b])=>p(w*a,y+h*b,z))
   if(last)for(let j=0;j<5;j++)paper(parent,[[colors[j],last[j],ring[j],ring[j+1],last[j+1]]])
   last=ring
  }
 }
 loft(body,[[-.82,.21,.03,.03],[-.54,.116,.22,.252,[blue,ink,snow,snow,cream]],[-.19,.028,.298,.31,[jade,blue,snow,snow,cream]],[.23,.001,.267,.245,[blue,ink,blue,cream,snow]],[.64,.015,.146,.134,[ink,blue,ink,cream,cream]],[.94,.025,0,0,[jade,ink,ink,blue,blue]]])
 loft(head,[[-.82,.065,0,0],[-.443,.089,.129,.094,[snow,cream,amber,0xc78544,0x573a32]],[-.32,.1,.203,.202,[red,ink,ink,snow,cream]],[-.114,.102,.233,.258,[red,blue,ink,snow,snow]],[.062,.064,.204,.215,[wine,ink,blue,snow,cream]],[.236,-.033,.114,.119,[ink,blue,ink,cream,cream]],[.274,-.066,0,0,[ink,ink,blue,cream,cream]]])
 // Swept crest and a narrow cheek fold.
 paper(head,[[red,p(0,.31,-.29),p(.113,.302,-.086),p(0,.563,.439)],[wine,p(.113,.302,-.086),p(.127,.248,.025),p(0,.563,.439)],[0xff5932,p(0,.361,-.116),p(.043,.353,-.086),p(0,.563,.439)],[red,p(.13,.287,-.135),p(.183,.205,-.029),p(.21,.403,.35)],[amber,p(.208,.127,-.322),p(.241,.153,-.109),p(.206,.177,.067)]])
 const wing=group(body,.161*s,.091,-.112),tip=group(wing,1.156*s,.151,-.477),feathers=[]
 wing.userData.flexible=tip.userData.flexible=true
 const A=p(0,0,-.312),B=p(0,0,.65),C=p(1.156,.151,-.477),D=p(1.156,.151,.708)
 const E=p(.475,.184,.028),F=p(1.156,.151,.114),G=p(.74,.043,.819),H=p(.36,.032,.755)
 const V1=p(.36,.092,-.369),V2=p(.38,.108,.378),V3=p(.10,.076,.298)
 const J=p(.77,.126,.351),L1=p(.57,.046,.794),L2=p(.94,.057,.805)
 paper(wing,[
  [jade,A,V1,V3],[blue,V1,E,V3],[ink,V3,E,V2],[blue,V3,V2,B],[ink,V3,B,A],
  [snow,V1,C,E],[cream,E,C,F],[snow,E,F,J],[0xd7c8aa,J,F,D],
  [cream,E,J,V2],[snow,V2,J,L1],[0xb5aa97,V2,L1,H],[cream,V2,H,B],
  [0xd9cdb6,L1,J,G],[snow,G,J,L2],[0xe0d3b8,J,L2,D]
 ])
 const O=p(0,0,0),K=p(0,0,.591),L=p(0,0,1.185),R=p(.83,.198,.164),M=p(.88,.144,.564),U=p(.45,.025,1.17)
 const W=p(.56,.127,.628)
 paper(tip,[[snow,O,R,K],[cream,K,R,W],[snow,W,R,M],[0xd6c8b0,K,W,L],[snow,L,W,U],[cream,W,M,U]])
 wings.push({s,wing,tip,feathers,hinge:[[F,K],[D,L]]})
 const edge=[R,p(1.19,.249,.354),p(1.11,.177,.599),p(.962,.128,.807),p(.787,.081,1.003),p(.621,.056,1.119),U]
 const pts=[[2.143,.535,1.011],[1.995,.348,1.316],[1.71,.191,1.46],[1.34,.068,1.535],[1.032,-.016,1.49],[.753,-.038,1.375]]
 for(let i=0;i<pts.length;i++){
  const a=edge[i],b=edge[i+1],end=p(...pts[i])
  const ridge=end.slice(),left=a.slice(),right=b.slice()
  feathers.push({a,b,end,rest:end.slice(),ridge,left,right,cutL:.31,cutR:.31})
  paper(tip,[
   [i===1?red:i%2?cream:snow,M,a,b],
   [i<2?jade:ink,a,b,ridge],
   [i===2?red:blue,a,ridge,left],[i===2?red:ink,left,ridge,end],
   [i===2?wine:ink,b,right,ridge],[i===2?wine:blue,right,end,ridge]
  ])
  if(i)paper(tip,[[ink,a,feathers[i-1].right,left]])
 }
 let tail=group(body,0,0,.549);tails.push({tail,s})
 for(let i=0;i<3;i++){
  let a=p(.123,.014,.006),b=p(.018,.054,.017),c=p(.371-i*.124,-.023+i*.045,.856),d=p(.124-i*.059,-.048+i*.039,.87),e=p(.57-i*.25,-.158+i*.052,2.01-i*.441)
  let mid=p(.235-i*.085,.04+i*.031,.796)
  let top=[blue,red,ink][i],low=[ink,wine,jade][i]
  paper(tail,[[top,a,c,mid],[low,b,mid,d],[top,a,mid,b],[low,c,e,mid],[top,mid,e,d],[low,a,d,c]])

 }
}
