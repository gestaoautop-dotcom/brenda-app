/* Camada de dados: substitui o ambiente do Claude por Supabase (banco, login e fotos). */
(function(){
const SB_URL='https://yyxhglrwrqhklriqafkt.supabase.co',SB_KEY='sb_publishable_84lYAPSoW833lZeSmG3ATQ_RjDVif-C';
window.SB_PUB=SB_URL+'/storage/v1/object/public/assets/';
if(/access_token=|type=(magiclink|signup|recovery)/.test(location.hash)){try{localStorage.setItem('bfNeedPw','1')}catch(e){}}
const sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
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
#sbGate small{display:block;margin-top:14px;color:#737373;min-height:1.4em}#sbGate .lnk{width:auto;min-height:40px;background:none;color:#0095f6;font-weight:600;font-size:14px;margin-top:10px;padding:0 8px}#sbGate .code{text-align:center;letter-spacing:.4em;font-size:22px}#sbGate .chk{display:flex;gap:8px;align-items:center;justify-content:flex-start;font-size:14px;color:#737373;margin:0 0 12px}#sbGate .chk input{width:auto;min-height:0;margin:0}`;document.head.appendChild(st);
const RING='<div class="ring"><span>BF</span></div>';
const TT={title:T('Aprovação · Brenda Ferrari','Aprobación · Brenda Ferrari','Approval · Brenda Ferrari'),email:T('seu@email.com','tu@correo.com','you@email.com'),pw:T('Senha','Contraseña','Password'),
 enter:T('Entrar','Entrar','Sign in'),first:T('Primeiro acesso ou esqueci a senha','Primer acceso u olvidé mi contraseña','First access or forgot password'),back:T('Voltar','Volver','Back'),
 sendCode:T('Receber código','Recibir código','Get code'),code:T('Código','Código','Code'),check:T('Confirmar código','Confirmar código','Confirm code'),resend:T('Reenviar código','Reenviar código','Resend code'),
 newpw:T('Nova senha','Nueva contraseña','New password'),rep:T('Repetir senha','Repetir contraseña','Repeat password'),save:T('Salvar senha e entrar','Guardar y entrar','Save password and sign in'),show:T('Mostrar senhas','Mostrar contraseñas','Show passwords')};
const busy=(o,on)=>{const b=o.querySelector('button[type=submit]');if(b)b.disabled=on};
const say=(o,t,bad)=>{const m=o.querySelector('#sbM');m.textContent=t;m.style.color=bad?'#ed4956':''};
const lastEmail=()=>{try{return localStorage.getItem('bfEmail')||''}catch(e){return''}};
const keepEmail=e=>{try{localStorage.setItem('bfEmail',e)}catch(x){}};
const PEND_MS=55*60*1000;
const setPend=em=>{try{localStorage.setItem('bfPend',JSON.stringify({em,t:Date.now()}))}catch(x){}};
const clearPend=()=>{try{localStorage.removeItem('bfPend')}catch(x){}};
const getPend=()=>{try{const v=JSON.parse(localStorage.getItem('bfPend')||'null');if(v&&v.em&&Date.now()-v.t<PEND_MS)return v;localStorage.removeItem('bfPend')}catch(x){}return null};
const HAVE=T('Já tenho um código','Ya tengo un código','I already have a code');
function screenLogin(){const o=overlay(`${RING}<h1>${TT.title}</h1><p>${T('Entre com seu e-mail e senha.','Entra con tu correo y contraseña.','Sign in with your email and password.')}</p>
 <form id="sbF"><input id="sbE" type="email" required autocomplete="username" inputmode="email" placeholder="${TT.email}" value="${esc(lastEmail())}"><input id="sbP" type="password" required autocomplete="current-password" placeholder="${TT.pw}"><button type="submit">${TT.enter}</button></form>
 <button type="button" class="lnk" id="sbFirst">${TT.first}</button>${getPend()?`<button type="button" class="lnk" id="sbHave">${HAVE}</button>`:''}<small id="sbM" role="status"></small>`);
 const hv=o.querySelector('#sbHave');if(hv)hv.onclick=()=>screenCode(getPend().em);
 o.querySelector('#sbFirst').onclick=()=>screenAskCode(o.querySelector('#sbE').value.trim());
 o.querySelector('#sbF').onsubmit=async e=>{e.preventDefault();busy(o,true);say(o,'');const em=o.querySelector('#sbE').value.trim();keepEmail(em);
  const {error}=await sb.auth.signInWithPassword({email:em,password:o.querySelector('#sbP').value});
  if(error){busy(o,false);say(o,/confirm/i.test(error.message)?T('Use “Primeiro acesso” para receber um código.','Usa “Primer acceso” para recibir un código.','Use “First access” to get a code.'):T('E-mail ou senha incorretos. Se ainda não criou senha, toque em “Primeiro acesso”.','Correo o contraseña incorrectos. Si aún no creaste una, toca “Primer acceso”.','Wrong email or password. If you have no password yet, tap “First access”.'),true);return}
  location.reload()}}
async function sendCode(em){const {data:ok}=await sb.rpc('email_allowed',{e:em});if(ok===false)return 'no';
 const {error}=await sb.auth.signInWithOtp({email:em,options:{shouldCreateUser:true}});return error?(/rate|seconds|limit/i.test(error.message)?'rate':'err'):'ok'}
function screenAskCode(pre){const o=overlay(`${RING}<h1>${T('Receber código','Recibir código','Get a code')}</h1><p>${T('Vamos enviar um código para o seu e-mail. Com ele você cria uma senha nova.','Te enviaremos un código por correo para crear una contraseña nueva.','We will email you a code to create a new password.')}</p>
 <form id="sbF"><input id="sbE" type="email" required autocomplete="username" inputmode="email" placeholder="${TT.email}" value="${esc(pre||lastEmail())}"><button type="submit">${TT.sendCode}</button></form>
 <button type="button" class="lnk" id="sbHave">${HAVE}</button><button type="button" class="lnk" id="sbBack">${TT.back}</button><small id="sbM" role="status"></small>`);
 o.querySelector('#sbBack').onclick=screenLogin;
 o.querySelector('#sbHave').onclick=()=>{const em=o.querySelector('#sbE').value.trim();if(!em||!/@/.test(em))return say(o,T('Digite seu e-mail primeiro.','Escribe tu correo primero.','Type your email first.'),true);keepEmail(em);screenCode(em)};
 o.querySelector('#sbF').onsubmit=async e=>{e.preventDefault();busy(o,true);say(o,'');const em=o.querySelector('#sbE').value.trim();keepEmail(em);const r=await sendCode(em);busy(o,false);
  if(r==='ok'){setPend(em);return screenCode(em,true)}
  say(o,r==='no'?T('Este e-mail não tem acesso ao app. Fale com a Caroline.','Este correo no tiene acceso. Habla con Caroline.','This email has no access. Contact Caroline.'):r==='rate'?T('Muitos pedidos seguidos. Espere 1 minuto e tente de novo.','Demasiados intentos. Espera 1 minuto.','Too many tries. Wait a minute.'):T('Não foi possível enviar agora. Tente de novo em alguns minutos.','No se pudo enviar ahora.','Could not send now. Try again later.'),true)}}
function screenCode(em,fresh){const o=overlay(`${RING}<h1>${T('Digite o código','Escribe el código','Enter the code')}</h1><p>${T('Enviamos um código para','Enviamos un código a','We sent a code to')} <b>${esc(em)}</b>. ${T('Digite o código ou toque no link do e-mail. Olhe também no spam.','Escribe el código o toca el enlace del correo. Revisa el spam.','Type the code or tap the link in the email. Check spam too.')}</p>
 <p style="background:#fff8e1;color:#7a5a00;border-radius:8px;padding:10px 12px;font-size:13px">${T('Pode sair para abrir o e-mail. Ao voltar, o app abre nesta tela. Não peça outro código: o código novo cancela o anterior.','Puedes salir para abrir el correo. Al volver, la app abre en esta pantalla. No pidas otro código: el nuevo anula el anterior.','You can leave to open your email. When you come back, the app opens on this screen. Do not ask for another code: a new one cancels the previous one.')}</p>
 <form id="sbF"><input id="sbC" class="code" required inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,8}" maxlength="8" placeholder="${TT.code}"><button type="button" class="lnk" id="sbPaste" style="margin:0 0 10px">${T('Colar código','Pegar código','Paste code')}</button><button type="submit">${TT.check}</button></form>
 <button type="button" class="lnk" id="sbRe">${TT.resend}</button> <button type="button" class="lnk" id="sbBack">${TT.back}</button><small id="sbM" role="status"></small>`);
 const c=o.querySelector('#sbC'),f=o.querySelector('#sbF');if(fresh)c.focus();
 const fill=t=>{const m=String(t||'').match(/\d{6,8}/);c.value=m?m[0]:String(t||'').replace(/\D/g,'').slice(0,8);if(/^\d{6}$/.test(c.value)||/^\d{8}$/.test(c.value))f.requestSubmit()};
 c.oninput=()=>fill(c.value);c.onpaste=e=>{e.preventDefault();fill((e.clipboardData||window.clipboardData).getData('text'))};
 const pb=o.querySelector('#sbPaste');if(!navigator.clipboard||!navigator.clipboard.readText)pb.remove();else pb.onclick=async()=>{try{fill(await navigator.clipboard.readText())}catch(x){c.focus();say(o,T('Toque e segure no campo e escolha Colar.','Mantén pulsado el campo y elige Pegar.','Long-press the field and choose Paste.'))}};
 o.querySelector('#sbBack').onclick=()=>{clearPend();screenAskCode(em)};
 o.querySelector('#sbRe').onclick=async()=>{if(!confirm(T('Enviar um código novo? O código anterior deixa de valer.','¿Enviar un código nuevo? El anterior deja de valer.','Send a new code? The previous one stops working.')))return;say(o,'');const r=await sendCode(em);if(r==='ok')setPend(em);say(o,r==='ok'?T('Código novo enviado. Use só o código do e-mail mais recente.','Código reenviado.','Code sent again.'):T('Espere 1 minuto para pedir outro código.','Espera 1 minuto para pedir otro.','Wait a minute before asking again.'),r!=='ok')};
 o.querySelector('#sbF').onsubmit=async e=>{e.preventDefault();busy(o,true);say(o,'');
  try{localStorage.setItem('bfNeedPw','1')}catch(x){}
  if(f.dataset.busy)return;f.dataset.busy='1';const res=await sb.auth.verifyOtp({email:em,token:c.value,type:'email'}).finally(()=>{delete f.dataset.busy});const data=res.data,error=res.error;
  if(error||!data.session){try{localStorage.removeItem('bfNeedPw')}catch(x){}busy(o,false);say(o,T('Código inválido ou vencido. Confira ou peça outro.','Código inválido o vencido.','Invalid or expired code.'),true);return}
  clearPend();session=data.session;screenNewPw()}}
function screenNewPw(){return new Promise(done=>{const o=overlay(`${RING}<h1>${T('Crie sua senha','Crea tu contraseña','Create your password')}</h1><p>${T('Use pelo menos 8 caracteres.','Usa al menos 8 caracteres.','Use at least 8 characters.')}</p>
 <form id="sbF"><input id="sbP1" type="password" required minlength="8" autocomplete="new-password" placeholder="${TT.newpw}"><input id="sbP2" type="password" required minlength="8" autocomplete="new-password" placeholder="${TT.rep}">
 <label class="chk"><input type="checkbox" id="sbShow"> ${TT.show}</label><button type="submit">${TT.save}</button></form><small id="sbM" role="status"></small>`);
 const p1=o.querySelector('#sbP1'),p2=o.querySelector('#sbP2');p1.focus();
 o.querySelector('#sbShow').onchange=e=>{p1.type=p2.type=e.target.checked?'text':'password'};
 o.querySelector('#sbF').onsubmit=async e=>{e.preventDefault();say(o,'');
  if(p1.value.length<8)return say(o,T('A senha precisa ter pelo menos 8 caracteres.','Mínimo 8 caracteres.','At least 8 characters.'),true);
  if(p1.value!==p2.value)return say(o,T('As duas senhas não são iguais.','Las contraseñas no coinciden.','Passwords do not match.'),true);
  busy(o,true);const {error}=await sb.auth.updateUser({password:p1.value});
  if(error){busy(o,false);say(o,/same|different/i.test(error.message)?T('Escolha uma senha diferente da anterior.','Elige una contraseña diferente.','Choose a different password.'):/weak|short|length/i.test(error.message)?T('Senha fraca. Use letras e números.','Contraseña débil.','Weak password.'):T('Não foi possível salvar. Tente de novo.','No se pudo guardar.','Could not save.'),true);return}
  try{localStorage.removeItem('bfNeedPw')}catch(x){}location.reload()}})}
sb.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT')location.replace(location.origin+location.pathname)});
const ready=(async()=>{
 if(!document.body)await new Promise(r=>document.addEventListener('DOMContentLoaded',r,{once:true}));
 const r=await sb.auth.getSession();session=r.data.session;
 if(!session){const pd=getPend();if(pd)screenCode(pd.em);else screenLogin();await new Promise(()=>{})}
 clearPend();
 let need=false;try{need=localStorage.getItem('bfNeedPw')==='1'}catch(x){}
 if(need){screenNewPw();await new Promise(()=>{})}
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
