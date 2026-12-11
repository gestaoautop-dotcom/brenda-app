/* Camada de dados: substitui o ambiente do Claude por Supabase (banco, login e fotos). */
(function(){
const SB_URL='https://yyxhglrwrqhklriqafkt.supabase.co',SB_KEY='sb_publishable_84lYAPSoW833lZeSmG3ATQ_RjDVif-C';
window.SB_PUB=SB_URL+'/storage/v1/object/public/assets/';
const sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'implicit'}});
window.SB=sb;
const LG=(navigator.languages&&navigator.languages[0]||navigator.language||'pt').slice(0,2).toLowerCase();
const T=(pt,es,en)=>LG==='pt'?pt:LG==='es'?es:en;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let member=null,session=null;
function overlay(html){let o=document.getElementById('sbGate');if(!o){o=document.createElement('div');o.id='sbGate';document.body.appendChild(o)}o.innerHTML=`<div class="gbox">${html}</div>`;return o}
function hideOverlay(){const o=document.getElementById('sbGate');if(o)o.remove()}
const st=document.createElement('style');st.textContent=`#sbGate{position:fixed;inset:0;z-index:100;background:var(--bg,#fff);display:flex;align-items:center;justify-content:center;padding:24px;font:15px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:var(--ink,#000)}
#sbGate .gbox{width:100%;max-width:360px;text-align:center}#sbGate h1{font-size:20px;margin:14px 0 6px}#sbGate p{color:#737373;margin:0 0 18px;font-size:14px}
#sbGate input{width:100%;box-sizing:border-box;min-height:44px;padding:0 12px;border:1px solid #dbdbdb;border-radius:8px;font:inherit;background:transparent;color:inherit;margin-bottom:10px}
#sbGate button{width:100%;min-height:44px;border:0;border-radius:8px;background:#0095f6;color:#fff;font:600 15px inherit;cursor:pointer}#sbGate button:disabled{opacity:.6}
#sbGate .ring{width:72px;height:72px;border-radius:50%;margin:0 auto;padding:3px;background:conic-gradient(#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5,#feda75)}#sbGate .ring span{display:block;width:100%;height:100%;border-radius:50%;background:var(--bg,#fff);border:3px solid var(--bg,#fff);box-sizing:border-box;font:600 22px/60px Georgia,serif;color:#b08d57}
#sbGate small{display:block;margin-top:14px;color:#737373}`;document.head.appendChild(st);
function loginScreen(msg){const o=overlay(`<div class="ring"><span>BF</span></div><h1>${T('Aprovação · Brenda Ferrari','Aprobación · Brenda Ferrari','Approval · Brenda Ferrari')}</h1><p>${msg||T('Digite seu e-mail para receber um link de acesso. Não precisa de senha.','Escribe tu correo para recibir un enlace de acceso. No necesitas contraseña.','Enter your email to get a sign-in link. No password needed.')}</p><form id="sbF"><input id="sbE" type="email" required autocomplete="email" inputmode="email" placeholder="${T('seu@email.com','tu@correo.com','you@email.com')}"><button id="sbB">${T('Receber link de acesso','Recibir enlace','Send sign-in link')}</button></form><small id="sbM" role="status"></small>`);
 o.querySelector('#sbF').onsubmit=async e=>{e.preventDefault();const b=o.querySelector('#sbB'),m=o.querySelector('#sbM'),em=o.querySelector('#sbE').value.trim();b.disabled=true;m.textContent='';
  const {error}=await sb.auth.signInWithOtp({email:em,options:{emailRedirectTo:location.origin+location.pathname,shouldCreateUser:true}});b.disabled=false;
  m.textContent=error?T('Não foi possível enviar agora. Tente de novo em alguns minutos.','No se pudo enviar ahora. Inténtalo en unos minutos.','Could not send now. Try again in a few minutes.'):T('Pronto! Abra o e-mail e toque no link para entrar.','¡Listo! Abre el correo y toca el enlace.','Done! Open the email and tap the link.')}}
sb.auth.onAuthStateChange((ev,s)=>{if(ev==='SIGNED_IN'&&!session){location.replace(location.origin+location.pathname)}if(ev==='SIGNED_OUT'){location.replace(location.origin+location.pathname)}});
const ready=(async()=>{
 if(!document.body)await new Promise(r=>document.addEventListener('DOMContentLoaded',r,{once:true}));
 const r=await sb.auth.getSession();session=r.data.session;
 if(!session){loginScreen();await new Promise(()=>{})}
 const {data}=await sb.rpc('my_member');member=data&&data[0];
 if(!member){overlay(`<div class="ring"><span>BF</span></div><h1>${T('Acesso ainda não liberado','Acceso aún no habilitado','Access not enabled yet')}</h1><p>${T('Este e-mail não está na lista do app','Este correo no está en la lista','This email is not on the list')}: <b>${esc(session.user.email)}</b></p><button id="sbOut">${T('Entrar com outro e-mail','Usar otro correo','Use another email')}</button>`).querySelector('#sbOut').onclick=()=>sb.auth.signOut();await new Promise(()=>{})}
 if(member.role==='owner'){try{const {count}=await sb.from('docs').select('id',{count:'exact',head:true}).eq('col','posts');
  if(count===0){const seed=await (await fetch('data/seed.json',{cache:'no-store'})).json();const rows=[];for(const [col,m] of Object.entries(seed))for(const [id,data] of Object.entries(m))rows.push({col,id,data});
   for(let i=0;i<rows.length;i+=50){const {error}=await sb.from('docs').upsert(rows.slice(i,i+50));if(error)throw error}}}catch(e){console.error('seed',e)}}
 hideOverlay();return session})();
/* ---------- banco: documentos por coleção ---------- */
const cache={},subs={},loaded={};let chan=null;
const clone=v=>v==null?v:JSON.parse(JSON.stringify(v));
const split=p=>{const i=p.indexOf('/');return [p.slice(0,i),p.slice(i+1)]};
const rid=()=>(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random()).replace(/[^a-z0-9]/gi,'').slice(0,20);
function emit(col){(subs[col]||new Set()).forEach(f=>{try{f()}catch(e){console.error(e)}})}
function channel(){if(chan)return;chan=sb.channel('docs-all').on('postgres_changes',{event:'*',schema:'public',table:'docs'},pl=>{const row=pl.eventType==='DELETE'?pl.old:pl.new;if(!row||!row.col)return;const m=cache[row.col]||(cache[row.col]=new Map());if(pl.eventType==='DELETE')m.delete(row.id);else m.set(row.id,row.data);emit(row.col)}).subscribe()}
async function load(col){if(loaded[col])return loaded[col];loaded[col]=(async()=>{const m=cache[col]||(cache[col]=new Map());let from=0;for(;;){const {data,error}=await sb.from('docs').select('id,data').eq('col',col).range(from,from+999);if(error)throw error;data.forEach(r=>m.set(r.id,r.data));if(data.length<1000)break;from+=1000}})();return loaded[col]}
function stripDel(o){if(!o||typeof o!=='object'||Array.isArray(o))return o;const r={};for(const [k,v] of Object.entries(o)){if(v&&typeof v==='object'&&v.__delete__===true)continue;r[k]=stripDel(v)}return r}
function merge(a,b){const r={...(a||{})};for(const [k,v] of Object.entries(b||{})){if(v&&typeof v==='object'&&v.__delete__===true){delete r[k];continue}if(v&&typeof v==='object'&&!Array.isArray(v)&&r[k]&&typeof r[k]==='object'&&!Array.isArray(r[k]))r[k]=merge(r[k],v);else r[k]=v}return r}
function docRef(col,id){return{id,
 async get(){await load(col);const d=cache[col].get(id);return{id,exists:d!==undefined,data:()=>clone(d)}},
 async set(data){const d=stripDel(clone(data));const {error}=await sb.from('docs').upsert({col,id,data:d});if(error)throw error;(cache[col]||(cache[col]=new Map())).set(id,d);emit(col)},
 async update(part){await load(col);const cur=cache[col].get(id);if(cur===undefined)throw new Error('not found');const d=merge(cur,clone(part));const {error}=await sb.from('docs').update({data:d}).eq('col',col).eq('id',id);if(error)throw error;cache[col].set(id,d);emit(col)},
 async delete(){const {error}=await sb.from('docs').delete().eq('col',col).eq('id',id);if(error)throw error;if(cache[col])cache[col].delete(id);emit(col)},
 onSnapshot(cb,err){let alive=true;const f=()=>{if(!alive)return;const d=cache[col].get(id);cb({id,exists:d!==undefined,data:()=>clone(d),metadata:{fromCache:false}})};(subs[col]||(subs[col]=new Set())).add(f);channel();load(col).then(f,e=>err&&err(e));return()=>{alive=false;subs[col].delete(f)}}}}
const db={doc(path){const [c,i]=split(path);return docRef(c,i)},collection(col){return{doc(id){return docRef(col,id||rid())},
 onSnapshot(cb,err){let alive=true;const f=()=>{if(!alive)return;const docs=[...cache[col].entries()].map(([id,d])=>({id,data:()=>clone(d)}));cb({docs,metadata:{fromCache:false}})};(subs[col]||(subs[col]=new Set())).add(f);channel();load(col).then(f,e=>err&&err(e));return()=>{alive=false;subs[col].delete(f)}}}}};
const user={id:async()=>session.user.id,me:async()=>({name:member.name||session.user.email.split('@')[0]}),isOwner:async()=>member.role==='owner',email:()=>session.user.email};
const assets={async upload(file){const ext=((file.name||'').split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';const path=`up/${rid()}.${ext}`;const {error}=await sb.storage.from('assets').upload(path,file,{contentType:file.type||'image/jpeg',upsert:false});if(error)throw error;return{id:path,contentType:file.type||'image/jpeg'}}};
window.claude={use:async n=>{await ready;return n==='db'?db:n==='user'?user:n==='assets'?assets:null}};
window.sbReady=ready;
})();
