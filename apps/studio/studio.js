const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
try{document.documentElement.classList.toggle('light',localStorage.getItem('studio-theme')==='light')}catch{}
const syncTheme=()=>$('#theme').setAttribute('aria-pressed',String(document.documentElement.classList.contains('light')));
syncTheme();
$('#theme').onclick=()=>{let l=document.documentElement.classList.toggle('light');syncTheme();try{localStorage.setItem('studio-theme',l?'light':'dark')}catch{}};
function menu(open){$('nav').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',open)}
$('#menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
let mode=0;
$('.watch')?.addEventListener('click',()=>{mode=(mode+1)%3;let [a,b,c]=[['ORBIT','10:24','● 6,840 STEPS'],['WORKOUT','24:44','126 BPM'],['STEPS','6840','GOAL 10,000']][mode];$('.face b').textContent=a;$('.face strong').textContent=b;$('.face small').textContent=c;$('.watch circle:last-child').setAttribute('stroke',['#ff602c','#38dbb0','#67aaff'][mode])});
all('.tasks input').forEach(x=>x.onchange=()=>{let n=all('.tasks input:checked').length;$('.tasks progress').value=n;$('.tasks output').textContent=n+' of 3 complete'});
all('.bars button').forEach(b=>b.onclick=()=>{all('.bars button').forEach(v=>v.setAttribute('aria-pressed',v===b));$('#amount').textContent=b.dataset.value});
$('#story')?.addEventListener('click',()=>{const view=$('#chat');let on=view.classList.toggle('story');view.innerHTML=on?'<p style="background:linear-gradient(35deg,#b53d28,#794abe);padding:24px">✦ &nbsp; DESIGN CLUB<br>Issue 01 / New forms</p>':'<p>New cover ready?</p><p>Just finished it ✦</p>';$('#story').textContent=on?'Back to chat':'View story'});
const fmt=n=>'₹'+Number(n).toLocaleString('en-IN'),end=Date.parse('2026-12-27T00:00:00+05:30');
function prices(){
 const sale=Date.now()<end;
 all('.sale').forEach(p=>p.hidden=!sale);
 all('[data-price]').forEach(el=>{el.innerHTML=(sale?'<del>'+fmt(el.dataset.price)+'</del> ':'')+fmt(sale?el.dataset.sale:el.dataset.price)});
 if($('#estimate')){
 const price=$('#estimate [data-price]').dataset,extras=all('[data-addon]:checked'),total=Number(sale?price.sale:price.price)+extras.reduce((n,e)=>n+Number(e.value),0);
 $('#total').textContent=fmt(total);
 const a=$('#estimate .btn'),u=new URL(a.href);u.searchParams.set('extras',extras.map(x=>x.dataset.addon).join(', '));a.href=u.href;
 }}
prices();all('[data-addon]').forEach(el=>el.onchange=prices);window.addEventListener('pageshow',prices);if(end>Date.now()&&end-Date.now()<2147483000)setTimeout(prices,end-Date.now()+50);
const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)'),control=$('#motion'),sculpt=$('.sculpture');
let paused=false;
try{paused=localStorage.getItem('asvtrMotion')==='off'}catch{}
function motion(){
 const running=!paused&&!reduce.matches;
 root.classList.toggle('still',!running);
 control.setAttribute('aria-pressed',String(running));control.disabled=reduce.matches;
 control.textContent=reduce.matches?'Reduced by device':'Animations';
 if(!running&&sculpt){sculpt.style.setProperty('--rx','0deg');sculpt.style.setProperty('--ry','0deg')}
}
control.onclick=()=>{paused=!paused;try{localStorage.setItem('asvtrMotion',paused?'off':'on')}catch{}motion()};
reduce.addEventListener('change',motion);motion();
if(sculpt){
 let latest=0;
 all('.sample').forEach(b=>b.onclick=async()=>{
  const idx=Number(b.dataset.index),label=b.getAttribute('aria-label'),id=++latest;
  const image=new Image();image.src='/form'+idx+'.webp';
  try{await image.decode()}catch{return}
  if(id!==latest)return;
  const model=$('#model');model.src=image.src;model.alt=label+', a ribbed three-dimensional sculpture';
  if(!root.classList.contains('still'))model.animate([{opacity:.35,scale:'.94'},{opacity:1,scale:'1'}],{duration:400,easing:'ease-out'});
  $('#piece').textContent='0'+idx+' / '+label;all('.sample').forEach(x=>x.setAttribute('aria-pressed',String(b===x)));
  sculpt.style.setProperty('--halo',['#fb541d30','#ffd5a733','#969cfa38'][idx-1])
 });
 if(!document.querySelector("#gl"))sculpt.onpointermove=e=>{if(e.pointerType!=='mouse'||root.classList.contains('still'))return;
 const r=sculpt.getBoundingClientRect();sculpt.style.setProperty('--rx',(0.5-(e.clientY-r.top)/r.height)*14+'deg');sculpt.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*18+'deg')};
 sculpt.onpointerleave=()=>{sculpt.style.setProperty('--rx','0deg');sculpt.style.setProperty('--ry','0deg')};
}
if('IntersectionObserver' in window){
 const arrival=new IntersectionObserver(items=>{for(const item of items)if(item.isIntersecting){if(!root.classList.contains('still'))item.target.classList.add('arrive');arrival.unobserve(item.target)}});
 all('.steps li,.products a,.founder,.rows a,.grid article,.box,.wa').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight)arrival.observe(el)});
}
