(()=>{
const stage=document.querySelector('.stage'),canvas=document.querySelector('#gl'),model=document.querySelector('#model'),frames=Array.from(document.querySelectorAll('.frame'));
const still=()=>document.documentElement.classList.contains('still');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
let scroll=0,visible=true,queued=false;
function update(){
 queued=false;
 document.documentElement.style.setProperty('--read',scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));
 if(!stage)return;
 const r=stage.getBoundingClientRect();
 scroll=still()?0:clamp(-r.top/r.height);visible=r.bottom>0;
 stage.style.setProperty('--drift',scroll*125+'px');
 frames.forEach((el,i)=>{
 const box=el.getBoundingClientRect(),p=still()?0:clamp((box.top-innerHeight*.18)/innerHeight,-.3,1);
 el.style.setProperty('--tilt',(-9+p*39)+'deg');
 el.style.setProperty('--twist',(4-p*16)+'deg');
 el.style.setProperty('--slide',p*23+'%');
 const next=frames[i+1];el.style.setProperty('--size',!still()&&next?1-.06*clamp(1-next.getBoundingClientRect().top/innerHeight):1)
 });
}
function queue(){if(!queued){queued=true;requestAnimationFrame(update)}}
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);update();
new MutationObserver(()=>{queue();reset()}).observe(document.documentElement,{attributeFilter:['class']});
const btn=document.querySelector('#motion');
function label(){btn.setAttribute('aria-label',still()?'Turn motion on':'Pause motion')}
label();new MutationObserver(label).observe(btn,{childList:true});
if(!stage)return;
const time=document.querySelector('#localtime'),clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'});
function tick(){time.textContent=clock.format(new Date())+' IST'}tick();setInterval(tick,15000);
let vx=0,vy=0,stamp=0;
let spin=0,elev=0,tx=0,ty=0,px=0,py=0,drag=false,lastX=0,lastY=0,elapsed=0,last=0,interval=32,draw=null,current=0,change=1;
const gradient=document.querySelector('#foil');
function loop(now){
 requestAnimationFrame(loop);
 const fixed=still();
 if(!visible||document.hidden||now-last<interval)return;
 if(still()&&canvas.dataset.static==='yes'&&change===1)return;
 const dt=Math.min(65,now-last)/1000;last=now;
 if(fixed){vx=vy=0}else{
 elapsed+=dt;
 if(!drag){spin+=vx*dt;elev+=vy*dt;vx*=Math.exp(-5.3*dt);vy*=Math.exp(-5.3*dt)}
 }
 px+=(tx-px)*.085;py+=(ty-py)*.085;
 const shift=fixed?-1:clamp((elapsed%5.5)/2.8)*2-1;
 gradient.setAttribute('x1',shift);gradient.setAttribute('x2',shift+1);
 if(!draw){
  change=1;canvas.dataset.static=fixed?'yes':'no';model.style.rotate=(spin*50+scroll*80+(fixed?0:Math.sin(elapsed*.6)*9+px*22))+'deg';
  model.style.translate='0 '+(fixed?0:Math.sin(elapsed*1.1)*2)+'%';
  return
 }
 if(fixed&&change===1&&canvas.dataset.static==='yes')return;
 canvas.dataset.static=fixed?'yes':'no';
 change=fixed?1:Math.min(1,change+dt*2.4);
 const t=fixed?0:elapsed;
 draw(current,spin+Math.sin(t*.52)*.63+scroll*3.2+(fixed?0:px*.46),elev+Math.sin(t*.65)*.35+(fixed?0:py*.36)+scroll*1.3,t*.235+scroll*.8+(1-change)**2*.95,Math.sin(t*1.15)*.034,1-.18*(1-change)**2);
}
requestAnimationFrame(loop);
function reset(){if(!canvas)return;canvas.dataset.static='no'}
canvas.parentNode.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;vx=vy=0;stamp=e.timeStamp;drag=true;lastX=e.clientX;lastY=e.clientY;canvas.parentNode.setPointerCapture(e.pointerId)});
canvas.parentNode.addEventListener('pointermove',e=>{if(!drag||!e.isPrimary)return;
 const ms=Math.max(12,e.timeStamp-stamp);stamp=e.timeStamp;
 vx=clamp((e.clientX-lastX)*12/ms,-4,4);vy=clamp((e.clientY-lastY)*9/ms,-3,3);
 spin+=(e.clientX-lastX)*.012;elev+=(e.clientY-lastY)*.009;lastX=e.clientX;lastY=e.clientY;reset()});
canvas.parentNode.onlostpointercapture=e=>{if(e.timeStamp-stamp>90)vx=vy=0;drag=false};
canvas.parentNode.onpointercancel=()=>{vx=vy=0;drag=false};
stage.addEventListener('pointerleave',()=>{tx=ty=0});
stage.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||drag)return;const r=stage.getBoundingClientRect();tx=(e.clientX-r.left)/r.width-.5;ty=(e.clientY-r.top)/r.height-.5});
canvas.parentNode.addEventListener('keydown',e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();spin+=e.key==='ArrowRight'?.32:e.key==='ArrowLeft'?-.32:0;elev+=e.key==='ArrowDown'?.32:e.key==='ArrowUp'?-.32:0;reset()});
new MutationObserver(()=>{current=Number(document.querySelector('.sample[aria-pressed=true]').dataset.index)-1;change=0;reset()}).observe(model,{attributes:true,attributeFilter:['src']});
canvas.parentNode.tabIndex=0;
canvas.parentNode.setAttribute('role','group');
canvas.parentNode.setAttribute('aria-label','Sculpture. Drag or use arrow keys to rotate.');
canvas.removeAttribute('tabindex');
model.draggable=false;
async function init(){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
 if(!gl)return;
 const data=await (await fetch('/forms.json')).json();
 const info=gl.getExtension('WEBGL_debug_renderer_info');
 const software=info&&/swiftshader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
 if(software)return;
 const program=gl.createProgram();
 function shader(type,src){
 const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
 gl.attachShader(program,sh)}
 shader(gl.VERTEX_SHADER,`#version 300 es
 precision highp float;
 layout(location=0) in vec3 disc;
 layout(location=1) in vec3 center;
 layout(location=2) in vec3 side;
 layout(location=3) in vec3 up;
 layout(location=4) in vec3 axis;
 uniform vec3 angles;uniform vec2 moveScale;
 out vec3 norm;out vec3 pos;out float ao;
 mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
 vec3 rotate3(vec3 p){p.yz=turn(angles.x)*p.yz;p.xz=turn(angles.y)*p.xz;p.xy=turn(angles.z)*p.xy;return p;}
 void main(){
 vec3 radial=cos(disc.z)*side+sin(disc.z)*up;
 vec3 p=rotate3(center+radial*disc.x+disc.y*axis);
 float a=disc.y;
 vec3 n=normalize(normalize(radial)*(1.-pow(abs(a),4.))+normalize(axis)*a*.69);
 norm=rotate3(n);pos=p;
 ao=clamp(.42+(.58*pow(disc.x,9.))-.16*a*a,.24,1.);
 float w=1.-p.z*.024;
 gl_Position=vec4(p.xy*moveScale.y/4.45+vec2(0.,moveScale.x),-p.z*.12,w);
 }`);
 shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;in vec3 norm;in vec3 pos;in float ao;out vec4 col;
 uniform int material;
 void main(){
 vec3 n=normalize(norm),v=normalize(vec3(0.,0.,26.)-pos),r=reflect(-v,n);
 float f=pow(1.-abs(dot(v,n)),3.);
 float key=max(dot(n,normalize(vec3(-.65,.95,.74))),0.);
 float soft=max(dot(n,normalize(vec3(.65,-.25,.55))),0.);
 float band=pow(max(dot(r,normalize(vec3(-.5,.85,.45))),0.),9.);
 float strip=pow(max(0.,1.-abs(r.x+.32*r.y-.5)),12.);
 float rim=pow(max(0.,dot(n,normalize(vec3(.5,.8,-.28)))),4.);
 vec3 base=material==0?vec3(1.,.103,.012):vec3(.91,.78,.65);
 vec3 c=base*(.18+key*1.22+soft*.49)*ao*ao;
 c+=vec3(1.,.52,.21)*rim*.65*ao;
 c+=vec3(1.,.93,.81)*(band*.74+strip*.46+f*.47)*ao;
 if(material==2){
 float y=r.y+.37*r.x+.24*sin(3.*r.z);
 float env=.05+.72*smoothstep(-.04,.12,y)-.64*smoothstep(.46,.55,y)+.8*smoothstep(.74,.77,y)+.6*exp(-abs(y+.54)*14.);
 c=vec3(.79,.85,1.)*(env+strip+f*.8)*ao+vec3(.4,.18,.11)*rim;
 }
 c=pow(max(c,vec3(.0)),vec3(.48));col=vec4(c,1.);
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const pts=[],idx=[],profile=[[0,-1],[.9,-1],[.96,-.9],[.99,-.58],[1,0],[.99,.58],[.96,.9],[.9,1],[0,1]],N=software?18:36;
 profile.forEach(([rad,a],i)=>{for(let j=0;j<N;j++){pts.push(rad,a,j*2*Math.PI/N);if(i){const x=i*N+j,y=i*N+(j+1)%N;idx.push(x-N,y-N,y,y,x,x-N)}}});
 function buffer(type,array){const b=gl.createBuffer();gl.bindBuffer(type,b);gl.bufferData(type,array,gl.STATIC_DRAW);return b}
 buffer(gl.ARRAY_BUFFER,new Float32Array(pts));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
 buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx));
 const groups=data.map(d=>buffer(gl.ARRAY_BUFFER,new Float32Array(d.flat())));
 const u=k=>gl.getUniformLocation(program,k),angles=u('angles'),offset=u('moveScale'),mat=u('material');
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 function resize(){const size=Math.min(software?368:880,Math.ceil(canvas.clientWidth*Math.min(devicePixelRatio,1.5)));canvas.width=canvas.height=size;gl.viewport(0,0,size,size);reset()}
 resize();new ResizeObserver(resize).observe(canvas);
 canvas.addEventListener('webglcontextlost',()=>{draw=null;canvas.classList.remove('running');canvas.parentElement.classList.remove('rendered')});
 let prev=-1;
 draw=(i,y,x,z,dy,scale)=>{
 if(i!==prev){gl.bindBuffer(gl.ARRAY_BUFFER,groups[i]);for(let k=1;k<=4;k++){gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,3,gl.FLOAT,false,48,(k-1)*12);gl.vertexAttribDivisor(k,1)}prev=i}
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform3f(angles,x,y,z);gl.uniform2f(offset,dy,scale);gl.uniform1i(mat,i);
 gl.drawElementsInstanced(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0,data[i].length);
 if(!canvas.classList.contains('running')){canvas.classList.add('running');canvas.parentElement.classList.add('rendered')}
 };
}
init().catch(e=>{console.warn(String(e));canvas.hidden=true});
})();
