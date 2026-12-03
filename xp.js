
'use strict';(()=>{
// Regras de XP. O multiplicador premia treinar num nível mais difícil.
const MULT={ini:1,int:1.5,ava:2},R={session:50,record:25,goal:10,week:60,min:3};
// Duração do treino: do primeiro registro até salvar (guardada como h.dur, em segundos, no máx. 2 h).
const SK='calis30-inicio',base=save;
save=function(){let has=Object.values(state.records).some(v=>v>0),h=state.history.at(-1);
 try { if(has&&!sessionStorage.getItem(SK))sessionStorage.setItem(SK,Date.now());
 if(!has&&sessionStorage.getItem(SK)&&h&&h.dur===undefined&&Date.now()-Date.parse(h.date)<5e3){h.dur=Math.min(7200,Math.round((Date.now()-sessionStorage.getItem(SK))/1000));sessionStorage.removeItem(SK)} } catch (_) { /* optional timer */ }
 return base.apply(this,arguments)};
const need=l=>Math.round(150*Math.pow(l-1,1.8)); // XP acumulado para chegar ao level l
function xpData(){let H=state.history.filter(h=>Number.isFinite(Date.parse(h.date))).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date)),best={},total=0,log=[],parts={session:0,reps:0,time:0,record:0,goal:0,week:0},weeks={},prevWk=null,run=0;
 H.forEach((h,n)=>{let lv=h.level||'ini',L=LV[lv],d=new Date(h.date);d.setHours(0,0,0,0);d.setDate(d.getDate()-d.getDay());let wk=+d;
  if(wk!==prevWk){run=prevWk!==null&&wk-prevWk<=8*864e5?run+1:0;prevWk=wk}
  // dificuldade: nível do treino × semana do programa (+10% por semana) × semanas seguidas (+5% cada, até +50%)
  let mu=(MULT[lv]||1)*(1+.1*(h.week-1))*(1+Math.min(.5,.05*run)),g={session:R.session,reps:0,time:Number.isInteger(h.dur)?Math.floor(Math.max(0,Math.min(7200,h.dur))/60)*R.min:0,record:0,goal:0};
  h.data.forEach((a,i)=>{let top=Math.max(0,...a),key=recordedExercise(h,i)?.id;g.reps+=i===6?Math.floor(a.reduce((s,v)=>s+v,0)/3):a.reduce((s,v)=>s+v,0);
   if(key&&top>0&&best[key]!==undefined&&top>best[key])g.record+=R.record;if(key&&top>0)best[key]=Math.max(best[key]||0,top);
   let tgt=h.targets?.[i];if(key&&Number.isInteger(tgt)&&tgt>0&&a.length&&a.every(v=>v>=tgt))g.goal+=R.goal});
  let xp=Math.round((g.session+g.reps+g.time+g.record+g.goal)*mu);Object.keys(g).forEach(k=>parts[k]+=Math.round(g[k]*mu));
  weeks[wk]=(weeks[wk]||0)+1;if(weeks[wk]===3){xp+=R.week;parts.week+=R.week}
  total+=xp;log.push({date:h.date,xp,lv:L.name})});
 let level=1;while(total>=need(level+1))level++;
 return{total,level,cur:total-need(level),span:need(level+1)-need(level),parts,log:log.slice(-5).reverse()}}
function card(){$('xpCard')?.remove();let x=xpData(),c=document.createElement('div');c.className='card';c.id='xpCard';let pct=Math.round(x.cur/x.span*100);
 c.innerHTML=`<div class="xp-top"><div class="xp-badge" aria-hidden="true"><div><small>LEVEL</small><b>${x.level}</b></div></div><div style="flex:1;min-width:0"><h3 style="margin:0">Nível de XP ${x.level}</h3><small>${x.total} XP no total · faltam ${x.span-x.cur} XP para o level ${x.level+1}</small><div class="progress" role="progressbar" aria-label="Progresso até o próximo level" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div></div></div>
 ${x.log.length?`<div class="xp-log">${x.log.map(l=>`<div><span>${new Date(l.date).toLocaleDateString('pt-BR',{day:'numeric',month:'short'})} · ${l.lv}</span><b>+${l.xp} XP</b></div>`).join('')}</div>`:''}
 <details style="margin-top:8px"><summary class="tag" style="cursor:pointer">COMO GANHAR XP</summary><ul class="xp-rules">
 <li><span>Treino salvo</span><b>${R.session} XP</b></li><li><span>Cada repetição (prancha: a cada 3 s)</span><b>1 XP</b></li><li><span>Cada minuto de treino</span><b>${R.min} XP</b></li><li><span>Novo recorde num exercício</span><b>${R.record} XP</b></li><li><span>Todas as séries de um exercício na meta</span><b>${R.goal} XP</b></li><li><span>3 treinos na mesma semana</span><b>${R.week} XP</b></li><li><span>Nível do treino</span><b>Intermediário ×1,5 · Avançado ×2</b></li><li><span>Semana do programa</span><b>+10% por semana</b></li><li><span>Semanas seguidas treinando</span><b>+5% cada, até +50%</b></li></ul>
 <p class="note" style="margin-bottom:0">Seu XP até agora: treinos ${x.parts.session}, repetições ${x.parts.reps}, tempo ${x.parts.time}, recordes ${x.parts.record}, metas ${x.parts.goal}, semanas completas ${x.parts.week}.</p></details>`;
 let anchor=document.querySelector('.pf-head');if(anchor)anchor.after(c);else $('view').prepend(c)}
const prev=window.afterProfile;window.afterProfile=()=>{if(prev)prev();card()};
window.accountLevel=()=>xpData().level;
})();
