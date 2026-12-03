'use strict';
(() => {
  const M = globalThis.calisAccountModel;
  const t = s => globalThis.c30t?.(s) ?? s;
  const accountStore = 'calis30-account-history-v1:';
  const sessionStore = 'calis30-session-v1:';
  const isID = id => typeof id === 'string' && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id);
  const guest = () => Array.isArray(state.history) ? state.history : [];
  let config, session, active, guestSnapshot, email='', stage='email', busy=false,
      syncTask=null, refreshing=null, syncTimer, sendAt=0, msg='', changed=false, revision=0;
  const read = (store,key) => {
    try { return JSON.parse(store.getItem(key) || 'null'); } catch { return null; }
  };
  const accountKey = id => accountStore+config.base+':'+id;
  const sessionKey = () => sessionStore+config.base;
  function persistSession() {
    try {
      if (session) sessionStorage.setItem(sessionKey(),JSON.stringify(session));
      else sessionStorage.removeItem(sessionKey());
    } catch { /* An in-memory session is still available for this tab. */ }
  }
  function stampSession(body) {
    if (!body || !isID(body.user?.id) || typeof body.access_token!=='string'
      || typeof body.refresh_token!=='string' || !Number.isFinite(body.expires_in))
      throw new Error(t('A sessão não pôde ser confirmada.'));
    return {id:body.user.id,email:body.user.email??email,access:body.access_token,refresh:body.refresh_token,
      expires:Date.now()+body.expires_in*1000};
  }
  async function request(path, {method='GET',body,token,prefer,signal}={}) {
    const headers={apikey:config.key,Accept:'application/json'};
    if (token) headers.Authorization='Bearer '+token;
    if (body!==undefined) headers['Content-Type']='application/json';
    if (prefer) headers.Prefer=prefer;
    const res=await fetch(config.base+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),
      cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:signal??AbortSignal.timeout(12000)});
    const data=res.status===204 || res.headers.get('content-length')==='0' ? null : await res.json().catch(()=>null);
    if (!res.ok) throw Object.assign(new Error('Account request failed'),{status:res.status});
    return data;
  }
  async function refresh(expected,force=false) {
    if (!session || session.id!==expected) throw new Error(t('Entre novamente para sincronizar.'));
    if (!force && session.expires-Date.now()>60000) return session.access;
    if (refreshing) return refreshing;
    const rev=revision, value=session.refresh;
    refreshing=request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:value}}).then(body=>{
      if (rev!==revision || session?.id!==expected) throw new Error('Session changed');
      const next=stampSession(body);
      if (next.id!==expected) throw new Error('Session changed');
      session=next; persistSession(); return next.access;
    }).finally(()=>{refreshing=null;});
    return refreshing;
  }
  async function authed(id,path,opts) {
    const token=await refresh(id);
    try {return await request(path,{...opts,token});}
    catch(e){if(e.status!==401)throw e;return request(path,{...opts,token:await refresh(id,true)});}
  }
  function drawIfRelevant() {
    if (tab==='profile'||tab==='history') render();
  }
  function activate(id) {
    if (active===id) return;
    if (active || !isID(id)) throw new Error('Invalid active account');
    guestSnapshot=guest().slice();
    const saved=read(localStorage,accountKey(id));
    state.history=M.merge(saved);
    active=id;
    drawIfRelevant();
  }
  function deauthorize() {
    if (active) state.history=currentGuest();
    revision++; clearTimeout(syncTimer); changed=false;
    active=null;guestSnapshot=null;session=null;persistSession();stage='email';email='';
  }
  function currentGuest() {
    const disk=read(localStorage,K);
    return disk && Array.isArray(disk.history) ? disk.history : guestSnapshot;
  }
  function saveLocalHistory() {
    if (!active) return;
    localStorage.setItem(accountKey(active),JSON.stringify(M.merge(state.history)));
  }
  // The app persists the guest copy under its old key. While signed in, only
  // the account's exercise history is saved separately; measures stay local.
  globalThis.calisAccount = {
    isActive: () => Boolean(active),
    stateForDisk(value) {
      if (!active) return value;
      saveLocalHistory();
      schedule();
      return {...value,history:currentGuest()};
    }
  };
  function schedule() {
    changed=true;
    if (!active || !navigator.onLine || !config || syncTask || syncTimer) return;
    syncTimer=setTimeout(()=>{syncTimer=null;void sync();},700);
  }
  const select='workout_id,logged_at,week,level,set_count,results,exercise_ids,targets,duration_seconds';
  async function remoteRows(id,rev) {
    const rows=[]; let cursor='';
    for (let page=0;page<100;page++) {
      const q=new URLSearchParams({select,user_id:'eq.'+id,limit:'100',order:'workout_id.asc'});
      if (cursor) q.set('workout_id','gt.'+cursor);
      const got=await authed(id,'/rest/v1/calis30_workouts?'+q,{});
      if (rev!==revision || id!==active) throw new Error('Session changed');
      if (!Array.isArray(got) || got.some(r=>!r || !/^[a-f0-9]{64}$/.test(r.workout_id))) throw new Error('Invalid response');
      rows.push(...got);
      if (got.length<100) return rows;
      const last=got.at(-1).workout_id;
      if (last<=cursor) throw new Error('Invalid response');
      cursor=last;
    }
    throw new Error('Too many rows');
  }
  function sync() {
    if (syncTask) return syncTask;
    if (!active || !navigator.onLine) { show('Sem internet. Os treinos continuam neste aparelho.'); return Promise.resolve(); }
    const id=active,rev=revision;
    let updated=false, failure=false;
    changed=false;show('Sincronizando treinos…');
    let own;
    own=(async()=>{
      const rows=await remoteRows(id,rev);
      const local=M.merge(state.history);
      const keys=new Set(rows.map(r=>r.workout_id));
      const send=(await Promise.all(local.map(h=>M.encode(h,id)))).filter(r=>r && !keys.has(r.workout_id));
      for(let i=0;i<send.length;i+=100) {
        if (rev!==revision || active!==id) return;
        await authed(id,'/rest/v1/calis30_workouts?on_conflict=user_id,workout_id',
          {method:'POST',body:send.slice(i,i+100),prefer:'resolution=ignore-duplicates,return=minimal'});
      }
      if (rev!==revision || active!==id)return;
      const merged=M.merge(rows.map(M.decode),state.history);
      updated=JSON.stringify(merged)!==JSON.stringify(state.history);
      state.history=merged;saveLocalHistory();msg='Histórico sincronizado.';
    })().catch(e=>{
      failure=true;
      if (rev!==revision || active!==id)return;
      msg=e.status===401||e.status===403?'Sessão indisponível. Entre novamente para sincronizar.':'Não consegui sincronizar agora. Seus treinos continuam neste aparelho.';
    }).finally(()=>{
      if(syncTask===own)syncTask=null;
      if(rev!==revision || active!==id) { if(active&&changed)schedule(); return; }
      if(updated) drawIfRelevant(); else paintStatus();
      if(changed&&!failure)schedule();
    });
    syncTask=own;return own;
  }
  function paintStatus() { const line=$('calisAccountStatus'); if(line)line.textContent=msg; }
  function show(s){msg=s;paintStatus();}
  function el(tag,content, attrs={}) {
    const node=document.createElement(tag); if(content)node.textContent=content;
    for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
    return node;
  }
  function button(label, fn, {id,primary=false,disabled=false}={}) {
    const e=el('button',label,{type:'button',...(id?{id}:{}),...(primary?{class:'primary'}:{})});
    e.disabled=disabled;e.onclick=fn;return e;
  }
  async function action(fn,fail,node) {
    if(busy)return;
    busy=true;if(node)node.disabled=true;
    try { await fn(); }
    catch(e){
      show(e.status===429?'Aguarde um pouco antes de pedir outro código.':fail);
      if (node?.isConnected) node.disabled=false;
    } finally {busy=false;if(node?.isConnected)node.disabled=false;}
  }
  async function sendCode(value) {
    await request('/auth/v1/otp',{method:'POST',body:{email:value,create_user:true}});
    email=value;sendAt=Date.now();stage='code';msg='Confira seu e-mail para pegar o código.';drawIfRelevant();
    $('calisAccountCode')?.focus();
  }
  async function verifyCode(token) {
    if (done()) {show('Salve o treino em andamento antes de trocar de conta.');return;}
    const body=await request('/auth/v1/verify',{method:'POST',body:{email,token,type:'email'}});
    revision++;session=stampSession(body);persistSession();activate(session.id);stage='email';void sync();
  }
  function mount() {
    const c=el('section',null,{id:'calisAccountCard',class:'card','aria-labelledby':'calisAccountTitle'});
    c.append(el('h3','Conta e sincronização',{id:'calisAccountTitle'}),
      el('p','A conta é opcional. Só o histórico de treino é sincronizado; suas medidas ficam neste aparelho.',{class:'muted'}));
    if (!config) {
      c.append(el('p','Login indisponível nesta versão. O treino funciona sem conta.',{class:'note'}));
    } else if (active) {
      const who=el('p',null,{id:'calisAccountEmail','data-no-i18n':''});who.textContent=session.email;c.append(who);
      const box=el('div',null,{class:'account-actions'});
      box.append(button('Sincronizar agora',()=>{void sync();},{id:'calisAccountSync',primary:true}));
      if (currentGuest().length) box.append(button('Importar treinos deste aparelho',()=>{
        if(!confirm(t('Copiar o histórico local para esta conta? A cópia deste aparelho será mantida.')))return;
        state.history=M.merge(state.history,currentGuest());
        try {saveLocalHistory();drawIfRelevant();void sync();} catch{show('Não consegui salvar neste aparelho.');}
      },{id:'calisAccountImport'}));
      box.append(button('Sair da conta',async()=>{
        if (busy)return;
        if (done()) {show('Salve o treino em andamento antes de trocar de conta.');return;}
        const leaving=session;
        try {saveLocalHistory();} catch{show('Não consegui salvar neste aparelho.');return;}
        deauthorize();msg='Você saiu. Os treinos locais continuam neste aparelho.';drawIfRelevant();
        if (leaving?.access && navigator.onLine) {
          try{await request('/auth/v1/logout?scope=local',{method:'POST',token:leaving.access});}
          catch{ /* The local session was already discarded. */ }
        }
      },{id:'calisAccountOut'}));c.append(box);
    } else {
      const isCode=stage==='code', form=el('form',null,{id:'calisAccountForm'});
      const id=isCode?'calisAccountCode':'calisAccountAddress';
      const input=el('input',null,{id,required:'',maxlength:isCode?'8':'254',type:isCode?'text':'email',
        autocomplete:isCode?'one-time-code':'email',...(isCode?{inputmode:'numeric',pattern:'[0-9]{6,8}'}:{})});
      if(!isCode)input.value=email;
      else {const who=el('p',null,{'data-no-i18n':''});who.textContent=email;c.append(who);}
      form.append(el('label',isCode?'Código do e-mail':'E-mail',{for:id}),input);
      const submit=el('button',isCode?'Entrar':'Enviar código', {type:'submit',class:'primary'});
      form.append(submit);
      form.onsubmit=event=>{
        event.preventDefault();
        if (!form.reportValidity())return;
        const value=input.value.trim();
        if(isCode)void action(()=>verifyCode(value),'Código inválido ou expirado. Confira o e-mail ou peça outro.',submit);
        else void action(()=>sendCode(value),'Não consegui enviar o código. Confira o e-mail e sua conexão.',submit);
      };
      c.append(form);
      if (isCode) {
        const tools=el('div',null,{class:'account-actions'});
        tools.append(button('Trocar e-mail',()=>{if(busy)return;stage='email';msg='';drawIfRelevant();},{id:'calisAccountEdit'}));
        tools.append(button('Reenviar código',ev=>{
          if(Date.now()-sendAt<60000){show('Aguarde um minuto antes de pedir outro código.');return;}
          void action(()=>sendCode(email),'Não consegui reenviar o código.',ev.currentTarget);
        },{id:'calisAccountResend'}));
        c.append(tools);
      }
    }
    const line=el('p',msg,{id:'calisAccountStatus',class:'muted account-status',role:'status','aria-live':'polite'});c.append(line);
    const head=document.querySelector('.pf-head');
    if(head)head.after(c);else $('view').prepend(c);
  }
  const after=window.afterProfile;
  window.afterProfile=()=>{after?.();mount();};
  window.addEventListener('online',()=>{if(active)void sync();else if(config)void restore();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&active&&navigator.onLine)void sync();});
  async function restore() {
    if(active||busy||!config)return;
    const s=read(sessionStorage,sessionKey());
    if(!s||!isID(s.id)||typeof s.access!=='string'||typeof s.refresh!=='string'||!Number.isFinite(s.expires))return;
    busy=true;session=s;
    try {
      const u=await authed(s.id,'/auth/v1/user',{});
      if (u?.id!==s.id)throw new Error('Session changed');
      activate(s.id);void sync();
    }catch(e){
      if(e.status===400||e.status===401||e.status===403)deauthorize();else session=null;
      show('Não consegui restaurar a sessão. Seus treinos locais continuam disponíveis.');
    }finally {busy=false;}
  }
  async function init(){
    try{
      const r=await fetch('./account-config.json',{cache:'no-store'});
      if(!r.ok)return;
      const obj=await r.json(),u=new URL(obj.supabaseUrl);
      const testLocal=['localhost','127.0.0.1'].includes(location.hostname)&&u.origin===location.origin;
      if(!testLocal&&(u.protocol!=='https:'||!/^[a-z0-9]+\.supabase\.co$/i.test(u.hostname)
        ||u.username||u.password||u.port||u.pathname!=='/'||u.search||u.hash))return;
      if(!/^sb_publishable_[A-Za-z0-9_-]{10,}$/.test(obj.publishableKey))return;
      config={base:u.origin,key:obj.publishableKey};if(tab==='profile')render();
      await restore();
    }catch{ /* Optional account feature: the guest app keeps working. */ }
  }
  void init();
})();
