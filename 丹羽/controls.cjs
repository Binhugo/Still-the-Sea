module.exports=x=>{
 function swap(a,b){if(!x.includes(a))throw Error(a);x=x.replace(a,b)}
 swap('</style>',`
#aim{position:fixed;pointer-events:none;top:50%;left:50%;transform:translate(-50%,-50%);width:6vmin;height:6vmin;border:1px solid #fff9;border-radius:50%;box-shadow:0 0 2px #162e41;display:grid;place-items:center}
#aim:after{content:"";width:3px;height:3px;background:white;border-radius:50%}
#aim[hidden],body.hide #aim{display:none}
@media(pointer:coarse){#aim{display:none}}
</style><div id="aim" hidden></div>`)
 swap('左键环视　滚轮缩放　双击回正　WASD 飞行　Shift 振翅　空格投石　H 隐藏','鼠标控向　W 加速　S 减速　空格投石　右键暂停　左键环视　H 隐藏')
 swap("function play(){","function play(){$('aim').hidden=false;")
 swap('paused=true;stopInput()', "paused=true;$('aim').hidden=true;stopInput()")
 swap("const canvas=r.domElement",`const canvas=r.domElement
let mx=0,my=0
function neutral(){mx=my=0}
function axis(d){
 const r=Math.min(innerWidth,innerHeight)
 return Math.sign(d)*Math.pow(Math.min(1,Math.max(0,Math.abs(d)/r-.03)/.32),1.25)
}
canvas.onpointerleave=neutral
window.addEventListener('resize',neutral)`)
 swap("function stopInput(){","function stopInput(){neutral();")
 swap("if(look||drag)return","if(look||drag)return;neutral()")
 swap("canvas.onpointermove=e=>{",`canvas.onpointermove=e=>{
 if(e.pointerType==='mouse'&&flying&&!paused&&!look&&!drag){
  mx=axis(e.clientX-innerWidth/2);my=axis(innerHeight/2-e.clientY)
 }`)
 swap("canvas.style.cursor='grab'","canvas.style.cursor='crosshair'")
 swap("canvas.style.cursor='grab'","canvas.style.cursor='crosshair'")
 swap("+(drag?.a||0)", "+mx+(drag?.a||0)")
 swap("+(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0)", "+(keys.ArrowUp||0)-(keys.ArrowDown||0)+my")
 swap("speed+=((keys.ShiftLeft||keys.ShiftRight?29:16)-tilt*9-speed)*(1-exp(-2*dt))","speed=min(36,max(5,speed+12*dt*(Number(!!keys.KeyW)-Number(!!keys.KeyS))))")
 swap("let boost=keys.ShiftLeft||keys.ShiftRight","let boost=keys.KeyW")
 swap("Math.round(pos.y)+' m'", "Math.round(pos.y)+' m　'+Math.round(speed)+' m/s'")
 swap("document.body.classList.remove('hide')","document.body.classList.remove('hide')")
 return x
}
