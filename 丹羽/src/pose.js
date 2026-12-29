for(let part of [body]){
 part.traverse(o=>{
 if(!o.isMesh||o===pebble)return
 o.material.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <dithering_fragment>',`
 vec2 fiber=gl_FragCoord.xy;
 float grain=fract(52.982*fract(dot(fiber,vec2(.06711,.0058388))));
 gl_FragColor.rgb += (grain-.5)*.092;
 `)
 }
 })
}
let orbit=0;let effort=.18,sweep=0,nod=0
let last=performance.now()
