
'use strict';(()=>{
const DL=['','Iniciante','Intermediário','Avançado'];let fslot=-1;
function library(){let box=$('libBox'),fresh=!box;if(fresh){box=document.createElement('section');box.id='libBox'}let cur=new Set(E.map(e=>e[4])),list=CATALOG.filter(x=>fslot<0||x.slot===fslot).sort((a,b)=>a.slot-b.slot||a.d-b.d);
box.innerHTML=`<div class="lib-head"><div class="eyebrow">ACERVO</div><h2 style="margin:4px 0">${CATALOG.length} exercícios</h2><p class="muted" style="margin:0;font-size:13px">Sem equipamento. O app escolhe pelo seu nível e objetivo; no treino, use "Trocar" para mudar a variação.</p></div>
<div class="lib-filters" role="group" aria-label="Filtrar por padrão de movimento">${['Todos',...SLOTS].map((n,i)=>`<button data-ls="${i-1}" class="${fslot===i-1?'selected':''}" aria-pressed="${fslot===i-1}">${n}</button>`).join('')}</div>
<div class="card" style="padding:4px 16px">${list.map(x=>`<details class="lib-item"><summary><span><b>${x.name}</b>${cur.has(x.id)?'<span class="lib-now">no seu treino</span>':''}<br><small>${SLOTS[x.slot]} · ${x.mus}</small></span><span class="lib-d">${DL[x.d]}</span></summary><div data-lib-demo="${x.id}"></div><p><b>Como fazer:</b> ${x.how}</p><p><b>Mais fácil:</b> ${x.easy}</p></details>`).join('')}</div>`;
if(fresh)$('view').append(box);box.querySelectorAll('details.lib-item').forEach(detail=>detail.addEventListener('toggle',()=>{const holder=detail.querySelector('[data-lib-demo]');if(!detail.open||holder.childElementCount)return;holder.innerHTML=exerciseAnimation(BY_ID[holder.dataset.libDemo]);}));box.querySelectorAll('[data-ls]').forEach(b=>b.onclick=()=>{fslot=+b.dataset.ls;library()})}
const baseGuide=execGuide;execGuide=function(){baseGuide.apply(this,arguments);library()};

})();
