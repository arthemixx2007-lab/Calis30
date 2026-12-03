'use strict';
(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.calisAccountModel = model;
})(globalThis, () => {
  const integer = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  const levels = new Set(['ini', 'int', 'ava']);
  const dateText = /^\d{4}-\d\d-\d\dT/;
  const workoutID = /^[a-z0-9]{1,32}$/;
  // Rebuild only the fields used by the exercise history and derived XP.
  // Do not serialize state, the profile, body measurements, or notes.
  function normalize(h) {
    if (!h || typeof h.date !== 'string' || !dateText.test(h.date) || !integer(h.week, 1, 4)
      || !integer(h.sets, 0, 28) || !Array.isArray(h.data) || h.data.length !== 7) return null;
    const t = Date.parse(h.date);
    if (!Number.isFinite(t) || t<Date.UTC(2000,0,1) || t>=Date.UTC(2101,0,1)) return null;
    const data = Array.from(h.data, a => Array.isArray(a) && a.length <= 4
      && Array.from(a).every(v => integer(v, 0, 999)) ? Array.from(a) : null);
    if (data.some(x => !x)) return null;
    const row = {date: new Date(t).toISOString(), week:h.week, level:levels.has(h.level) ? h.level : 'ini', sets:h.sets, data};
    if (Array.isArray(h.ex) && h.ex.length === 7)
      row.ex = Array.from(h.ex, x => typeof x === 'string' && workoutID.test(x) ? x : null);
    if (Array.isArray(h.targets) && h.targets.length === 7)
      row.targets = Array.from(h.targets, v => integer(v, 0, 999) ? v : null);
    if (integer(h.dur, 0, 7200)) row.dur = h.dur;
    return row;
  }
  const key = h => JSON.stringify([h.date,h.week,h.level,h.sets,h.data]);
  function merge(...lists) {
    const found = new Map();
    for (const list of lists) for (const row of (Array.isArray(list) ? list : [])) {
      const h = normalize(row);
      if (!h) continue;
      const k = key(h);
      found.set(k, {...(found.get(k) || {}), ...h});
    }
    return Array.from(found, ([k,h]) => ({k,h})).sort((a,b) =>
      a.h.date.localeCompare(b.h.date) || a.k.localeCompare(b.k)).map(x => x.h);
  }
  async function encode(row, userID) {
    const h = normalize(row);
    if (!h) return null;
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key(h)));
    const id = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2,'0')).join('');
    return {user_id:userID, workout_id:id, logged_at:h.date, week:h.week, level:h.level, set_count:h.sets,
      results:h.data, exercise_ids:h.ex ?? null, targets:h.targets ?? null, duration_seconds:h.dur ?? null};
  }
  function decode(r) {
    return normalize({date:r.logged_at,week:r.week,level:r.level,sets:r.set_count,data:r.results,
      ex:r.exercise_ids,targets:r.targets,dur:r.duration_seconds});
  }
  return {normalize, merge, encode, decode};
});
