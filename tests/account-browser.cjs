'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs/promises');
const path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const USER='11111111-1111-4111-8111-111111111111',OTHER='22222222-2222-4222-8222-222222222222';
const TEST='pessoa@example.invalid',SECOND='outra@example.invalid';
const TYPES={'.html':'text/html; charset=utf-8','.js':'application/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.css':'text/css'};
const allowed=['user_id','workout_id','logged_at','week','level','set_count','results','exercise_ids','targets','duration_seconds'].sort();
const ROOT=path.resolve(__dirname,'..'),K='calistenia30-mobile-v1';
const make=(d,reps=9)=>({date:'2026-11-'+d+'T12:00:00.000Z',week:1,level:'ini',sets:1,data:[[reps],[],[],[],[],[],[]]});
(async()=>{
 const records=new Map(), requested=[], issued=new Map();
 let bypassConfig=false,verifies=0,refreshes=0;
 const send=(res,status,j)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(j));};
 const person=id=>({id,email:id===USER?TEST:SECOND});
 const issue=(id,expired=false)=>({user:person(id),access_token:'access-'+id,refresh_token:'refresh-'+id,expires_in:expired?3:900});
 const srv=http.createServer(async(req,res)=>{
  try{
   const base='http://127.0.0.1:'+srv.address().port;
   const u=new URL(req.url,base), route=u.pathname;
   if(route==='/account-config.json'&&!bypassConfig){send(res,200,{supabaseUrl:base,publishableKey:'sb_publishable_fixture012345'});return;}
   const auth=req.headers.authorization;const id=auth?.startsWith('Bearer access-')?auth.slice(14):null;
   const body=async()=>{let b='';for await(const ch of req)b+=ch;return JSON.parse(b||'{}')};
   if(route==='/auth/v1/otp'&&req.method==='POST'){
    const b=await body();requested.push(b.email);issued.set(b.email,'012345');send(res,200,{});return;
   }
   if(route==='/auth/v1/verify'){
    const b=await body();if(b.type!=='email'||issued.get(b.email)!==b.token){send(res,403,{});return;}
    issued.delete(b.email);verifies++;send(res,200,issue(b.email===TEST?USER:OTHER,true));return;
   }
   if(route==='/auth/v1/token'){
    const b=await body();refreshes++;send(res,200,issue(b.refresh_token.slice(8)));return;
   }
   if(route==='/auth/v1/user'&&id){send(res,200,person(id));return;}
   if(route==='/auth/v1/logout'){send(res,200,{});return;}
   if(route==='/rest/v1/calis30_workouts'){
    if(![USER,OTHER].includes(id)){send(res,401,{});return;}
    if(req.method==='GET'){
     const cur=u.searchParams.get('workout_id')?.slice(3)||'';
     const r=[...records.values()].filter(x=>x.user_id===id&&x.workout_id>cur).sort((a,b)=>a.workout_id.localeCompare(b.workout_id));
     send(res,200,r.slice(0,+u.searchParams.get('limit')));return;
    }
    const b=await body();for(const row of b){
     assert.equal(row.user_id,id);assert.deepEqual(Object.keys(row).sort(),allowed);
     assert(!JSON.stringify(row).includes('weightKg'));
     const k=id+row.workout_id;if(!records.has(k))records.set(k,row);
    }
    send(res,201,{});return;
   }
   const f=path.resolve(ROOT,'.'+(route==='/'?'/index.html':route));
   if(!f.startsWith(ROOT+path.sep)){send(res,404,{});return;}
   const b=await fs.readFile(f);res.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'});res.end(b);
  }catch(e){if(e.code!=='ENOENT')console.error(e);send(res,500,{});}
 });
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const uri='http://127.0.0.1:'+srv.address().port;
 const requestedBin=process.argv[2];
 const bin=requestedBin ? (await import(pathToFileURL(requestedBin))).default : null;
 const browser=await chromium.launch(bin ? {executablePath:await bin.executablePath(),args:bin.args.filter(x=>x!=='--single-process')}:{});
 const errors=[];
 try{
 const open=async(history)=>{
  const ctx=await browser.newContext({viewport:{width:390,height:844},locale:'pt-BR'});
  await ctx.addInitScript(({key,rows})=>{
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({week:1,level:'ini',history:rows,records:{},bodyProfile:{weightKg:88,heightCm:172}}));
  },{key:K,rows:history});
  const page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(uri,{waitUntil:'networkidle'});
  await page.locator('[data-tab="profile"]').click();return{ctx,page};
 };
 const status=(p,txt)=>p.waitForFunction(s=>document.querySelector('#calisAccountStatus')?.textContent.includes(s),txt);
 const login=async(p,email,bad=false)=>{
  await p.locator('#calisAccountAddress').fill(email);
  await p.getByRole('button',{name:'Enviar código'}).click();
  if(bad){
   await p.locator('#calisAccountCode').fill('123999');
   await p.locator('#calisAccountForm button').click();await status(p,'Código inválido');
  }
  await p.locator('#calisAccountCode').fill('012345');
  await p.locator('#calisAccountForm button').click();
  await status(p,'Histórico sincronizado');
 };
 const data=p=>p.evaluate(()=>state.history.map(x=>x.date));
 const stored=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),K);
 const a=await open([make('20')]),b=await open([make('21')]);
 await login(a.page,TEST,true);
 assert.deepEqual(await data(a.page),[]);assert.equal(records.size,0);
 a.page.once('dialog',d=>d.accept());await a.page.locator('#calisAccountImport').click();
 await status(a.page,'Histórico sincronizado');assert.equal(records.size,1);
 await login(b.page,TEST);
 assert.equal((await data(b.page)).length,1);
 b.page.once('dialog',d=>d.accept());await b.page.locator('#calisAccountImport').click();
 await status(b.page,'Histórico sincronizado');assert.equal(records.size,2);
 await a.page.locator('#calisAccountSync').click();await status(a.page,'Histórico sincronizado');
 assert.deepEqual(await data(a.page),[make('20').date,make('21').date]);
 assert.equal(await a.page.locator('#xpCard').count(),1);
 assert.deepEqual((await stored(a.page)).history.map(r=>r.date),[make('20').date]);
 assert.equal((await stored(a.page)).bodyProfile.weightKg,88);
 await a.page.locator('#calisAccountSync').click();await status(a.page,'Histórico sincronizado');assert.equal(records.size,2);
 await a.page.reload({waitUntil:'networkidle'});await a.page.locator('[data-tab="profile"]').click();await status(a.page,'Histórico sincronizado');
 assert.equal((await data(a.page)).length,2);
 await a.page.evaluate(()=>navigator.serviceWorker.ready);
 await a.ctx.setOffline(true);
 await a.page.locator('[data-tab="work"]').click();
 await a.page.locator('[data-ex="1"]').click();
 await a.page.locator('#fill').click();await a.page.locator('#record').click();
 a.page.once('dialog',d=>d.accept());await a.page.locator('#finish').click();
 assert.equal((await data(a.page)).length,3);assert.equal(records.size,2);
 await a.ctx.setOffline(false);
 await a.page.locator('[data-tab="profile"]').click();
 await a.page.locator('#calisAccountSync').click();await status(a.page,'Histórico sincronizado');assert.equal(records.size,3);
 await a.page.locator('#calisAccountOut').click();
 assert.deepEqual(await data(a.page),[make('20').date]);
 await login(a.page,SECOND);
 assert.deepEqual(await data(a.page),[]);assert.equal(records.size,3);
 assert.equal((await stored(a.page)).bodyProfile.weightKg,88);
 assert.equal(await a.page.evaluate(()=>document.documentElement.scrollWidth),390);
 assert.equal(verifies,3);assert(refreshes>=3);assert.deepEqual(requested,[TEST,TEST,SECOND]);
 bypassConfig=true;
 const c=await open([make('22')]);
 await c.page.getByText('Login indisponível nesta versão. O treino funciona sem conta.').waitFor();
 await c.page.locator('[data-tab="work"]').click();assert.ok(await c.page.locator('[data-ex]').count());
 assert.deepEqual(errors,[]);
 console.log('PASS: OTP simulado, erro de código, renovação, dois aparelhos, deduplicação, XP, treino offline e reconexão, isolamento de contas e medidas locais.');
 }finally{await browser.close();await new Promise(r=>srv.close(r));}
})().catch(e=>{console.error(e);process.exit(1)});
