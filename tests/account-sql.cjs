'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {PGlite}=require('@electric-sql/pglite');
const migration=fs.readFileSync(require('node:path').join(__dirname,'../supabase/migrations/202612030001_calis30_workouts.sql'),'utf8');
test('database accepts only well-formed own rows and makes repeat sync idempotent',async()=>{
 const pg=new PGlite();await pg.waitReady;
 try {
 const ada='11111111-1111-4111-8111-111111111111', bia='22222222-2222-4222-8222-222222222222';
 await pg.exec(`create schema auth; create role anon; create role authenticated;
   create table auth.users(id uuid primary key);
   create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('auth.uid.test',true),'')::uuid$$;
   grant usage on schema auth to authenticated, anon;
   insert into auth.users values ('${ada}'),('${bia}');`);
 await pg.exec(migration);
 await pg.exec('set role anon;');
 await assert.rejects(pg.query('select * from public.calis30_workouts'),e=>e.code==='42501');
 await pg.exec("set role authenticated; set auth.uid.test='"+ada+"';");
 const insert='insert into public.calis30_workouts(user_id,workout_id,logged_at,week,level,set_count,results) values($1,$2,now(),1,\'ini\',1,$3)';
 const rows='[[7],[],[],[],[],[],[]]';
 await pg.query(insert,[ada,'a'.repeat(64),rows]);
 await pg.query(insert+' on conflict(user_id,workout_id) do nothing',[ada,'a'.repeat(64),rows]);
 assert.equal((await pg.query('select workout_id from public.calis30_workouts')).rows.length,1);
 await assert.rejects(pg.query(insert,[ada,'b'.repeat(64),'[[1200],[],[],[],[],[],[]]']),e=>e.code==='23514');
 await assert.rejects(pg.query(insert,[ada,'c'.repeat(64),'{"weight":39}']),e=>e.code==='23514');
 await pg.exec("set auth.uid.test='"+bia+"';");
 assert.deepEqual((await pg.query('select workout_id from public.calis30_workouts')).rows,[]);
 await assert.rejects(pg.query(insert,[ada,'d'.repeat(64),rows]),e=>e.code==='42501');
 await pg.query(insert,[bia,'a'.repeat(64),rows]);
 assert.deepEqual((await pg.query('select user_id from public.calis30_workouts')).rows,[{user_id:bia}]);
 } finally {await pg.close();}
});
