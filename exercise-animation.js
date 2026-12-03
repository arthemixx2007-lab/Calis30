'use strict';
// All 65 catalog IDs map to their own locally stored 3D demonstration.
(() => {
  const catalog = new Set(["march", "stepjack", "shadowbox", "jack", "highknees", "climber", "skater", "burpee", "squatjump", "climberx", "burpeenj", "wallpush", "inclinepush", "kneepush", "pushup", "diamond", "benchdip", "declinepush", "pike", "archer", "chairsquat", "stepup", "wallsit", "squat", "revlunge", "sumo", "bulgarian", "cossack", "pistolbox", "crunch", "heeltap", "marchbridge", "deadbug", "bicycle", "reversecrunch", "legraise", "vup", "hollowrock", "bridge", "birddog", "donkey", "pausebridge", "goodmorning", "frogpump", "singlebridge", "hipthrust", "nordic", "wraise", "wallangel", "yraise", "pausew", "superman", "tablerow", "isow", "swimmer", "tablerowstraight", "kneeplank", "sideplankknee", "inclineplank", "plank", "sideplank", "hollowhold", "plankalt", "rkcplank", "sideplankreach"]);
  const forge = new Set(["benchdip", "bridge", "crunch", "donkey", "inclinepush", "jack", "kneepush", "legraise", "pausebridge", "plank", "pushup", "reversecrunch", "singlebridge", "squat", "squatjump", "wallsit"]);
  const staticHolds = new Set(['wallsit','plank']);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
  function exerciseAnimation(exercise) {
    const id=exercise?.id;
    if (!catalog.has(id)) return '';
    const base='./assets/motion/'+id;
    const hold=staticHolds.has(id), external=forge.has(id);
    const size=external ? '360' : '288';
    const reduced=hold ? '' : '<source media="(prefers-reduced-motion: reduce)" srcset="'+base+'-still.webp">';
    const credit=external ? ' · <a href="https://github.com/Dante3750/forge-motion" target="_blank" rel="noreferrer">Forge Motion</a> (CC0)' : '';
    return '<figure class="calis-demo calis-demo-3d" data-calis-animation="'+id+'">' +
      '<picture>'+reduced+'<img src="'+base+'.webp" width="'+size+'" height="'+size+'" loading="lazy" decoding="async" alt="'+esc(exercise.name)+'"></picture>' +
      '<figcaption class="muted">'+(hold ? 'Postura em 3D' : 'Demonstração em 3D')+credit+'</figcaption></figure>';
  }
  Object.defineProperty(globalThis,'exerciseAnimation',{value:exerciseAnimation,configurable:true});
})();
