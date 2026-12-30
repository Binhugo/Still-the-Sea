// The paper bird. All attachment points are local to the breastbone.
// flap [-1,1] travels from downstroke to upstroke. Tint travels tail to crest.
function drawCrane(ctx,flap=0,red=0,view='side'){
  const back=view==='back', f=Math.max(-1,Math.min(1,flap))
  const tint=(lo,hi)=>{
    const u=Math.max(0,Math.min(1,(red-lo)/(hi-lo)))
    return u*u*(3-2*u)
  }
  const mix=(a,b,k)=>{
    const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16)
    const c=p=>Math.round(((x>>p)&255)*(1-k)+((y>>p)&255)*k)
    return '#'+(0x1000000+c(16)*65536+c(8)*256+c(0)).toString(16).slice(1)
  }
  const between=(p,q,u)=>[p[0]*(1-u)+q[0]*u,p[1]*(1-u)+q[1]*u]
  function face(c,...points){
    ctx.beginPath()
    ctx.moveTo(points[0][0],points[0][1])
    for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1])
    ctx.closePath()
    ctx.fillStyle=c;ctx.fill()
    ctx.strokeStyle=c;ctx.stroke()
  }
  ctx.save()
  ctx.lineWidth=back?.72:.45;ctx.lineJoin='bevel'
  const mood=tint(.12,.88)
  const ink=mix('#526e85','#101932',mood)
  const navy=mix('#6787a2','#212e4a',mood)
  const slate=mix('#8dacc0','#384e6c',mood)
  const steel=mix('#afc8d0','#5b7588',mood)
  const snow='#fff8e7',milk='#f1e8d5',cream='#dfd5c1',cool='#b3bec2'
  const crown=mix('#fcf6e2','#f52d21',tint(.63,.95))
  const crest=mix('#fffcef','#ff6945',tint(.78,1))
  const wine=mix('#b1c3d4','#981528',tint(.61,.89))
  const vermilion=mix('#fff8e7','#f1271d',tint(.03,.29))
  const ruby=mix('#a0b9c8','#961929',tint(.0,.22))
  const orange=mix('#fffced','#ff5935',tint(.13,.36))
  const edgeRed=mix('#dae2e4','#ef3128',tint(.26,.58))
  const edgeWine=mix('#8da9bf','#a41826',tint(.29,.55))
  const wristRed=mix('#fff9ea','#ff4332',tint(.39,.72))

  // Build the arm, wrist and individual folded primaries from shared vertices.
  // Leading and trailing edges shorten together as the wing turns edge-on.
  function wing(far){
    const dusk=far&&!back
    const paper=dusk?'#cfdbd9':snow,light=dusk?'#aabeca':milk
    const shade=dusk?'#93aebe':cream,grey=dusk?'#7896ae':cool
    const up=Math.max(0,f),down=Math.max(0,-f)
    const bend=1-f*f
    // Three authored poses, blended continuously at the flattened wing.
    const p=(x,y,ax,ay,bx,by)=>[x*bend+ax*up*up+bx*down*down,
      y+(ay-by)*f*.5+((ay+by)*.5-y)*f*f]
    let root,end,front,rear,tip,heel,joint,knee,edge,points
    if(back){
      // Rotate the arm and the primaries about two linked hinges. Rotate
      // the chord too so that the primaries never collapse to lines.
      const shoulderAngle=-.46*f,wristAngle=-.85*f+.065*f*f
      const ci=Math.cos(shoulderAngle),si=Math.sin(shoulderAngle)
      const co=Math.cos(wristAngle),so=Math.sin(wristAngle)
      const project=(x,y)=>{
        const u=Math.min(150,x-26),v=Math.max(0,x-176)
        const t=Math.min(1,v/118)
        return [26+u*ci+v*co-y*(si+t*(so-si)),u*si+v*so+y*(ci+t*(co-ci))]
      }
      root=[22,-26];end=[20,35];front=project(178,-55);rear=project(180,13)
      joint=project(93,-13);knee=project(106,27)
      tip=project(340,-50);heel=project(259,7)
      edge=[[340,-50],[374,-43],[361,-30],[342,-15],[320,-1],[291,9],[259,7]].map(q=>project(...q))
      points=[[500,-9],[489,6],[466,27],[436,40],[392,45],[343,41]].map(q=>project(...q))
    }else if(far){
      root=[28,-15];end=[-53,-1]
      front=p(61,-60,54,-84,47,51);rear=p(-14,-42,-25,-63,-21,31)
      joint=p(14,-35,18,-51,19,19);knee=p(-36,-17,-37,-35,-41,19)
      tip=p(53,-102,49,-157,27,96);heel=p(-31,-67,-25,-114,-31,79)
      points=[p(25,-156,9,-216,-29,159),p(9,-149,-2,-211,-42,151),
        p(-9,-139,-17,-204,-53,140),p(-25,-122,-31,-189,-62,129),
        p(-40,-108,-40,-169,-68,113),p(-54,-92,-54,-148,-60,96)]
    }else{
      root=[31,-13];end=[-55,4]
      front=p(2,-50,10,-80,7,49);rear=p(-84,-17,-72,-51,-63,34)
      joint=p(-25,-23,-26,-47,-19,20);knee=p(-63,-7,-61,-29,-62,20)
      tip=p(-47,-75,-26,-140,-39,97);heel=p(-116,-35,-117,-91,-105,71)
      points=[p(-175,-101,-119,-221,-149,161),p(-184,-88,-134,-207,-162,151),
        p(-188,-73,-143,-185,-177,138),p(-185,-59,-154,-164,-183,120),
        p(-177,-46,-156,-145,-171,101),p(-162,-35,-150,-120,-149,87)]
    }
    if(!back){
      // A notched edge between the wrist and the finger tips.
      const notches=[.34,.36,.37,.35,.32],axis=[.15,.32,.5,.69,.86]
      edge=[tip,...notches.map((n,i)=>between(between(tip,heel,axis[i]),between(points[i],points[i+1],.45),n)),heel]
    }
    const elbow=between(front,rear,.49),wrist=between(tip,heel,.55)
    const shoulder=between(root,end,.49),inner=between(root,front,back?.33:.22)
    const jointShade=between(end,joint,.38)
    const knuckle=between(elbow,wrist,.55)
    // The leading primary and the shorter trailing fan have different ridges.
    face(shade,root,front,tip,...edge.slice(1),rear,knee,end)
    for(let i=5;i>=0;i--){
      const a=edge[i],b=edge[i+1],point=points[i]
      const ridge=between(a,b,.52)
      const left=between(a,point,.45),right=between(b,point,.38)
      const redFeather=i===2
      const dark=redFeather?edgeWine:i%2?navy:ink
      const high=redFeather?edgeRed:i===0?slate:i%2?slate:navy
      face(dark,a,b,point)
      face(high,a,ridge,point)
      face(redFeather?wristRed:steel,a,ridge,left)
      face(redFeather?edgeWine:ink,b,right,ridge)
      face(i===1?wristRed:i%2?shade:paper,wrist,a,b)
      if(i)face(ink,a,between(a,points[i-1],.28),between(a,point,.34))
    }
    face(paper,front,tip,elbow)
    face(shade,elbow,tip,knuckle)
    face(light,tip,wrist,knuckle)
    face(paper,wrist,knuckle,heel)
    face(shade,heel,knuckle,rear)
    face(light,elbow,rear,knuckle)
    face(paper,inner,front,joint)
    face(shade,front,elbow,joint)
    face(paper,joint,elbow,knee)
    face(shade,knee,elbow,rear)
    face(light,knee,joint,jointShade)
    face(grey,jointShade,knee,end)
    face(slate,root,inner,shoulder)
    face(navy,shoulder,inner,joint)
    face(ink,shoulder,joint,jointShade)
    face(navy,end,shoulder,jointShade)
  }
  if(back){
    for(const s of [-1,1]){
      ctx.save();ctx.scale(s,1)
      const tail=(a,b,point,lit,shadow,gleam)=>{
        const base=[12,36],inside=[2,40],ridge=between(a,b,.51)
        face(shadow,base,a,point,b,inside)
        face(lit,base,a,ridge)
        face(shadow,base,ridge,inside)
        face(gleam,inside,ridge,b)
        face(lit,ridge,b,point)
        face(shadow,ridge,a,point)
      }
      tail([67,120],[44,117],[113+6*f,231+3*f],navy,ink,slate)
      tail([49,101],[21,101],[63+7*f,178+6*f],vermilion,ruby,orange)
      tail([17,87],[1,85],[9+2*f,138+3*f],slate,ink,navy)
      wing(s<0)
      ctx.restore()
    }
    for(const s of [-1,1]){
      ctx.save();ctx.scale(s,1)
      face(ink,[0,-51],[27,-46],[35,-4],[27,34],[0,65])
      face(navy,[0,-43],[27,-35],[32,-14],[0,-26])
      face(steel,[0,-27],[32,-14],[33,-10],[0,-22])
      face(slate,[0,-22],[33,-10],[30,9],[0,1])
      face(navy,[0,1],[30,9],[24,29],[0,21])
      face(slate,[0,21],[24,29],[15,39],[0,35])
      face(navy,[0,35],[15,39],[0,65])
      face(ink,[0,-30],[17,-25],[25,-35],[24,-56],[0,-65])
      face(wine,[0,-60],[24,-44],[28,-72],[14,-62])
      face(crown,[0,-58],[16,-51],[0,-88])
      face(crest,[0,-88],[7,-64],[0,-58])
      face(s<0?crown:wine,[0,-58],[16,-51],[24,-56],[15,-45],[0,-51])
      ctx.restore()
    }
  }else{
    const farEnd=[-225,18+12*f],nearEnd=[-262,57+12*f]
    face(ink,[-37,0],[-136,3],farEnd,[-124,22])
    face(slate,[-37,0],[-136,3],[-124,14])
    face(navy,[-136,3],farEnd,[-124,14])
    face(ruby,[-53,5],[-125,14],[-204,30+11*f],[-134,28])
    face(vermilion,[-53,5],[-125,14],[-134,19])
    face(orange,[-125,14],[-204,30+11*f],[-134,19])
    face(ink,[-44,2],[-146,22],nearEnd,[-112,41])
    face(navy,[-45,2],[-146,22],[-131,33])
    face(slate,[-146,22],nearEnd,[-131,33])
    face(navy,[-131,33],nearEnd,[-112,41])
    face(ruby,[-53,6],[-141,33],[-208,69+10*f],[-117,43])
    face(vermilion,[-53,6],[-141,33],[-116,32])
    face(orange,[-141,33],[-208,69+10*f],[-116,32])
    face(vermilion,[-116,32],[-208,69+10*f],[-117,43])
    wing(true)
    // Keel and breast, with the near wing folding over the back.
    face(navy,[-94,8],[-30,-21],[28,-31],[61,-43],[91,-18],[42,21],[-4,31])
    face(ink,[-94,8],[-44,-5],[-5,19])
    face(slate,[-94,8],[-5,19],[-4,31])
    face(cream,[-4,31],[-5,19],[39,8],[42,21])
    face(snow,[-5,19],[7,-4],[39,8])
    face(milk,[39,8],[42,21],[70,0])
    face(snow,[39,8],[70,0],[91,-18],[60,-17])
    face(cream,[27,-10],[39,8],[60,-17])
    face(slate,[28,-31],[7,-4],[39,8])
    face(ink,[36,-34],[66,-48],[93,-45],[108,-28],[91,-18],[60,-17],[27,-10])
    face(navy,[36,-34],[66,-48],[60,-29],[27,-10])
    face(slate,[27,-10],[60,-29],[49,-17])
    face(ink,[45,-24],[66,-48],[91,-18])
    face(navy,[66,-48],[93,-45],[108,-28],[86,-32])
    face(snow,[53,-22],[85,-19],[108,-28],[91,-12],[68,-13])
    face(cream,[53,-22],[68,-13],[91,-12],[70,0])
    face(steel,[49,-33],[85,-32],[89,-35])
    face(navy,[17,-11],[52,-18],[27,-7])
    face(crown,[92,-45],[56,-50],[8,-78])
    face(wine,[8,-78],[56,-50],[46,-39])
    face(crest,[8,-78],[47,-59],[74,-51])
    face(crown,[52,-46],[86,-42],[93,-45],[60,-53])
    face(wine,[21,-58],[60,-45],[43,-40])
    face(crown,[21,-58],[47,-47],[64,-45])
    face(milk,[94,-42],[106,-31],[138,-29])
    face(mix('#7e8e95','#cb8656',mood),[103,-32],[102,-24],[138,-29])
    face(ink,[102,-24],[138,-29],[101,-28])
    wing(false)
  }
  ctx.restore()
}
