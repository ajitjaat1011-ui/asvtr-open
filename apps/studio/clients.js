(()=>{
const q=s=>document.querySelector(s),root=q('#client'),page=root?.dataset.page,params=new URLSearchParams(location.search),notice=q('#notice');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const compact=matchMedia('(max-width:740px)');
const prefs=q('.appearance'),settings=q('#settings');
function expand(value){settings.setAttribute('aria-expanded',String(value))}
function positionControls(){
 menu(false);expand(false);
 if(compact.matches)q('#links').append(prefs);
 else q('header .actions').prepend(prefs);
}
q('#menu').addEventListener('click',e=>{if(e.detail===0&&q('#links').classList.contains('open'))q('#links a').focus()});
settings.onclick=()=>expand(settings.getAttribute('aria-expanded')!=='true');
function dismiss(e){
 if(!prefs.contains(e.target))expand(false);
 if(!q('#links').contains(e.target)&&!q('#menu').contains(e.target))menu(false);
}
document.addEventListener('click',dismiss);
document.addEventListener('focusin',dismiss);
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return;
 if(settings.getAttribute('aria-expanded')==='true'){expand(false);settings.focus()}
 else if(compact.matches&&q('#links').contains(document.activeElement))q('#menu').focus()
});
positionControls();compact.addEventListener('change',positionControls);
let me=null,brief={},record=null,projects=[],archived=false,offline=false;
async function api(path,body){
 const r=await fetch('/api/'+path,{method:body?'POST':'GET',cache:'no-store',credentials:'same-origin',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(20000)});
 if(!r.headers.get('content-type')?.includes('application/json'))throw Error('The studio server did not respond. Please retry.');
 const data=await r.json();if(!r.ok)throw Error(data.error||'Please try again.');return data
}
function error(e){const inline=q('#formError');if(inline){inline.textContent=e.message||String(e);inline.hidden=false;return}if(!notice)return;notice.hidden=false;notice.textContent=e.message||String(e);notice.scrollIntoView({block:'center'})}
function paint(s){notice.hidden=true;root.innerHTML=s;window.scrollTo(0,0)}
function go(path){location.assign(path)}
function field(label,name,type='text',value='',attrs='required maxlength="80"'){
 return '<label>'+label+(attrs.includes('required')?' *':'')+(type==='area'?'<textarea name="'+name+'" '+attrs+'>'+esc(value)+'</textarea>':'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'>')+'</label>'
}
function select(label,name,options,value){return '<label>'+label+' *<select name="'+name+'" required>'+options.map(v=>'<option '+(value===v?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'}
const button=(act,title,cls='btn')=>'<button type="button" class="'+cls+'" data-act="'+act+'">'+title+'</button>';
const heading=(tag,title,para='')=>'<div class="tag">'+tag+'</div><h1>'+title+'</h1>'+(para?'<p>'+para+'</p>':'');
const userFields=p=>field('Full name','display','text',p.display,'required autocomplete="name" maxlength="80"')+field('Email','email','email',p.email,'required autocomplete="email" maxlength="150"')+field('Phone / WhatsApp (optional)','phone','tel',p.phone,'autocomplete="tel" maxlength="24" pattern="[0-9+() \\-]{7,24}"');
const routes={'website-build':'Website build','logo-design':'Logo design','graphic-design':'Graphic design','basic-apk-app':'Android app','custom-project':'Custom project'};
const labels={title:'Project name',service:'Service',company:'Business',goal:'Brief',features:'Features',style:'Style / references',extras:'Extras',deadline:'Timeline',display:'Name',email:'Email',phone:'Phone',contact:'Preferred reply'};
const back=params.get('next')==='checkout'?'/checkout?resume=1':'/dashboard',suffix=back.startsWith('/checkout')?'?next=checkout':'';
function account(){
 const signup=page==='signup',reset=page==='forgot',login=page==='login';
 const title=signup?'Create account':reset?'Reset password':'Sign in';
 const handle=field('Username','handle','text','','required autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="32" pattern="[A-Za-z0-9_]{4,32}" title="4–32 letters, numbers or underscores" placeholder="'+(signup?'Choose a username':'Your username')+'"');
 const eye='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M3 3L21 21"/></svg>';
 function secret(name,label,hint){
  return '<div class="passrow"><label for="a-'+name+'">'+label+' *</label><div><input id="a-'+name+'" name="'+name+'" type="password" required minlength="12" maxlength="128" placeholder="'+hint+'" autocomplete="'+(login?'current':'new')+'-password"><button type="button" class="peek" aria-label="Show '+label.toLowerCase()+'" aria-pressed="false">'+eye+'</button></div></div>'
 }
 const hero=q('#scene').innerHTML;
 paint('<div class="entry"><aside class="postcard">'+hero+'</aside><form id="account" class="'+page+'">'+
 '<div class="authswitch"><a href="/login'+suffix+'" '+(login?'aria-current="page"':'')+'>Sign in</a><a href="/signup'+suffix+'" '+(signup?'aria-current="page"':'')+'>Sign up</a></div>'+
 '<h1>'+(signup?'Create your <em>account.</em>':login?'Welcome <em>back.</em>':'Reset your <em>password.</em>')+'</h1>'+
 '<p class="hint">'+(signup?'Save briefs and track your projects in one place.':login?'Sign in to see your projects and studio updates.':'Use the recovery code you saved when you signed up.')+'</p>'+
 (signup?'<div class="fields47">'+field('Full name','display','text','','required maxlength="80" autocomplete="name" placeholder="Your full name"')+handle+'</div>'+field('Email','email','email','','required maxlength="150" autocomplete="email" placeholder="you@example.com"'):handle)+
 (reset?field('Recovery code','code','password','','required maxlength="100" autocomplete="off" placeholder="Enter your saved code"'):'')+
 (signup?'<div class="fields47">':'')+
 secret('password',reset?'New password':'Password',login?'Enter your password':'12+ characters')+
 (login?'<a class="forgot47" href="/forgot'+suffix+'">Forgot password?</a>':secret('confirm','Confirm password','Repeat password'))+(signup?'</div>':'')+
 (signup?'<p class="guide">Username · 4–32 letters, numbers or underscores. <a href="/privacy">Privacy</a></p>':'')+
 '<div id="formError" role="alert" hidden></div><button class="btn submit47">'+title+' <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></button>'+
 '<a class="guest47" href="'+(suffix?back:'/checkout')+'">Continue as guest</a></form></div>');
 root.querySelectorAll('.peek').forEach(el=>el.onclick=()=>{
  const input=el.previousElementSibling,visible=input.type==='password';
  input.type=visible?'text':'password';el.setAttribute('aria-pressed',String(visible));
  el.setAttribute('aria-label',(visible?'Hide ':'Show ')+input.labels[0].textContent.replace(' *','').toLowerCase())
 });
 q('#account').oninput=()=>{q('#formError').hidden=true};
}
const toolbar=()=>'<div class="tools"><a href="/dashboard">My projects</a><a href="/profile">Profile</a>'+(me.staff?'<a href="/admin">Studio inbox</a>':'')+button('logout','Sign out','text')+'</div>';
function profile(){
 paint(toolbar()+'<div class="accountgrid"><div>'+heading('Client profile',esc(me.display),'<b>@'+esc(me.handle)+'</b> · Contact information is self-reported. Changes apply to new briefs.')+'<a class="btn" href="/dashboard">My projects</a></div><form class="box" id="profile">'+userFields(me)+'<button class="btn">Save profile</button></form></div>')
}
function summary(b){return '<dl>'+Object.entries(labels).filter(([k])=>b[k]).map(([k,v])=>'<dt>'+v+'</dt><dd>'+esc(b[k])+'</dd>').join('')+'</dl>'}
const states=['Requested','Discussing','In progress','Ready for review','Completed','Cancelled'];
let hide50;
function toast(text){
 const el=q('#toast50');if(!el)return;
 clearTimeout(hide50);el.textContent=text;el.classList.add('show');
 hide50=setTimeout(()=>{el.classList.remove('show');el.textContent=''},3200)
}
function overview(list){
 const count=state=>list.filter(p=>p.state===state).length;
 const active=list.filter(p=>['Requested','Discussing','In progress','Ready for review'].includes(p.state)).length;
 return '<div class="stats50">'+[['Drafts',count('Draft')],['Active',active],['Completed',count('Completed')]].map(([l,n])=>'<div><strong>'+n+'</strong>'+l+'</div>').join('')+'</div>'
}
function progress50(p){
 const steps=['Draft',...states.slice(0,5)],i=steps.indexOf(p.state);
 if(i<0)return '';
 return '<span class="strip50" aria-label="Stage '+(i+1)+' of 6">'+steps.map((_,n)=>'<i class="'+(n<=i?'lit':'')+'"></i>').join('')+'</span>'
}
function timeline50(p){
 const date=t=>new Date(t).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'})+' IST';
 const stages=['Brief','Request','Discussion','Build','Review','Delivery'];
 const i=['Draft',...states].indexOf(p.state);
 return '<section class="history50">'+(i>=0&&i<6?'<ol aria-label="Project stages">'+stages.map((name,k)=>'<li '+(k===i?'aria-current="step"':'')+'>'+name+'</li>').join('')+'</ol>':'')+
 '<div><strong>Project activity</strong><p>Created · '+date(p.created)+'</p>'+(p.updated!==p.created?'<p>Last updated · '+date(p.updated)+'</p>':'')+
 (p.state==='Draft'?'<p>Private draft. Submit it when you’re ready for the studio to review it.</p>':'')+'</div></section>'
}
async function dashboard(){
 const staff=page==='admin';
 if(staff&&!me.staff)return paint(toolbar()+heading('Client studio','My projects')+'<a class="btn" href="/dashboard">Open your workspace</a>');
 projects=(await api(staff?'studio':'projects')).projects;
 const list=projects.filter(p=>staff||!!p.archived===archived);
 paint(toolbar()+heading(staff?'Project requests':'Welcome, '+esc(me.display),staff?'Studio inbox':'My <em>projects.</em>')+
 (!staff?overview(list)+'<div class="tools"><a class="btn" href="/checkout">New project +</a>'+button('switch',archived?'Active projects':'Archived ('+projects.filter(p=>p.archived).length+')','text')+'</div>':'')+
 (list.length?list.map(p=>'<details class="project box" data-id="'+p.id+'"><summary><span class="badge">'+esc(p.state)+'</span><b>'+esc(p.brief.title)+'</b><small>'+esc(p.brief.service)+' · '+new Date(p.updated).toLocaleDateString('en-IN')+'</small>'+progress50(p)+'</summary>'+timeline50(p)+
 (p.note?'<div class="update"><b>Studio update</b><p>'+esc(p.note)+'</p></div>':'')+summary(p.brief)+
 (staff?'<form id="manage-'+p.id+'">'+select('Project stage','state',states,p.state)+field('Update visible to the client','note','area',p.note,'maxlength="600"')+'<button class="btn">Publish update</button></form>':
 '<div class="tools"><a class="btn" href="/checkout?id='+p.id+'">'+(p.state==='Draft'?'Edit or review':'Share details')+'</a>'+button('archive',p.archived?'Restore':'Archive','text')+(p.state==='Draft'?button('discard','Delete draft','text'):'')+'</div>')+'</details>').join(''):
 '<div class="box"><h3>'+(archived?'No archived projects':'No projects yet')+'</h3><p>'+(staff?'Submitted requests will appear here.':'Drafts stay in your account. Submit a brief when you want the studio to review it.')+'</p></div>'))
}
function stage(n,content){
 paint((me?toolbar():'')+'<div class="checkoutgrid"><aside>'+heading('Project checkout','Plan your <em>project.</em>','No payment here. We’ll discuss your brief and quote before you decide.')+
 '<ol class="trail">'+['Contact details','Project brief','Review & share'].map((x,i)=>'<li class="'+(n===i?'current':'')+'">0'+(i+1)+' &nbsp; '+x+'</li>').join('')+'</ol>'+
 (!me&&!offline?'<p>Here as a guest? '+button('signin','Sign in to save','text')+'</p>':offline?'<p>Account services are offline. You can still share a guest brief.</p>':'')+'</aside><div class="box">'+content+'</div></div>')
}
function collect(){
 const f=q('#wizard');if(f)Object.assign(brief,Object.fromEntries(new FormData(f)))
}
function details(){
 stage(0,'<form id="wizard" data-step="0"><h2>How can we reach you?</h2>'+userFields(brief)+field('Business or organisation (optional)','company','text',brief.company,'maxlength="90"')+select('Preferred reply','contact',['Email','WhatsApp','Phone call'],brief.contact)+'<button class="btn">Next · Project brief</button><p>* Required fields. <a href="/privacy">Privacy</a></p></form>')
}
function describe(){
 stage(1,'<form id="wizard" data-step="1"><h2>What are we building?</h2>'+field('Project name','title','text',brief.title,'required maxlength="90"')+select('Service','service',Object.values(routes),brief.service)+field('What do you need and who is it for?','goal','area',brief.goal,'required maxlength="900"')+field('Key pages or features (optional)','features','area',brief.features,'maxlength="500"')+field('Design direction or reference links (optional)','style','text',brief.style,'maxlength="250"')+field('Extras (optional)','extras','text',brief.extras,'maxlength="180"')+field('Preferred timeline','deadline','text',brief.deadline,'required maxlength="90" placeholder="A date or Flexible"')+'<p>Leave out passwords, financial information and confidential documents.</p><div class="tools">'+button('details','Back','text')+'<button class="btn">Review brief</button></div></form>')
}
function shareText(){
 return ['AS&VTR Studio · Project enquiry',record&&record.state!=='Draft'?'Reference: '+record.id:'',...Object.entries(labels).filter(([k])=>brief[k]).map(([k,v])=>v+': '+brief[k])].filter(Boolean).join('\n')
}
function review(){
 const sent=record&&record.state!=='Draft';
 stage(2,'<h2>'+(sent?'Project requested':'Review your brief')+'</h2><p>'+(sent?'The studio can now see your request. Check My projects for updates.':'Check every detail before sharing. No charge or commitment.')+'</p>'+summary(brief)+
 (!sent?'<div class="tools">'+button('details','Edit contact','text')+button('describe','Edit brief','text')+'</div>':'')+
 (me&&!sent?'<div class="requestbox"><h3>Keep track online</h3><p>Save a private draft, or submit to the studio inbox for review. Submitting locks this version. You can also share it below.</p><div class="tools">'+button('request','Request project')+button('save','Save draft','text')+'</div></div>':me?'<a class="text" href="/dashboard">My projects</a>':'<p>Guest briefs are not saved to a profile. '+button('signin','Sign in to save','text')+'</p>')+
 '<div class="sharebox"><h3>Share your brief</h3><p>Choose a channel to open a draft with the details above. Press Send in that app. Opening a draft does not confirm delivery.</p>'+button('email','Email the studio','share')+button('wa1','WhatsApp · 0000000000','share')+button('wa2','WhatsApp · 0000000000','share')+button('copy','Copy brief','text')+'<p id="feedback" role="status"></p><textarea id="plain" readonly hidden aria-label="Brief to copy"></textarea></div>')
}
async function checkout(){
 const id=params.get('id');
 if(id){
  if(!me)return paint(heading('My projects','Sign in to view this project')+'<a href="/login" class="btn">Sign in</a>');
  record=(await api('projects')).projects.find(x=>x.id===id);
  if(!record)return paint(toolbar()+heading('Project','Project unavailable'));
  brief={...record.brief};return review()
 }
 if(params.get('resume')){
  try{const data=sessionStorage.getItem('asvtr-resume');sessionStorage.removeItem('asvtr-resume');if(data){const v=JSON.parse(data);brief=v.brief;history.replaceState(null,'','/checkout');return v.step===2?review():v.step===1?describe():details()}}catch{}
 }
 brief={display:me?.display||'',phone:me?.phone||'',email:me?.email||'',service:Object.hasOwn(routes,params.get('service'))?routes[params.get('service')]:'Custom project',extras:(params.get('extras')||'').slice(0,180)};
 details()
}
async function save(){
 const r=await api('projects/save',{id:record?.id,updated:record?.updated,brief});
 record=(await api('projects')).projects.find(x=>x.id===r.id);
 if(!record)throw Error('Reopen your saved draft in My projects.');
 history.replaceState(null,'','/checkout?id='+record.id)
}
async function act(a,el){
 const p=projects.find(x=>x.id===el.closest('[data-id]')?.dataset.id);
 if(a==='logout'){await api('auth/logout',{});try{sessionStorage.removeItem('asvtr-resume')}catch{}return go('/login')}
 if(a==='details'){collect();return details()}
 if(a==='describe')return describe();
 if(a==='signin'){
  collect();try{sessionStorage.setItem('asvtr-resume',JSON.stringify({brief,step:Number(q('#wizard')?.dataset.step??2)}))}catch{throw Error('Enable tab storage to keep this brief while signing in.')}
  return go('/login?next=checkout')
 }
 if(a==='save'||a==='request'){
  await save();
  if(a==='save'){try{sessionStorage.setItem('saved50',record.id)}catch{}return go('/dashboard')}
  await api('projects/submit',{id:record.id,updated:record.updated});record.state='Requested';toast('Request sent to the studio');return review()
 }
 if(a==='switch'){archived=!archived;return dashboard()}
 if(a==='archive'){await api('projects/archive',{id:p.id,archived:!p.archived});toast(p.archived?'Project restored':'Project archived');return dashboard()}
 if(a==='discard'&&confirm('Permanently delete this draft?')){await api('projects/delete',{id:p.id});toast('Draft deleted');return dashboard()}
 if(['email','wa1','wa2','copy'].includes(a)){
  const text=shareText(),encoded=encodeURIComponent(text),msg=q('#feedback');
  if(a==='copy'||encoded.length>1750){
   try{await navigator.clipboard.writeText(text);msg.textContent='Brief copied. Paste it into your message.'}catch{q('#plain').hidden=false;q('#plain').value=text;q('#plain').select();msg.textContent='Copy the selected brief, then paste it into your message.';if(a!=='copy'){const l=document.createElement('a');l.className='text';l.textContent='Open app after copying';l.href=a==='email'?'mailto:contact@example.invalid':'https://example.invalid/contact/'+(a==='wa1'?'0000000000':'0000000000');l.target='_blank';l.rel='noopener noreferrer';msg.append(l)}return}
   if(a==='copy')return
  }
  const body=encoded.length>1750?'':encoded;
  if(a==='email')go('mailto:contact@example.invalid?subject='+encodeURIComponent('Project enquiry — '+brief.title)+'&body='+body);
  else window.open('https://example.invalid/contact/'+(a==='wa1'?'0000000000':'0000000000')+'?text='+body,'_blank','noopener,noreferrer');
  if(body)msg.textContent='Finish sending in your app. If it didn’t open, copy the brief and email contact@example.invalid.'
 }
}
async function submit(f){
 const b=Object.fromEntries(new FormData(f));
 if(f.id==='account'){
  if(page!=='login'&&b.password!==b.confirm)throw Error('The passwords don’t match.');
  delete b.confirm;
  const result=await api('auth/'+(page==='forgot'?'reset':page),b);
  if(!result.recovery)return go(back);
  return paint('<div class="box keybox"><h2>Save your recovery code</h2><p>Store this once-only code in a password manager with your username <b>'+esc(b.handle.toLowerCase())+'</b>. You need both to reset your password. Never send this code to anyone.</p><code>'+esc(result.recovery)+'</code><a class="btn" href="'+back+'">I saved my code · Continue</a></div>')
 }
 if(f.id==='profile'){await api('profile',b);me={...me,...b};profile();toast('Profile updated');return}
 if(f.id==='wizard'){
  collect();
  if(f.dataset.step==='0'){
   if(!b.display.trim()||(b.contact!=='Email'&&!b.phone.trim()))throw Error('Enter your name and a phone number for WhatsApp or calls.');return describe()
  }
  if(!b.goal.trim()||!b.title.trim()||!b.deadline.trim())throw Error('Add your project name, brief and timeline.');return review()
 }
 if(f.id.startsWith('manage-')){const id=f.id.slice(7);await api('studio/update',{...b,id,updated:projects.find(p=>p.id===id).updated});toast('Update published');return dashboard()}
}
let busy=false;
async function run(fn){
 if(busy)return;busy=true;notice.hidden=true;root.setAttribute('aria-busy','true');
 try{await fn()}catch(e){error(e)}finally{busy=false;root.removeAttribute('aria-busy')}
}
async function start(){
 try{me=(await api('auth/me')).user}catch{offline=true}
 const link=q('.accountLink');if(!me&&link&&suffix)link.href='/login'+suffix;if(me&&link){link.querySelector('b').textContent='My projects';link.href='/dashboard'}
 if(!root)return;
 root.addEventListener('submit',e=>{e.preventDefault();run(()=>submit(e.target))});
 root.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(el)run(()=>act(el.dataset.act,el))});
 root.addEventListener('change',e=>{if(e.target.name==='service'&&q('[name=extras]'))q('[name=extras]').value=''});
 if(page==='checkout')return checkout();
 if(offline)return paint(heading('Client studio','Connection interrupted','Please reload to reconnect.')+'<a class="text" href="/checkout">Continue as guest</a>');
 if(['login','signup','forgot'].includes(page)){if(me)return location.replace(back);return account()}
 if(!me)return location.replace('/login');
 if(page==='profile')return profile();
 await dashboard()
 if(page==='dashboard')try{
 const saved=sessionStorage.getItem('saved50');sessionStorage.removeItem('saved50');
 if(saved&&projects.some(p=>p.id===saved&&p.state==='Draft'))toast('Private draft saved')
 }catch{}
}
addEventListener('pageshow',e=>{if(e.persisted&&root)location.reload()});
start().catch(error)
})();

(()=>{
 const html=document.documentElement, solid=document.querySelector('#solid'),system=matchMedia('(prefers-reduced-transparency: reduce)');
 let choice;
 try{choice=localStorage.getItem('studio-solid')}catch{}
 function transparency(){
  const active=system.matches||choice==='yes';
  html.classList.toggle('solid',active);
  solid.disabled=system.matches;
  solid.setAttribute('aria-pressed',String(active))
 }
 solid.onclick=()=>{choice=choice==='yes'?'no':'yes';try{localStorage.setItem('studio-solid',choice)}catch{}transparency()};
 system.addEventListener('change',transparency);transparency();
 const nav=document.querySelector('#links'),active=nav.querySelector('[aria-current]'),wide=matchMedia('(min-width:741px)');
 function lens(a){
   if(!wide.matches||!a){nav.classList.remove('lens');return}
   const prev=parseFloat(nav.style.getPropertyValue('--lx'));
   if(nav.classList.contains('lens')&&prev!==a.offsetLeft&&!html.classList.contains('still')){
     nav.style.setProperty('--pull',String(1+Math.min(.6,Math.abs(prev-a.offsetLeft)/340)));
     nav.classList.remove('stretch50');void nav.offsetWidth;nav.classList.add('stretch50')
   }
   nav.style.setProperty('--lx',a.offsetLeft+'px');nav.style.setProperty('--lw',a.offsetWidth+'px');nav.classList.add('lens')
 }
 for (const link of nav.querySelectorAll(':scope>a')){
   link.addEventListener('pointerenter',()=>lens(link));
   link.addEventListener('focus',()=>lens(link))
 }
 nav.addEventListener('pointerleave',()=>lens(nav.querySelector('a:focus-visible')||active));
 nav.addEventListener('focusout',()=>lens(active));
 new ResizeObserver(()=>lens(active)).observe(nav);
 document.querySelectorAll('#top,.svc,.entry,.facts,section.end,.box').forEach(el=>{
  el.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse'||html.matches('.still,.solid'))return;
   const r=el.getBoundingClientRect();
   el.style.setProperty('--glint',Math.round(100*(e.clientX-r.left)/r.width)+'%')
  },{passive:true});
  el.addEventListener('pointerleave',()=>el.style.removeProperty('--glint'))
 })
})();
