'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const M=require('../account-model.js');
const h={date:'2026-12-03T12:00:00.000Z',week:1,level:'int',sets:2,data:[[10],[5],[],[],[],[],[]]};
test('combines workout histories without duplicate sessions',async()=>{
 const later={...h,date:'2026-12-04T12:00:00Z'};
 const detail={...h,bodyProfile:{weightKg:82},dur:930,ex:['jack','pushup',null,null,null,null,null]};
 const merged=M.merge([later,detail],[h,later]);
 assert.equal(merged.length,2);
 assert.equal(merged[0].dur,930);
 assert.equal(merged[0].ex[0],'jack');
 assert.equal(merged[0].bodyProfile,undefined);
 const a=await M.encode(detail,'test-id'),b=await M.encode(h,'test-id');
 assert.equal(a.workout_id,b.workout_id);
 assert.deepEqual(Object.keys(a),['user_id','workout_id','logged_at','week','level','set_count','results','exercise_ids','targets','duration_seconds']);
 assert.deepEqual(M.decode(a),M.normalize(detail));
});
test('normalizes older backups, and rejects malformed workout rows',()=>{
 assert.equal(M.normalize({...h,level:undefined}).level,'ini');
 assert.equal(M.normalize({...h,week:5}),null);
 assert.equal(M.normalize({...h,data:[[1000],[],[],[],[],[],[]]}),null);
 assert.equal(M.normalize({...h,date:'invalid'}),null);
 assert.equal(M.normalize({...h,date:'1980-01-01T12:00:00Z'}),null);
});
