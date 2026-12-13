import {books, validPage} from './catalogue.js';

const pdf = volume => './books/fsi/'+volume+'.pdf';
const openButton = (volume,page,label,style='') =>
  `<button class="${style}" data-act="book:${volume},${page}">${label}</button>`;
const chapters = (book,volume) => book.topics.map((title,i) =>
  openButton(volume,book.offsets[i],`<span>Bài ${book.start+i} · ${title}</span><small>tr. ${book.offsets[i]}</small>`,'chapter')).join('');

export function library(reading) {
  const recent = reading?.recent ?? [];
  const last = recent[0];
  return `<div class="card hero">
    <p class="eyebrow">Thư viện · 4 tập · 55 bài · 2.496 trang</p>
    <h1>FSI Spanish Basic Course</h1>
    <p>Hội thoại và luyện nói theo mẫu, có giải thích bằng tiếng Anh.</p>
    ${last ? openButton(last.volume,last.page,`Đọc tiếp · Tập ${last.volume} · Trang ${last.page}`,'primary wide')
      : openButton(1,16,'Bắt đầu bài 1 · Câu nói thông dụng','primary wide')}
    <p class="muted">Chạm mép trái hoặc phải để lật trang. Chạm giữa để ẩn hoặc hiện thanh đọc.</p></div>
    ${recent.length ? `<details class="card"><summary>Lịch sử đọc · ${recent.length} trang gần đây</summary>
      ${recent.map(r=>openButton(r.volume,r.page,`<span>Tập ${r.volume} · Trang ${r.page}</span><small>${new Date(r.at).toLocaleString('vi-VN',{dateStyle:'short',timeStyle:'short'})}</small>`,'chapter')).join('')}</details>` : ''}
    ${books.map((book,i)=>{
      const v=i+1, page=reading?.last[v];
      return `<article class="card volume"><small>TẬP 0${v} · BÀI ${book.start}–${book.start+book.offsets.length-1} · ${book.pages} TRANG</small>
        <h2>${book.title}</h2><div class="row">
        ${openButton(v,page || 1,page?'Đọc tiếp trang '+page:'Mở từ bìa','primary')}
        <a href="${pdf(v)}" download="FSI-Spanish-${v}.pdf">Tải PDF · ${[19,16,23,16][i]} MB</a></div>
        <details><summary>Mục lục tập ${v}</summary>${chapters(book,v)}</details></article>`;
    }).join('')}
    <p class="muted">Foreign Service Institute, U.S. Department of State · Bản in 1959–1982. Một số cách nói và tình huống đã cũ. Số trang tính từ bìa PDF. Lịch sử chỉ ghi khi đọc trên web, không tính là hoàn thành bài học. <a href="https://fsi-languages.yojik.eu/languages/FSI/Spanish/Basic/">Kho gốc</a></p>`;
}

export function mountReader(view,volume,start,save) {
  if (!validPage(volume,start)) throw Error('Trang không hợp lệ.');
  const book=books[volume-1];
  view.innerHTML=`<div class="reader" role="region" aria-label="FSI · Tập ${volume}">
    <div class="book-bar">
      <button data-act="library">‹ Thư viện</button>
      <select aria-label="Chuyển bài" id="unit">
        <option value="1">Tập ${volume} · Bìa và phần đầu sách</option>
        ${book.topics.map((t,i)=>`<option value="${book.offsets[i]}">Bài ${book.start+i} · ${t}</option>`).join('')}
      </select>
      <button id="zoom" class="primary" aria-label="Toàn màn hình" title="Toàn màn hình">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>
        </svg><span>Toàn màn hình</span>
      </button>
    </div>
    <div id="sheet" title="Chạm bên trái hoặc phải để lật trang, chạm giữa để ẩn hoặc hiện thanh đọc"></div>
    <div class="book-bottom">
      <form id="pager">
        <button type="button" id="prev" aria-label="Trang trước" title="Trang trước (←)">‹</button>
        <input id="page-number" aria-label="Số trang" type="number" min="1" max="${book.pages}" required value="${start}">
        <span>/ ${book.pages}</span><button>Đi</button>
        <button type="button" id="next-page" aria-label="Trang sau" title="Trang sau (→)">›</button>
      </form>
      <small id="reading-status" role="status"></small>
      <a href="${pdf(volume)}" target="_blank" rel="noopener">PDF gốc</a>
    </div>
    <button id="leave-focus" aria-label="Hiện thanh đọc" title="Hiện thanh đọc">✕</button>
  </div>`;
  const el = id => view.querySelector('#'+id);
  const input = el('page-number'), sheet=el('sheet'), unit=el('unit'), status=el('reading-status');
  const prev=el('prev'), next=el('next-page');
  let task, doc, current, loading=false, stopped=false;
  async function show(page) {
    if (loading || stopped || !validPage(volume,page)) return;
    loading=true;
    status.textContent='Đang tải trang '+page+'…';
    input.value=page;
    unit.value=book.offsets.filter(n=>n<=page).at(-1) || 1;
    prev.disabled=next.disabled=input.disabled=unit.disabled=true;
    try {
      if (!doc) {
        const lib=await import('./vendor/pdfjs/legacy/build/pdf.min.mjs');
        if (stopped) return;
        lib.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdfjs/legacy/build/pdf.worker.min.mjs',import.meta.url).href;
        task=lib.getDocument({url:pdf(volume),disableAutoFetch:true,disableStream:true,
          wasmUrl:new URL('./vendor/pdfjs/wasm/',import.meta.url).href,
          standardFontDataUrl:new URL('./vendor/pdfjs/standard_fonts/',import.meta.url).href});
        doc=await task.promise;
      }
      if (stopped) return;
      const source=await doc.getPage(page);
      const viewport=source.getViewport({scale:2000/source.getViewport({scale:1}).width});
      const canvas=document.createElement('canvas');
      canvas.width=viewport.width;
      canvas.height=viewport.height;
      canvas.setAttribute('aria-label',`Tập ${volume}, trang ${page}`);
      await source.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
      source.cleanup();
      if (stopped) return;
      sheet.replaceChildren(canvas);
      current=page;
      status.textContent='Trang '+page+' · Đang lưu…';
      try {
        const saved=await save(volume,page);
        status.textContent='Trang '+page+(saved?' · Đã lưu trên máy':' · Chưa lưu');
      } catch { controls(false); status.textContent='Chưa lưu vị trí. Nhấn Đi để thử lại.'; }
    } catch {
      if (!stopped) {
        current=page;
        controls(false);
        sheet.replaceChildren();
        status.textContent='Không tải được trang. Nhấn Đi để thử lại hoặc mở PDF gốc.';
      }
    } finally {
      input.disabled=unit.disabled=loading=false;
      prev.disabled=page===1;
      next.disabled=page===book.pages;
    }
  }
  prev.onclick=()=>show((current||start)-1);
  next.onclick=()=>show((current||start)+1);
  el('pager').onsubmit=e=>{e.preventDefault();show(input.valueAsNumber);};
  unit.onchange=()=>show(Number(unit.value));
  const reader=view.querySelector('.reader');
  const zoom=el('zoom'), leave=el('leave-focus');
  document.body.classList.add('reading-book');
  let full=false;
  function controls(hidden) {
    reader.classList.toggle('quiet',hidden);
  }
  function setFull(value) {
    full=value;
    controls(full);
    const label=full?'Thoát toàn màn hình':'Toàn màn hình';
    zoom.title=label;
    zoom.setAttribute('aria-label',label);
    zoom.querySelector('span').textContent=label;
    leave.title=full?'Thoát toàn màn hình':'Hiện thanh đọc';
    leave.setAttribute('aria-label',leave.title);
  }
  function exit() {
    setFull(false);
    if (document.fullscreenElement===reader) document.exitFullscreen().catch(()=>{});
  }
  zoom.onclick=async ()=>{
    if (full) return exit();
    setFull(true);
    // Keep the edge-to-edge layout even where native fullscreen is unavailable.
    if (reader.requestFullscreen && document.fullscreenEnabled) {
      try { await reader.requestFullscreen(); } catch { /* viewport fallback */ }
    }
  };
  leave.onclick=exit;
  reader.onfullscreenchange=()=>{
    if (!document.fullscreenElement) setFull(false);
  };
  function turn(direction) {
    if (!loading && current) show(current+direction);
  }
  sheet.onclick=e=>{
    if (e.target.tagName!=='CANVAS') return;
    const rect=e.target.getBoundingClientRect();
    const fraction=(e.clientX-rect.left)/rect.width;
    if (fraction<1/3) turn(-1);
    else if (fraction>2/3) turn(1);
    else controls(!reader.classList.contains('quiet'));
  };
  function keydown(e) {
    if (e.key==='Escape' && (full || reader.classList.contains('quiet'))) {
      exit();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input,select,textarea')) return;
    if (['ArrowLeft','ArrowRight','PageUp','PageDown'].includes(e.key)) {
      e.preventDefault();
      turn(['ArrowLeft','PageUp'].includes(e.key)?-1:1);
    }
  }
  document.addEventListener('keydown',keydown);
  show(start);
  return () => {
    stopped=true;
    document.removeEventListener('keydown',keydown);
    document.body.classList.remove('reading-book');
    exit();
    task?.destroy().catch(()=>{});
  };
}
