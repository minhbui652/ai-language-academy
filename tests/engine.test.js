import test from 'node:test';import assert from 'node:assert/strict';import {grade,reviewNext,dueKeys,metrics,newState,validateUpdate} from '../engine.js';
test('case punctuation and accent accepted, ñ preserved',()=>{assert.equal(grade('  hola! ',['Hola']).outcome,'correct');assert.deepEqual(grade('como estas',['¿Cómo estás?']),{outcome:'correct',accent:true});assert.equal(grade('ano',['año']).outcome,'incorrect');assert.equal(grade('',['Hola']).outcome,'ungraded')});
test('multiple accepted answers',()=>assert.equal(grade('Mi nombre es Alex',['Me llamo Alex','Mi nombre es Alex']).outcome,'correct'));
test('provisional scheduling',()=>{const t=1e9;assert.equal(reviewNext(null,true,t).due,t+864e5);assert.equal(reviewNext({level:5},false,t).due,t+600000);assert.deepEqual(dueKeys({reviews:{a:{due:t},b:{due:t+1}}},t),['a'])});
test('metrics exclude technical failures and hints',()=>{const x={skill:'recall',first_attempt:true,hint_used:false,outcome:'correct'};let m=metrics([x,{...x,outcome:'technical_error'},{...x,hint_used:true}]);assert.equal(m.find(x=>x.skill==='recall').eligible,1);assert.equal(m.find(x=>x.skill==='listening').accuracy,null)});
test('update validation',()=>{const pack={language_id:'es',pack_version:'0.1.0',lesson_ids:['a','b']},s=newState(pack.lesson_ids);s.reportIds=['r'];const u={schema_version:'1.0',update_id:'u',source_report_id:'r',base_pack_version:'0.1.0',language_id:'es',rationale:'test',lesson_order:['b','a'],time_budget_minutes:{review:3,input:4,language_focus:2,production:4,assessment:2},new_items_cap:5};assert.equal(validateUpdate(u,s,pack),u);assert.throws(()=>validateUpdate({...u,source_report_id:'bad'},s,pack));assert.throws(()=>validateUpdate({...u,lesson_order:['a','a']},s,pack));assert.throws(()=>validateUpdate({...u,new_items_cap:6},s,pack))});
test('contrastive accents require an explicit variant', () => {
  for (const [answer, expected] of [['si','sí'],['el viene','él viene'],['tú casa','tu casa']]) {
    assert.equal(grade(answer,[expected]).outcome,'incorrect');
  }
  assert.equal(grade('SI',['sí','si']).outcome,'correct');
});
test('legacy delayed and self-rated attempts do not imply retention or recall', () => {
  const row = {outcome:'correct',first_attempt:true,hint_used:false};
  const scores = metrics([{...row,skill:'recall',cue_mode:'spoken'},
    {...row,skill:'delayed_recall',cue_mode:'typed'}]);
  assert.ok(scores.every(m => m.eligible === 0 && m.accuracy === null));
});

import {seal, unseal} from '../transfer.js';
test('device payload rejects tampering, short passwords and wrong keys', async () => {
  const sample = {text:'¿Cómo estás? · Xin chào'};
  const password = 'test only password';
  await assert.rejects(seal(sample,'123'));
  const encrypted = await seal(sample,password);
  assert.notEqual(await seal(sample,password),encrypted);
  assert.deepEqual(await unseal(encrypted,password),sample);
  await assert.rejects(unseal(encrypted,password+'x'));
  const changed = encrypted.slice(0,50)+(encrypted[50]==='A'?'B':'A')+encrypted.slice(51);
  await assert.rejects(unseal(changed,password));
});

import {heads,mergeClocks} from '../drive.js';
test('Drive preserves concurrent branches until a common successor exists', () => {
  const a={clock:{pc:1}}, b={clock:{pc:1,phone:1}}, c={clock:{pc:2}};
  assert.deepEqual(heads([a,b,c]),[b,c]);
  const d={clock:{...mergeClocks([a,b,c]),phone:2}};
  assert.deepEqual(heads([a,b,c,d]),[d]);
  assert.equal(heads([{clock:{pc:1}},{clock:{pc:1}}]).length,2);
});

import {books,remember,validPage} from '../catalogue.js';
import {validateBackup} from '../backup.js';
test('FSI catalogue and bounded per-volume reading positions',()=>{
  assert.equal(books.reduce((n,b)=>n+b.topics.length,0),55);
  assert.equal(books.reduce((n,b)=>n+b.pages,0),2496);
  books.forEach((b,i)=>{
    assert.equal(b.offsets.length,b.topics.length);
    assert.ok(b.offsets.every(p=>validPage(i+1,p)));
  });
  let r=remember(null,1,16);
  for(let p=1;p<=31;p++) r=remember(r,2,p);
  r=remember(r,2,15);
  assert.equal(r.recent.length,30);
  assert.deepEqual(r.last,{1:16,2:15});
  assert.equal(r.recent.filter(x=>x.page===15).length,1);
  assert.throws(()=>remember(r,4,465));
  const state=newState(['one']);
  const validate=()=>validateBackup({kind:'academy-backup-v1',pack_version:'v',state},
    {pack_version:'v',lesson_ids:['one']},{one:{exercises:[]}},[]);
  validate();
  state.reading=r;
  validate();
  r.recent[0].page=0;
  assert.throws(validate);
});
