import {library,mountReader} from './reader.js';
import {remember} from './catalogue.js';
import {setupDrive} from './drive.js';
import {validateBackup} from './backup.js';
import {id,grade,newState,reviewNext,dueKeys,metrics,report,validateUpdate} from './engine.js';
import {seal,unseal} from './transfer.js';
import {openStore,readState,writeState,replaceFromDevice,readRecovery} from './storage.js';
const $=id=>document.getElementById(id),view=$('view'),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const b=(label,action,cl='')=>`<button type="button" data-act="${esc(action)}" class="${cl}">${esc(label)}</button>`;
const label={recognition:'Nhận biết',recall:'Tự nhớ',production:'Tự đặt câu',listening:'Nghe hiểu',delayed_recall:'Nhớ sau ≥7 ngày',speaking_self_report:'Nói (tự đánh giá)'};
let pack,knowledge,lessons,ext,state,screen='home',busy=false,questionStart=0,reviewKey=null,reviewFlip=false,voices=[],voicePref='',rate=.9,utterance,pendingUpdate=null,storageOK=false;
const notice=t=>$('notice').textContent=t;const get=async p=>{const r=await fetch('./data/'+p);if(!r.ok)throw Error('Không tải được '+p);return r.json()};
let closeBook;
function showLibrary(){
  screen='library';
  render(library(state.reading));
  window.scrollTo(0,0);
}
function readBook(arg){
  const [volume,page]=arg.split(',').map(Number);
  screen='library';
  render('');
  window.scrollTo(0,0);
  closeBook=mountReader(view,volume,page,async (v,n)=>{
    if (busy) return false;
    busy=true;
    try {
      return await persist({...state,reading:remember(state.reading,v,n)});
    } finally { busy=false; }
  });
}
function render(html){closeBook?.();closeBook=null;view.innerHTML=html;document.querySelectorAll('[data-nav]').forEach(x=>{x.classList.toggle('active',x.dataset.nav===screen);x.setAttribute('aria-current',x.dataset.nav===screen?'page':'false')});}
// Roll back failed writes without advancing the UI or clearing typed input.
let committed;
async function persist(candidate = state) {
  if (!storageOK) {
    if (candidate !== state) throw Error('Không thể khôi phục khi kho dữ liệu chưa sẵn sàng.');
    notice('Chỉ lưu trong phiên này. Hãy tải bản sao lưu trước khi thoát.');
    return false;
  }
  try {
    await writeState(candidate);
  } catch {
    state = structuredClone(committed);
    $('storage').textContent = '⚠ Chưa lưu';
    throw Error('Không lưu được tiến độ. Dữ liệu cũ được giữ nguyên. Hãy thử lại.');
  }
  state = candidate;
  committed = structuredClone(state);
  drive.changed();
  $('storage').textContent = '✓ Đã lưu trên máy';
  return true;
}
async function action(fn){if(busy)return;busy=true;try{await fn()}catch(e){notice(e.message||'Có lỗi xảy ra');$('notice').scrollIntoView({block:'nearest'})}finally{busy=false}}
function getWord(k){return knowledge.find(x=>x.id===k)}
function randomize(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function refreshVoices(){voices=window.speechSynthesis?.getVoices().filter(v=>/^es(?:[-_]|$)/i.test(v.lang))||[];const el=$('voice');if(el){el.innerHTML='<option value="">Tự chọn giọng Tây Ban Nha</option>'+voices.map(v=>`<option value="${esc(v.voiceURI)}">${esc(v.name)} · ${esc(v.lang)}</option>`).join('');el.value=voicePref;}}
function speak(text){if(!('speechSynthesis'in window)){notice('Thiết bị không hỗ trợ phát âm. Phiên âm vẫn hiển thị.');return}refreshVoices();const voice=voices.find(v=>v.voiceURI===voicePref)||voices.find(v=>/^es[-_]MX$/i.test(v.lang))||voices.find(v=>/^es[-_](US|CO|AR|CL|PE|419)$/i.test(v.lang))||voices[0];if(!voice){notice('Không tìm thấy giọng tiếng Tây Ban Nha trên thiết bị. Kiểm tra cài đặt chuyển văn bản thành giọng nói.');return}window.speechSynthesis.cancel();utterance=new SpeechSynthesisUtterance(text);utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=rate;utterance.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))notice('Không phát được giọng đọc: '+e.error)};utterance.onstart=()=>notice('Giọng tổng hợp: '+voice.name+' ('+voice.lang+')');window.speechSynthesis.speak(utterance);}
function sound(t){return b('♪ Nghe',`say:${t}`)}
function wordCard(w){return `<div class="line"><div class="row between"><div class="grow"><strong>${esc(w.target)}</strong><div class="ipa">${esc(w.pronunciation.ipa)}</div></div>${sound(w.target)}</div><p>${esc(w.meaning_vi)} · <span class="muted">${esc(w.english_bridge)}</span></p><small>${esc(w.pronunciation.note_vi)}</small></div>`}
function home(){screen='home';const next=state.order.find(k=>!state.done[k]);const active=state.active;
const due=dueKeys(state).length;
const first=due ? b('Ôn trước · '+due+' thẻ','review','primary wide') : '';
render(`<div class="card hero"><p class="eyebrow">Học hôm nay · 15 phút dự kiến</p><h1>${active?'Tiếp tục bài đang học':next?esc(lessons[next].goal_vi):'¡Muy bien! Đã học hết tuần đầu'}</h1><p class="muted">${Object.keys(state.done).length}/7 bài hoàn thành · ${dueKeys(state).length} thẻ đến hạn</p>${first}${active?b('Tiếp tục','resume',due?'wide':'primary wide'):next?b('Bắt đầu học','start:'+next,due?'wide':'primary wide'):due?'':b('Ôn tập','review','primary wide')}</div><h2>Lộ trình của bạn</h2>${state.order.map(k=>`<button class="day" data-act="start:${esc(k)}"><span class="num">${state.done[k]?'✓':String(ext[k].day).padStart(2,'0')}</span><span class="grow">${esc(lessons[k].goal_vi)}<br><small>${state.done[k]?'Đã học · '+state.done[k].correct+'/'+state.done[k].total+' đúng':'15 phút dự kiến'}</small></span><span>›</span></button>`).join('')}<p class="muted">Giáo trình thử nghiệm v${esc(pack.pack_version)} · Không có chấm nghe/nói tự động.</p>`);}
async function start(k){if(state.active&&state.active.lessonId!==k){notice('Hãy tiếp tục hoặc kết thúc bài đang học trước khi chọn bài khác.');return}if(!state.active){state.active={lessonId:k,sessionId:id(),stage:k==='es-07'?'quiz':'intro',index:0,feedback:null,startedAt:new Date().toISOString()};await persist()}resume()}
function resume(){if(!state.active){home();return}screen='home';const a=state.active;if(a.stage==='intro')intro();else if(a.stage==='speak')speaking();else quiz()}
function intro(){const a=state.active,k=a.lessonId,d=lessons[k],x=ext[k];render(`<div class="row between"><span class="eyebrow">Ngày ${x.day} · Làm quen</span>${b('Trang học','home')}</div><div class="card"><h1>${esc(d.goal_vi)}</h1><p>${esc(x.scene_vi)}</p><div class="dialogue">${esc(x.dialogue_es)}</div>${sound(x.dialogue_es.replace(/^[AB]:\s*/gm,''))}<p class="muted">Đọc và nghe mẫu nếu thiết bị có giọng Tây Ban Nha.</p><h3>Ghi nhớ</h3><p>${esc(x.grammar_vi)}</p></div><div class="card"><h2>Từ và cụm câu mới</h2>${x.new_ids.map(k=>wordCard(getWord(k))).join('')}</div>${b('Bắt đầu luyện tập','begin','primary wide')}`);}
function quiz(){const a=state.active,d=lessons[a.lessonId],q=d.exercises[a.index];if(!q){speaking();return}const n=d.exercises.length;let input='';if(a.feedback){const f=a.feedback;input=`<div class="card ${f.outcome==='correct'?'ok':f.outcome==='incorrect'?'bad':'neutral'}"><h3>${f.outcome==='correct'?'Chính xác':f.outcome==='incorrect'?'Chưa khớp đáp án mẫu':'Không tính điểm'}</h3><p>${esc(q.feedback_vi)}</p>${f.accent?'<p>Chú ý dấu trọng âm trong cách viết chuẩn.</p>':''}<p><strong>${esc(q.accepted_answers.join(' / '))}</strong></p>${q.type==='typed'?sound(q.accepted_answers[0]):''}${f.outcome==='incorrect'&&q.type==='typed'?b('Câu của tôi có thể đúng · đánh dấu để xem lại','ungrade'):''}</div>${b('Tiếp tục','next','primary wide')}`}else if(q.type==='choice'){const opts=ext[a.lessonId].exercise_ui[q.id]?.options||q.accepted_answers;input=randomize(opts).map(v=>b(v,'answer:'+v,'option')).join('')}else{input=`<label for="answer">Câu trả lời tiếng Tây Ban Nha</label><input id="answer" class="answer" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Nhập câu của bạn"><div class="row keyboard">${['á','é','í','ó','ú','ü','ñ','¿','¡'].map(c=>b(c,'char:'+c)).join('')}</div>${b('Kiểm tra','check','primary wide')}${b('Không nhớ','skip','wide')}`}
render(`<div class="row between"><span class="eyebrow">Ngày ${ext[a.lessonId].day} · ${a.index+1}/${n}</span>${b('Tạm dừng','home')}</div><div class="bar"><span style="width:${a.index/n*100}%"></span></div><div class="card"><p class="eyebrow">${esc(label[q.skill])}</p><h2>${esc(q.prompt_vi)}</h2>${input}</div>`);questionStart=performance.now();$('answer')?.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();action(()=>submit($('answer').value))}})}
async function submit(answer,skip=false){const a=state.active;if(!a||a.feedback)return;const q=lessons[a.lessonId].exercises[a.index];if(!skip&&!String(answer).trim()){notice('Nhập câu trả lời hoặc chọn Không nhớ.');return}const g=skip?{outcome:'incorrect',accent:false}:grade(answer,q.accepted_answers);const attempt={attempt_id:id(),session_id:a.sessionId,exercise_id:q.id,knowledge_ids:q.knowledge_ids,skill:q.skill,answer:skip?null:answer,outcome:g.outcome,hint_used:false,response_ms:Math.round(performance.now()-questionStart),occurred_at:new Date().toISOString(),first_attempt:!state.attempts.some(x=>x.exercise_id===q.id&&x.session_id===a.sessionId),cue_mode:q.type};state.attempts.push(attempt);a.feedback={...g,attemptId:attempt.attempt_id};if(q.skill==='recall'&&q.knowledge_ids.length===1){const k=q.knowledge_ids[0];a.feedback.previousReview=state.reviews[k]??null;a.feedback.reviewKey=k;state.reviews[k]=reviewNext(state.reviews[k],g.outcome==='correct')}await persist();quiz()}
async function next(){const a=state.active;if(!a.feedback)return;a.index++;a.feedback=null;if(a.index>=lessons[a.lessonId].exercises.length)a.stage='speak';await persist();resume()}
function speaking(){const a=state.active;render(`<div class="card"><p class="eyebrow">Tự luyện nói · Không chấm điểm</p><h1>Thử nói thành tiếng</h1><p>${esc(ext[a.lessonId].speaking_task_vi)}</p><p class="muted">Không ghi âm và không dùng microphone. Tự đánh giá mức độ thoải mái.</p>${b('Đã thử nói','finish:yes','primary wide')}${b('Bỏ qua','finish:no','wide')}</div>`)}
async function finish(v){const a=state.active,all=state.attempts.filter(x=>x.session_id===a.sessionId&&x.first_attempt),scored=all.filter(x=>['correct','incorrect'].includes(x.outcome));state.done[a.lessonId]={correct:scored.filter(x=>x.outcome==='correct').length,total:scored.length,speaking:v,finishedAt:new Date().toISOString()};state.active=null;await persist();render(`<div class="card hero"><p class="eyebrow">Hoàn thành buổi học</p><h1>¡Muy bien!</h1><p>${scored.filter(x=>x.outcome==='correct').length}/${scored.length} đáp án đúng theo bộ mẫu.</p><p class="muted">Các câu chưa chắc chắn không được tính sai nếu bạn đánh dấu để xem lại.</p>${b('Về trang học','home','primary wide')}</div>`)}
function review(){screen='review';reviewKey=dueKeys(state)[0]||null;reviewFlip=false;reviewCard()}
function reviewCard(){const w=getWord(reviewKey);render(w?`<div class="card"><p class="eyebrow">Ôn tập đến hạn · ${dueKeys(state).length} thẻ</p><p class="muted">Lịch tạm thời · Tự đánh giá · Chưa dùng FSRS</p><h2>${esc(w.meaning_vi)}</h2><p class="muted">Tự nói câu tiếng Tây Ban Nha trước khi lật thẻ.</p>${reviewFlip?`<div class="word">${esc(w.target)}</div><div class="ipa">${esc(w.pronunciation.ipa)}</div>${sound(w.target)}<p>${esc(w.pronunciation.note_vi)}</p><div class="row">${b('Chưa nhớ','rate:no')}${b('Đã nhớ','rate:yes','primary')}</div>`:b('Lật thẻ','flip','primary wide')}</div>`:`<div class="card"><h2>Chưa có thẻ đến hạn</h2><p>${b('Về trang học','home','primary wide')}</p><p>Học bài mới để tạo thẻ ôn tập. Lịch tạm thời 1–3–7–14 ngày; chưa phải FSRS.</p></div>`)}
async function rateReview(known){const k=reviewKey,w=getWord(k),old=state.reviews[k],now=Date.now();state.attempts.push({attempt_id:id(),session_id:id(),exercise_id:'review:'+k,knowledge_ids:[k],skill:'recall',answer:null,outcome:known?'correct':'incorrect',hint_used:false,response_ms:0,occurred_at:new Date(now).toISOString(),first_attempt:true,cue_mode:'spoken'});state.reviews[k]=reviewNext(old,known,now);await persist();review()}
function words(){screen='words';render(`<div class="card"><h2>Phát âm</h2><p class="muted">Giọng tổng hợp của thiết bị, không phải bản ghi người thật. Chọn giọng Tây Ban Nha có sẵn.</p><label for="voice">Giọng đọc</label><select id="voice"></select><div class="row">${b('Chậm','speed:0.7')}${b('Thường','speed:0.9')}${sound('Hola. Buenos días.')}</div></div><div class="card"><h2>Kho kiến thức · ${knowledge.length}</h2>${knowledge.map(wordCard).join('')}</div>`);refreshVoices();$('voice').onchange=e=>voicePref=e.target.value;}
function download(name,obj){const url=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
const prefix = '#academy-v1=';
function takeLink() {
  if (!location.hash.startsWith(prefix)) return '';
  const payload = location.hash.slice(prefix.length);
  history.replaceState(null, '', location.pathname + location.search);
  return payload;
}
let incoming = takeLink();
const snapshot = () => ({kind:'academy-backup-v1',language_id:pack.language_id,
  pack_version:pack.pack_version,state});
let driveMessage = 'Chưa kết nối Google Drive.';
function driveStatus(message) {
  driveMessage = message;
  const pill = $('drive-pill');
  if (pill) {
    pill.hidden = false;
    pill.textContent = message;
  }
  if ($('drive-message')) {
    $('drive-message').textContent = message;
    $('drive-connected').hidden = !drive.connected();
    $('drive-setup').hidden = drive.connected();
    $('drive-connect').hidden = !window.google?.accounts?.oauth2;
  }
}
const drive = setupDrive({
  snapshot,
  validate: file => validateBackup(file,pack,lessons,knowledge),
  empty: s => JSON.stringify(s) === JSON.stringify(newState(pack.lesson_ids)),
  available: () => !!state && storageOK && !busy,
  status:driveStatus,
  describe:s => (s.reading?.recent.length?'Tập '+s.reading.recent[0].volume+' tr. '+s.reading.recent[0].page+' · ':'')+Object.keys(s.done).length+' bài, '+s.attempts.length+' lượt'+
    (s.active?' · '+lessons[s.active.lessonId].goal_vi:'')+
    (s.attempts.length?' · '+new Date(s.attempts.at(-1).occurred_at).toLocaleString('vi-VN'):''),
  apply:async candidate => {
    if (busy || $('answer')?.value || $('transfer-pass')?.value || $('in-link')?.value || pendingUpdate) return false;
    busy = true;
    try {
      await replaceFromDevice(state,candidate);
      state = candidate;
      committed = structuredClone(state);
      if (screen === 'library') showLibrary();
      else if (screen === 'coach') coach();
      else home();
      notice('Đã tải tiến độ từ Google Drive.');
      return true;
    } finally { busy = false; }
  }
});

function drivePanel() {
  return `<div class="card">
    <h2>Đồng bộ Google Drive</h2>
    <p id="drive-message" role="status">${esc(driveMessage)}</p>
    <div id="drive-setup" ${drive.connected()?'hidden':''}>
      <p>Dùng cùng tài khoản và Client ID trên hai máy. Chỉ cấp quyền cho vùng dữ liệu riêng của ứng dụng.</p>
      <label for="drive-client">OAuth Client ID công khai</label>
      <input class="answer" id="drive-client" value="${esc(drive.savedClient())}" autocomplete="off" placeholder="…apps.googleusercontent.com">
      ${b('Chuẩn bị đăng nhập','drive-prepare','wide')}
      <div id="drive-connect" ${window.google?.accounts?.oauth2?'':'hidden'}>${b('Kết nối Google Drive','drive-connect','primary wide')}</div>
      <details><summary>Thiết lập lần đầu</summary>
        <p>Tạo dự án tại <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer">Google Cloud</a>, bật Google Drive API và thêm email của bạn vào Test users. Tạo OAuth Client loại Web application với Authorized JavaScript origins là <strong>${esc(location.origin)}</strong>.</p>
        <p>Chỉ nhập Client ID. Không nhập Client Secret hay mật khẩu Google.</p>
        <a href="./drive-setup.html" target="_blank" rel="noopener">Xem hướng dẫn từng bước</a>
      </details>
    </div>
    <div id="drive-connected" ${drive.connected()?'':'hidden'}>
      ${b('Đồng bộ ngay','drive-now','primary wide')}${b('Ngắt kết nối','drive-stop','wide')}
    </div>
    <p class="muted">Tự lưu sau khi gửi câu trả lời. Đợi “Đã đồng bộ Drive” trước khi tắt máy. Mở lại trang hoặc hết phiên cần kết nối lại. Nếu hai máy khác nhau, hãy sao lưu trước khi chọn bản giữ lại.</p>
  </div>`;
}

const devicePanel = () => `<div class="card">
  <h2>Học trên máy khác</h2>
  <p>Chuyển tiến độ giữa điện thoại và máy tính. Tạo liên kết mới mỗi lần đổi máy. Chỉ chuyển câu đã gửi.</p>
  <p class="muted">Dùng cụm mật khẩu khó đoán từ 12 ký tự, không dùng mật khẩu tài khoản. Giữ riêng, không gửi cùng liên kết.</p>
  <label for="transfer-pass">Cụm mật khẩu riêng</label>
  <input class="answer" id="transfer-pass" type="password" autocomplete="off" minlength="12">
  ${incoming ? b('Mở tiến độ nhận được','receive','primary wide') : b('Tạo liên kết mã hóa','send','primary wide')}
  <div id="transfer-output"></div>
  <details><summary>Dán liên kết từ máy khác</summary>
    <textarea id="in-link" class="answer" aria-label="Liên kết nhận" spellcheck="false"></textarea>
    ${b('Xem tiến độ trước khi nhận','paste','wide')}
  </details>
  <details><summary>Khôi phục sau khi đổi máy</summary>
    <p>Máy này giữ một bản ngay trước lần nhận gần nhất.</p>
    ${b('Xem bản trước khi nhận','recover','wide')}
  </details>
</div>`;

async function receiveState(candidate) {
  if (!storageOK) throw Error('Chưa mở được bộ nhớ. Hãy tải lại trang.');
  const summary = s => (s.reading?.recent.length?'Tập '+s.reading.recent[0].volume+' tr. '+s.reading.recent[0].page+' · ':'')+Object.keys(s.done).length+' bài hoàn thành, '+s.attempts.length+' lượt, '+
    (s.active ? 'đang học '+lessons[s.active.lessonId].goal_vi : 'không có bài dở');
  if (JSON.stringify(candidate) === JSON.stringify(state)) {
    notice('Hai bản tiến độ giống nhau.');
    return;
  }
  const divergent = state.attempts.some((a,i) => JSON.stringify(a)!==JSON.stringify(candidate.attempts[i]));
  const warning = divergent ? 'Có câu trả lời trên máy này không có trong bản nhận.\n' : '';
  if (!confirm(warning+'Máy này: '+summary(state)+'\nBản nhận: '+summary(candidate)+
    '\nThay thế tiến độ? Hai bản sẽ không gộp. Bản hiện tại được giữ để hoàn tác.')) return;
  try {
    await replaceFromDevice(state,candidate);
  } catch {
    throw Error('Chưa thể lưu. Tiến độ cũ còn nguyên. Đóng các tab khác và tải lại trang.');
  }
  state = candidate;
  committed = structuredClone(state);
  pendingUpdate = null;
  incoming = '';
  drive.changed();
  $('storage').textContent = '✓ Đã lưu trên máy';
  home();
  notice('Đã nhận tiến độ. Khi đổi máy lần tới, hãy tạo liên kết mới.');
  window.scrollTo(0,0);
}

async function deviceAction(key) {
  const password = $('transfer-pass').value;
  if (key === 'recover') {
    const old = await readRecovery();
    if (!old) throw Error('Chưa có bản tiến độ trước khi nhận.');
    return receiveState(validateBackup({...snapshot(),state:old},pack,lessons,knowledge));
  }
  if (key === 'copy') {
    const link = $('out-link');
    link.select();
    try {
      await navigator.clipboard.writeText(link.value);
      $('copy-status').textContent = 'Đã sao chép. Gửi cho chính bạn rồi mở trên máy kia.';
    } catch {
      $('copy-status').textContent = 'Hãy sao chép phần liên kết đã chọn.';
    }
    return;
  }
  if (key === 'send') {
    const payload = await seal(snapshot(),password);
    $('transfer-pass').value = '';
    $('transfer-output').innerHTML = `<p>Gửi riêng cho chính bạn. Nếu liên kết bị cắt, hãy dùng bản sao lưu JSON riêng tư.</p>
      <textarea id="out-link" readonly class="answer" aria-label="Liên kết mã hóa"></textarea>
      ${b('Sao chép liên kết','copy','wide')}<p role="status" id="copy-status"></p>`;
    $('out-link').value = location.origin + location.pathname + prefix + payload;
    return;
  }
  let file;
  try {
    const payload = key === 'paste' ? $('in-link').value.trim().split(prefix)[1] : incoming;
    file = await unseal(payload,password);
  } catch {
    throw Error('Không mở được. Kiểm tra mật khẩu và liên kết đầy đủ.');
  }
  const candidate = validateBackup(file,pack,lessons,knowledge);
  $('transfer-pass').value = '';
  await receiveState(candidate);
}

function coach(){screen='coach';const m=metrics(state.attempts);render(`${drivePanel()}${devicePanel()}<div class="stats"><div class="card"><strong>${Object.keys(state.done).length}/7</strong><small>Bài học</small></div><div class="card"><strong>${state.attempts.length}</strong><small>Lượt trả lời</small></div><div class="card"><strong>${dueKeys(state).length}</strong><small>Thẻ đến hạn</small></div></div><div class="card"><h2>Năng lực quan sát được</h2>${m.map(x=>`<div class="line row between"><span>${esc(label[x.skill])}</span><strong>${x.accuracy===null?'Chưa có dữ liệu':Math.round(x.accuracy*100)+'% ('+x.correct+'/'+x.eligible+')'}</strong></div>`).join('')}<small>Chỉ tính lượt đầu không gợi ý, loại trừ thẻ tự đánh giá; không phải điểm CEFR. Chưa đo nghe, nói hoặc trí nhớ dài hạn vì thiếu dữ liệu.</small></div><div class="card"><h2>AI Coach</h2><p>Xuất báo cáo, đính kèm trong ChatGPT và yêu cầu phân tích. Không cần API key.</p>${b('Xuất báo cáo JSON','export','primary wide')}<p class="muted">Báo cáo có câu trả lời của bạn, chỉ chia sẻ khi muốn.</p><label for="update">Nhập curriculum_update.json</label><input id="update" type="file" accept="application/json,.json"><div id="preview"></div><p class="muted">PoC chỉ áp dụng thứ tự bài; ngân sách và giới hạn từ mới được hiển thị nhưng chưa điều phối tự động.</p></div><div class="card"><h2>Sao lưu dữ liệu</h2>${b('Tải bản sao lưu','backup','wide')}<label for="restore">Khôi phục bản sao lưu</label><input id="restore" type="file" accept=".json,application/json"><p class="muted">Chỉ khôi phục bản sao lưu của ứng dụng này; tiến độ hiện tại sẽ bị thay thế sau xác nhận.</p></div>`);$('update').onchange=()=>action(async()=>{pendingUpdate=null;$('preview').textContent='';const f=$('update').files[0];if(!f)return;pendingUpdate=validateUpdate(JSON.parse(await f.text()),state,pack);$('preview').innerHTML=`<div class="card neutral"><strong>${esc(pendingUpdate.rationale)}</strong><p>Thứ tự: ${esc(pendingUpdate.lesson_order.join(' → '))}</p><p>Đề xuất tối đa ${pendingUpdate.new_items_cap} từ mới; ${esc(JSON.stringify(pendingUpdate.time_budget_minutes))}</p>${b('Áp dụng thứ tự bài','apply','primary wide')}</div>`});$('restore').onchange=()=>action(async()=>{const f=$('restore').files[0];if(!f)return;$('restore').value='';
notice('');
const candidate=validateBackup(JSON.parse(await f.text()),pack,lessons,knowledge);
if(confirm('Thay thế tiến độ hiện tại?')){
  await persist(candidate);
  pendingUpdate=null;
  coach();
  notice('Đã khôi phục bản sao lưu.');
}
});}
document.addEventListener('click',e=>{const el=e.target.closest('button');if(!state||busy||!el||el.disabled)return;const nav=el.dataset.nav;if(nav){notice('');({home,review,words,coach,library:showLibrary})[nav]();return}const raw=el.dataset.act;if(!raw)return;const i=raw.indexOf(':'),key=i<0?raw:raw.slice(0,i),arg=i<0?'':raw.slice(i+1);action(async()=>{notice('');if(key==='book')readBook(arg);else if(key==='library')showLibrary();else if(key==='drive-prepare'){
  if(!storageOK)throw Error('Cần mở được bộ nhớ trên máy trước khi kết nối.');
  await drive.prepare($('drive-client').value.trim());
}
else if(key==='drive-connect')drive.connect();
else if(key==='drive-stop')drive.disconnect();
else if(key==='drive-now'){setTimeout(drive.now,0);}
else if(['recover','send','receive','copy','paste'].includes(key))await deviceAction(key);else if(key==='say')speak(arg);else if(key==='speed'){rate=+arg;notice('Tốc độ '+arg+'×')}else if(key==='home')home();else if(key==='start')await start(arg);else if(key==='resume')resume();else if(key==='begin'){state.active.stage='quiz';await persist();quiz()}else if(key==='answer')await submit(arg);else if(key==='check')await submit($('answer')?.value??'');else if(key==='skip')await submit('',true);else if(key==='char'){const f=$('answer');f.setRangeText(arg,f.selectionStart,f.selectionEnd,'end');f.focus()}else if(key==='next')await next();else if(key==='ungrade'){const a=state.active,f=a.feedback,x=state.attempts.find(x=>x.attempt_id===f.attemptId);x.outcome='ungraded';f.outcome='ungraded';if(f.reviewKey){if(f.previousReview)state.reviews[f.reviewKey]=f.previousReview;else delete state.reviews[f.reviewKey]}await persist();quiz()}else if(key==='finish')await finish(arg);else if(key==='review')review();else if(key==='flip'){reviewFlip=true;reviewCard()}else if(key==='rate')await rateReview(arg==='yes');else if(key==='export'){const r=report(state,pack);state.reportIds.push(r.report_id);await persist();download('learning_report.json',r)}else if(key==='backup')download('academy_backup.json',{kind:'academy-backup-v1',pack_version:pack.pack_version,language_id:pack.language_id,state});else if(key==='apply'){if(!pendingUpdate)return;validateUpdate(pendingUpdate,state,pack);state.order=[...pendingUpdate.lesson_order];state.updates.push(pendingUpdate);const saved=await persist();pendingUpdate=null;coach();if(saved)notice('Đã áp dụng thứ tự bài. Các đề xuất khác chưa tự động thực thi.')}})});
try{[pack,knowledge,ext]=await Promise.all([get('manifest.json'),get('knowledge.json'),get('lesson_extensions.json')]);lessons=Object.fromEntries(await Promise.all(pack.lesson_ids.map(async k=>[k,await get('lessons/'+k+'.json')])));try{await openStore();state=await readState()||newState(pack.lesson_ids);committed=structuredClone(state);storageOK=true;$('storage').textContent='✓ Lưu trên máy';navigator.storage?.persist?.().catch(()=>{})}catch(e){state=newState(pack.lesson_ids);notice('Không mở được kho dữ liệu. Tiến độ chỉ tồn tại trong phiên.');$('storage').textContent='⚠ Chưa lưu'}window.speechSynthesis?.addEventListener('voiceschanged',refreshVoices);refreshVoices();if(drive.savedClient())driveStatus('Drive chưa kết nối · Mở Tiến độ để đăng nhập lại');if(incoming)coach();else if(location.hash==='#books')showLibrary();else home()}catch(e){render('<div class="card"><h2>Không thể mở giáo trình</h2><p>'+esc(e.message)+'</p><p>Chạy qua HTTP(S), không mở file HTML trực tiếp.</p></div>');$('storage').textContent='Lỗi tải'}

window.addEventListener('hashchange', () => {
  if (location.hash==='#books' && state && !busy) return showLibrary();
  const value = takeLink();
  if (!value) return;
  incoming = value;
  if (state && !busy) coach();
  else notice('Mở Tiến độ để nhận liên kết.');
});
