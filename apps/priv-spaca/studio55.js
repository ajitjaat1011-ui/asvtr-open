(() => {
 const root=document.documentElement, nav=document.getElementById('nav54');
 const dark=matchMedia('(prefers-color-scheme: dark)');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const read=()=>{try{return localStorage.getItem('ps_theme')}catch{return null}};
 function sync(){
   const mode=root.dataset.theme||read();
   const night=mode==='dark'||(mode!=='light'&&dark.matches);
   root.dataset.studio=night?'night':'day';
   document.querySelectorAll('meta[name="theme-color"]').forEach(m=>m.content=night?'#0c0d14':'#f6f4f5');
   for(const btn of document.querySelectorAll('#topThemeBtn,#theme54,#authTheme55')){
     btn.title=night?'Use light mode':'Use dark mode';
     btn.setAttribute('aria-label',btn.title);
     btn.querySelector('svg')?.remove();
     btn.insertAdjacentHTML('afterbegin','<svg class="ico54" aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none">'+(night?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>':'<path d="M21 14A9.4 9.4 0 0 1 10 3a9.4 9.4 0 1 0 11 11Z"/>')+'</svg>');
   }
 }
 sync();
 dark.addEventListener('change',sync);
 new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-theme']});
 if(!nav)return;
 document.getElementById('authTheme55').onclick=()=>{
   const mode=root.dataset.studio==='night'?'light':'dark';
   try{localStorage.setItem('ps_theme',mode)}catch{}
   root.dataset.theme=mode;
   document.querySelectorAll('[data-theme-set]').forEach(b=>b.classList.toggle('active',b.dataset.themeSet===mode));
 };
 // Keep the glass selection fitted to the actual button, including owner layouts.
 const glass=document.createElement('i');
 glass.className='glide55';glass.setAttribute('aria-hidden','true');nav.prepend(glass);
 function move(){
   const a=nav.querySelector('button.active[data-tab]:not(.hidden)');
   glass.hidden=!a?.offsetWidth;
   if(glass.hidden)return;
   const wide=innerWidth>=1100;
   const w=wide?a.offsetWidth:Math.min(a.offsetWidth,64);
   glass.style.width=w+'px';
   glass.style.height=a.offsetHeight+'px';
   glass.style.transform='translate3d('+(a.offsetLeft+(a.offsetWidth-w)/2)+'px,'+a.offsetTop+'px,0)';
 }
 const ro=new ResizeObserver(move);
 ro.observe(nav);
 nav.querySelectorAll('button').forEach(el=>ro.observe(el));
 new MutationObserver(move).observe(nav,{attributes:true,subtree:true,attributeFilter:['class','aria-current']});
 move();
 if(matchMedia('(hover:hover) and (pointer:fine)').matches){
   document.addEventListener('pointermove',e=>{
     if(reduce.matches)return;
     const panel=e.target.closest('.psa-auth-card,#nav54,#friends52,.psa-word-stage');
     if(!panel)return;
     const rect=panel.getBoundingClientRect();
     panel.style.setProperty("--tilt55",((e.clientX-rect.left)/rect.width-.5)*14+"deg");
     panel.style.setProperty('--glint55',(e.clientX-rect.left)*100/rect.width+'%');
   },{passive:true});
 }
})();
