(()=>{
 const html=document.documentElement, motion=()=>!html.classList.contains('still');
 const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',hourCycle:'h23'});
 function jaipur(){
  const hour=Number(clock.format(new Date()));
  html.dataset.jaipur=hour<6||hour>=20?'night':hour<11?'morning':hour<17?'day':'sunset'
 }
 jaipur();setInterval(jaipur,60000);
 const sign=document.querySelector('.sign50'),shine=document.getElementById('metal50');
 function light(x,y){shine.setAttribute('cx',x);shine.setAttribute('cy',y)}
 sign.addEventListener('pointermove',e=>{
  if(!motion())return;
  const r=sign.getBoundingClientRect();light((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
 });
 sign.addEventListener('pointerleave',()=>light(.48,.45));
 const buttons=Array.from(document.querySelectorAll('#top .btn,.end .btn,.copy .btn,.intro .btn'));
 let near,ticket;
 function release(){if(near)near.style.removeProperty('translate');near=null}
 if(matchMedia('(any-pointer:fine)').matches){
  document.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse'||ticket)return;
   ticket=requestAnimationFrame(()=>{
    ticket=null;if(!motion()){release();return}
    let found=false;
    for(const b of buttons){
     const r=b.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
     const distance=Math.hypot(Math.max(0,Math.abs(x)-r.width/2),Math.max(0,Math.abs(y)-r.height/2));
     if(distance>14||!r.width)continue;
     if(near!==b)release();near=b;found=true;
     const pull=(1-distance/14);
     b.style.translate=Math.max(-5,Math.min(5,x*.075))*pull+'px '+y*.12*pull+'px';break
    }
    if(!found)release()
   })
  },{passive:true});
  addEventListener('scroll',release,{passive:true});document.documentElement.addEventListener('pointerleave',release);
 }
 const observe=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){observe.unobserve(e.target);if(motion())e.target.classList.add('rise50')}
 },{threshold:.1});
 document.querySelectorAll('.offers>h2,#work>h2,.founder h2,.answers h2,.end h2,.intro h1,#process h2,.svc').forEach(el=>observe.observe(el));
 // Animate the arriving content without capturing the previous page.
 const main=document.querySelector('main');
 let arrival;
 function enter(){
  if(!main||!motion()||!main.animate)return;
  arrival?.cancel();
  arrival=main.animate([{opacity:.42,translate:'0 9px'},{opacity:1,translate:'0 0'}],{duration:315,easing:'cubic-bezier(.2,.8,.2,1)'})
 }
 if(main?.querySelector('#client')){
  const ready=new MutationObserver(()=>{ready.disconnect();enter()});
  ready.observe(document.querySelector('#client'),{childList:true})
 }else enter();
 addEventListener('pageshow',e=>{if(e.persisted)enter()});
 new MutationObserver(()=>{if(!motion()){arrival?.cancel();release();light(.48,.45)}}).observe(html,{attributeFilter:['class']})
})();
