const enc=new TextEncoder();
function random(){return crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','')}
function hex(a){return Array.from(new Uint8Array(a),b=>b.toString(16).padStart(2,'0')).join('')}
async function digest(s){return hex(await crypto.subtle.digest('SHA-256',enc.encode(s)))}
async function derive(p,salt){
 const key=await crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:100000,hash:'SHA-512'},key,512))
}
const cookie='__Host-studio46',life=604800;
function reply(data={},code=200,token){
 const h=new Headers({'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'"});
 if(token!==undefined)h.set('Set-Cookie',cookie+'='+token+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+(token?life:0));
 return new Response(JSON.stringify(data),{status:code,headers:h})
}
function check(ok,message='Check your details and try again.',status=400){if(!ok)throw reply({error:message},status)}
function profile(b){
 const out={};
 for(const [k,max] of Object.entries({display:80,email:150,phone:24})){
  const x=b[k]??'';check(typeof x==='string'&&x.length<=max);out[k]=x.trim()
 }
 check(out.display&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email)&&(!out.phone||/^[+0-9() -]{7,24}$/.test(out.phone)),'Enter your name, email and a valid phone number if provided.');
 return out
}
function project(b){
 const out=profile(b);
 for(const [k,max] of Object.entries({title:90,company:90,service:90,extras:180,goal:900,features:500,style:250,deadline:90,contact:50})){
  const v=b[k]??'';check(typeof v==='string'&&v.length<=max);out[k]=v.trim()
 }
 check(out.title&&out.service&&out.goal&&out.contact,'Complete the required project details.');return out
}
async function api(req,db,url){
 const path=url.pathname.slice(5),now=Date.now();
 check(db,'The project area is temporarily offline. Please try again shortly.',503);
 const stmt=(q,...a)=>db.prepare(q).bind(...a),first=(q,...a)=>stmt(q,...a).first();
 const token=(req.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookie+'='))?.slice(cookie.length+1);
 const sid=token?await digest(token):'';
 const me=sid?await first('SELECT id,handle,display,email,phone,staff FROM accounts a JOIN sessions s ON a.id=s.owner WHERE s.digest=? AND s.expires>?',sid,now):null;
 if(req.method==='GET'){
  if(path==='auth/me')return reply({user:me});
  check(me,'Please sign in.',401);
  if(path==='projects'||(path==='studio'&&me.staff)){
   const staff=path==='studio';
   const {results}=await (staff?db.prepare("SELECT id,brief,state,note,created,updated,archived FROM projects WHERE state!='Draft' ORDER BY updated DESC LIMIT 250"):stmt('SELECT id,brief,state,note,created,updated,archived FROM projects WHERE owner=? ORDER BY updated DESC',me.id)).all();
   return reply({projects:results.map(p=>({...p,brief:JSON.parse(p.brief)}))})
  }
  return reply({error:'Unavailable'},404)
 }
 check(req.method==='POST'&&req.headers.get('Origin')===url.origin&&req.headers.get('Content-Type')?.split(';')[0]==='application/json','Please reload this page.',403);
 check(Number(req.headers.get('Content-Length'))<=16000,'Brief too long.',413);
 const text=await req.text();check(text.length<16000);
 let b;try{b=JSON.parse(text)}catch{}check(b&&typeof b==='object'&&!Array.isArray(b));
 if(path==='auth/logout'){if(sid)await stmt('DELETE FROM sessions WHERE digest=?',sid).run();return reply({},200,'')}
 if(['auth/signup','auth/login','auth/reset'].includes(path)){
  const handle=String(b.handle||'').trim().toLowerCase();
  check(/^[a-z0-9_]{4,32}$/.test(handle),'Use 4–32 letters, numbers or underscores for your username.');
  check(typeof b.password==='string'&&b.password.length>=12&&b.password.length<=128,'Use a password of 12–128 characters.');
  const slot=Math.floor(now/600000),ip=req.headers.get('CF-Connecting-IP')||'unknown';
  for(const [scope,max] of [['ip:'+ip,36],['account:'+handle,12]]){
   const k=await digest(scope+':'+slot);
   const count=await first('INSERT INTO limits(k,n,expires) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=n+1 RETURNING n',k,now+1200000);
   check(count.n<=max,'Too many attempts. Try again in 10 minutes.',429)
  }
  await db.batch([stmt('DELETE FROM limits WHERE expires<?',now),stmt('DELETE FROM sessions WHERE expires<?',now)]);
  const account=await first('SELECT id,salt,verifier,rescue FROM accounts WHERE handle=?',handle);
  const salt=random(),rescue=random(),id=account?.id||crypto.randomUUID();
  if(path==='auth/signup'){
   const {display,email,phone}=profile(b);
   check(!account,'Choose another username or sign in.',409);
   const done=await stmt('INSERT OR IGNORE INTO accounts(id,handle,display,email,phone,salt,verifier,rescue,created) VALUES(?,?,?,?,?,?,?,?,?)',id,handle,display,email,phone,salt,await derive(b.password,salt),await digest(rescue),now).run();
   check(done.meta.changes,'Choose another username.',409)
  }else if(path==='auth/reset'){
   const r=await digest(String(b.code||'').trim());check(account&&r===account.rescue,'Username or recovery code did not match.',401);
   const [done]=await db.batch([stmt('UPDATE accounts SET salt=?,verifier=?,rescue=? WHERE id=? AND rescue=?',salt,await derive(b.password,salt),await digest(rescue),id,r),stmt('DELETE FROM sessions WHERE owner=?',id)]);
   check(done.meta.changes,'Recovery code already used.',409)
  }else{
   const candidate=await derive(b.password,account?.salt||salt);
   check(account&&crypto.subtle.timingSafeEqual(enc.encode(candidate),enc.encode(account.verifier)),'Check your username and password.',401)
  }
  const fresh=random();
  await db.batch([stmt('DELETE FROM sessions WHERE digest=?',sid),stmt('INSERT INTO sessions(digest,owner,expires) VALUES(?,?,?)',await digest(fresh),id,now+life*1000)]);
  return reply({recovery:path==='auth/login'?undefined:rescue},200,fresh)
 }
 check(me,'Please sign in again.',401);
 if(path==='profile'){
  const p=profile(b);await stmt('UPDATE accounts SET display=?,email=?,phone=? WHERE id=?',p.display,p.email,p.phone,me.id).run();return reply({ok:true})
 }
 const id=String(b.id||'');
 if(path==='projects/save'){
  const brief=JSON.stringify(project(b.brief||{}));
  if(!id){
   const uid=crypto.randomUUID();
   const r=await stmt('INSERT INTO projects(id,owner,brief,created,updated) SELECT ?,?,?,?,? WHERE (SELECT count(*) FROM projects WHERE owner=?) < 100',uid,me.id,brief,now,now,me.id).run();
   check(r.meta.changes,'Project limit reached. Remove an unused draft.',409);return reply({id:uid})
  }
  const r=await stmt("UPDATE projects SET brief=?,updated=? WHERE owner=? AND id=? AND state='Draft' AND updated=?",brief,now,me.id,id,Number(b.updated)||0).run();
  check(r.meta.changes,'This draft changed. Reopen it from My projects.',409);return reply({id})
 }
 let action;
 if(path==='projects/submit')action=stmt("UPDATE projects SET state='Requested',updated=? WHERE id=? AND owner=? AND state='Draft' AND updated=?",now,id,me.id,Number(b.updated)||0);
 if(path==='projects/archive')action=stmt('UPDATE projects SET archived=? WHERE id=? AND owner=?',b.archived?1:0,id,me.id);
 if(path==='projects/delete')action=stmt("DELETE FROM projects WHERE id=? AND owner=? AND state='Draft'",id,me.id);
 if(path==='studio/update'&&me.staff){
  check(['Requested','Discussing','In progress','Ready for review','Completed','Cancelled'].includes(b.state)&&typeof b.note==='string'&&b.note.length<=600);
  action=stmt("UPDATE projects SET state=?,note=?,updated=? WHERE id=? AND state!='Draft' AND updated=?",b.state,b.note,now,id,Number(b.updated)||0)
 }
 check(action,'Unavailable.',404);
 const r=await action.run();check(r.meta.changes,'This project is unavailable or changed. Refresh and try again.',409);return reply({ok:true})
}
export default {async fetch(req,env){
 const u=new URL(req.url);
 if(!u.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
 try{return await api(req,env.CLIENTS,u)}catch(e){return e instanceof Response?e:reply({error:'Could not complete the request. Please try again.'},503)}
}};
