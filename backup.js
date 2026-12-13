import {validPage} from './catalogue.js';
import {validateUpdate} from './engine.js';

const record = x => !!x && typeof x === 'object' && !Array.isArray(x);
const text = x => typeof x === 'string' && x.trim().length > 0;
const count = x => Number.isSafeInteger(x) && x >= 0;
const date = x => text(x) && Number.isFinite(Date.parse(x)) && new Date(x).toISOString() === x;
const unique = xs => Array.isArray(xs) && xs.every(text) && new Set(xs).size === xs.length;
const same = (a,b) => Array.isArray(a) && a.length === b.length && a.every((x,i) => x === b[i]);
const review = r => record(r) && count(r.level) && r.level <= 6 && count(r.last) && count(r.due) && r.due > r.last;

function check(ok) {
  if (!ok) throw Error('Bản sao lưu không tương thích hoặc dữ liệu bị lỗi.');
}

// Validate before confirmation. Never write or mutate the live state here.
export function validateBackup(file, pack, lessons, knowledge) {
  check(record(file) && file.kind === 'academy-backup-v1' && file.pack_version === pack.pack_version);
  if ('language_id' in file) check(file.language_id === pack.language_id);
  const s = file.state;
  const ids = new Set(knowledge.map(w => w.id));
  check(record(s) && s.version === 1 && unique(s.order) && s.order.length === pack.lesson_ids.length);
  if ('reading' in s) {
    check(record(s.reading));
    const {last,recent}=s.reading;
    check(record(last) && Array.isArray(recent) && recent.length <= 30);
    for (const [k,page] of Object.entries(last)) check(/^[1-4]$/.test(k) && validPage(Number(k),page));
    for (const r of recent) check(record(r) && validPage(r.volume,r.page) && date(r.at));
  }
  check(s.order.every(k => pack.lesson_ids.includes(k)) && unique(s.reportIds));
  check(record(s.reviews) && record(s.done) && Array.isArray(s.attempts) && Array.isArray(s.updates));
  const prior = {reportIds:s.reportIds, updates:[]};
  for (const u of s.updates) {
    validateUpdate(u, prior, pack);
    prior.updates.push(u);
  }
  check(same(s.order, s.updates.at(-1)?.lesson_order ?? pack.lesson_ids));
  for (const [k,r] of Object.entries(s.reviews)) check(ids.has(k) && review(r));
  for (const [k,d] of Object.entries(s.done)) {
    check(s.order.includes(k) && record(d) && count(d.correct) && count(d.total));
    check(d.correct <= d.total && d.total <= lessons[k].exercises.length);
    check(['yes','no'].includes(d.speaking) && date(d.finishedAt));
  }

  const questions = new Map();
  for (const k of s.order) {
    lessons[k].exercises.forEach((q,i) => questions.set(q.id, {k,q,i}));
  }
  const sessions = new Map(), attempts = new Set();
  for (const a of s.attempts) {
    check(record(a) && text(a.attempt_id) && !attempts.has(a.attempt_id) && text(a.session_id));
    attempts.add(a.attempt_id);
    check(text(a.exercise_id) && unique(a.knowledge_ids) && a.knowledge_ids.length > 0);
    check(a.knowledge_ids.every(k => ids.has(k)) && date(a.occurred_at) && count(a.response_ms));
    check(typeof a.first_attempt === 'boolean' && typeof a.hint_used === 'boolean');
    check(a.answer === null || typeof a.answer === 'string');
    check(['correct','incorrect','ungraded','technical_error'].includes(a.outcome));
    const entry = questions.get(a.exercise_id);
    if (!entry) {
      check(a.knowledge_ids.length === 1 && a.exercise_id === 'review:' + a.knowledge_ids[0]);
      check(a.cue_mode === 'spoken' && ['recall','delayed_recall'].includes(a.skill));
      check(!sessions.has(a.session_id) && a.answer === null);
      sessions.set(a.session_id, {k:null});
      continue;
    }
    const {k,q,i} = entry;
    check(a.cue_mode === q.type && a.skill === q.skill && same(a.knowledge_ids,q.knowledge_ids));
    const session = sessions.get(a.session_id) ?? {k, rows:[]};
    check(session.k === k && session.rows.length === i);
    session.rows.push(a);
    sessions.set(a.session_id, session);
  }

  const a = s.active;
  if (a !== null) {
    check(record(a) && s.order.includes(a.lessonId) && text(a.sessionId) && date(a.startedAt));
    const qs = lessons[a.lessonId].exercises;
    check(count(a.index) && ['intro','quiz','speak'].includes(a.stage));
    check(a.stage === 'speak' ? a.index === qs.length : a.index < qs.length);
    if (a.stage === 'intro') check(a.index === 0);
    const session = sessions.get(a.sessionId);
    check(!session || session.k === a.lessonId);
    const rows = session?.rows ?? [];
    const f = a.feedback;
    check(rows.length === a.index + Number(f !== null));
    if (f !== null) {
      check(a.stage === 'quiz' && record(f) && typeof f.accent === 'boolean');
      const last = rows.at(-1);
      check(last.attempt_id === f.attemptId && last.outcome === f.outcome);
      if (last.skill === 'recall' && last.knowledge_ids.length === 1) {
        check(f.reviewKey === last.knowledge_ids[0] && (f.previousReview === null || review(f.previousReview)));
      } else check(!('reviewKey' in f) && !('previousReview' in f));
    }
  }
  const completed = new Map();
  for (const [id,session] of sessions) {
    if (session.k && id !== a?.sessionId) {
      check(Object.hasOwn(s.done,session.k) && session.rows.length === lessons[session.k].exercises.length);
      completed.set(session.k,session.rows);
    }
  }
  for (const [key,d] of Object.entries(s.done)) {
    const rows = completed.get(key);
    check(rows);
    const scored = rows.filter(r => r.first_attempt && ['correct','incorrect'].includes(r.outcome));
    check(scored.length === d.total && scored.filter(r => r.outcome === 'correct').length === d.correct);
  }
  return s;
}
