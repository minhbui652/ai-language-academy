import json, os, threading, shutil
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from tempfile import TemporaryDirectory
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
from jsonschema import Draft202012Validator, FormatChecker
ROOT=Path(__file__).resolve().parents[1]
site = TemporaryDirectory()
project = Path(site.name) / 'ai-language-academy'
project.mkdir()
for name in ('index.html', 'style.css', 'app.js', 'engine.js', 'storage.js', 'reader.js', 'catalogue.js', 'backup.js', 'transfer.js', 'drive.js', 'drive-setup.html', '.nojekyll'):
    shutil.copyfile(ROOT / name, project / name)
for folder in ('data','books','vendor'):
    shutil.copytree(ROOT / folder, project / folder)
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=site.name))
threading.Thread(target=server.serve_forever, daemon=True).start()
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox'])
  ctx=browser.new_context(viewport={'width':int(os.getenv('WIDTH', '360')),'height':844},is_mobile=True,has_touch=True,accept_downloads=True)
  page=ctx.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(f'http://127.0.0.1:{server.server_port}/ai-language-academy/'); expect(page.get_by_role('button',name='Bắt đầu học',exact=True)).to_be_visible(); print('PASS home and pack load')
  def check_width():
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
  check_width()
  page.get_by_role('button',name='Bắt đầu học',exact=True).click();expect(page.get_by_text('/ˈola/',exact=True)).to_be_visible();page.get_by_role('button',name='Bắt đầu luyện tập').click()
  expect(page.get_by_text('Chọn nghĩa của: Hola',exact=True)).to_be_visible();page.get_by_role('button',name='Xin chào',exact=True).click();expect(page.get_by_role('heading',name='Chính xác')).to_be_visible();page.get_by_role('button',name='Tiếp tục',exact=True).click()
  expect(page.locator('#answer')).to_be_visible();check_width()
  page.locator('#answer').fill('hola')
  page.locator('#answer').dispatch_event('keydown', {'key':'Enter','isComposing':True})
  page.evaluate("() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))")
  expect(page.locator('#answer')).to_have_value('hola')
  page.get_by_role('button',name='Kiểm tra',exact=True).tap();expect(page.get_by_role('heading',name='Chính xác')).to_be_visible(); print('PASS typed answer via touch button')
  page.reload();page.get_by_role('button',name='Tiếp tục',exact=True).click();expect(page.get_by_role('heading',name='Chính xác')).to_be_visible(); print('PASS reload preserves in-progress answer')
  page.get_by_role('button',name='Tiếp tục',exact=True).click()
  lesson=json.loads((ROOT/'data/lessons/es-01.json').read_text())
  for q in lesson['exercises'][2:]:
   if q['type']=='choice': page.get_by_role('button',name=q['accepted_answers'][0],exact=True).click()
   else:
    page.locator('#answer').fill(q['accepted_answers'][0]);page.locator('#answer').press('Enter')
   expect(page.get_by_role('heading',name='Chính xác')).to_be_visible();page.get_by_role('button',name='Tiếp tục',exact=True).click()
  page.get_by_role('button',name='Đã thử nói').click();expect(page.get_by_text('9/9 đáp án đúng theo bộ mẫu.')).to_be_visible(); print('PASS full day 1 + Enter submission')
  page.get_by_role('button',name='Tiến độ',exact=True).click();expect(page.get_by_text('Chưa có dữ liệu',exact=True).first).to_be_visible();
  with page.expect_download() as d: page.get_by_role('button',name='Xuất báo cáo JSON').click()
  r=json.loads(Path(d.value.path()).read_text());Draft202012Validator(json.loads((ROOT/'data/learning_report.schema.json').read_text()),format_checker=FormatChecker()).validate(r);assert len(r['attempts'])==9;assert next(x for x in r['metrics'] if x['skill']=='listening')['accuracy'] is None; print('PASS export report validates v1.0, listening null')
  update={'schema_version':'1.0','update_id':'test-update','source_report_id':r['report_id'],'base_pack_version':r['pack_version'],'language_id':'es','rationale':'Test order','lesson_order':['es-01','es-03','es-02','es-04','es-05','es-06','es-07'],'time_budget_minutes':{'review':3,'input':4,'language_focus':2,'production':4,'assessment':2},'new_items_cap':5}
  check_width()
  page.locator('#update').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':json.dumps(dict(update,base_pack_version='bad')).encode()})
  expect(page.locator('#notice')).to_contain_text('phiên bản')
  expect(page.locator('#preview')).to_be_empty()
  page.locator('#update').set_input_files({'name':'update.json','mimeType':'application/json','buffer':json.dumps(update).encode()});expect(page.get_by_role('button',name='Áp dụng thứ tự bài')).to_be_visible();page.get_by_role('button',name='Áp dụng thứ tự bài').click();expect(page.locator('#notice')).to_contain_text('Đã áp dụng');page.get_by_role('button',name='Học',exact=True).click();expect(page.get_by_role('heading',name='Giới thiệu bản thân')).to_be_visible();print('PASS import + apply lesson order')
  page.reload()
  expect(page.get_by_role('heading',name='Giới thiệu bản thân')).to_be_visible()
  page.get_by_role('button',name='Tiến độ',exact=True).click()
  with page.expect_download() as backup:
   page.get_by_role('button',name='Tải bản sao lưu').click()
  data=Path(backup.value.path()).read_bytes()
  assert json.loads(data)['state']['attempts']==r['attempts']
  page.on('dialog',lambda dialog: dialog.accept())
  page.locator('#restore').set_input_files({'name':'backup.json','mimeType':'application/json','buffer':data})
  expect(page.locator('#notice')).to_contain_text('Đã khôi phục')
  page.reload()
  page.get_by_role('button',name='Tiến độ',exact=True).click()
  with page.expect_download() as restored:
   page.get_by_role('button',name='Xuất báo cáo JSON').click()
  assert json.loads(Path(restored.value.path()).read_text())['attempts']==r['attempts']
  print('PASS backup round trip, update persistence and invalid version rejection')
  page.get_by_role('button',name='Từ vựng',exact=True).click();expect(page.get_by_role('heading',name='Kho kiến thức · 27')).to_be_visible();page.get_by_role('button',name='♪ Nghe',exact=True).first.click();expect(page.locator('#notice')).not_to_be_empty();print('PASS pronunciation controls and status; no audible verification')
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');print(page.locator('#notice').inner_text());assert not errors,errors;print('PASS mobile viewport no horizontal overflow and no JS errors')
  page.evaluate('''() => {
    const synth = window.speechSynthesis;
    synth.getVoices = () => ['en-US','es-ES','es-MX'].map(lang => ({lang, name:lang, voiceURI:lang}));
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text } };
    synth.speak = u => { window.spoken = [u.text,u.voice.lang]; u.onstart() };
    synth.dispatchEvent(new Event('voiceschanged'));
  }''')
  expect(page.locator('#voice option')).to_have_count(3)
  listen=page.get_by_role('button',name='♪ Nghe',exact=True).first
  listen.tap()
  assert page.evaluate('window.spoken') == ['Hola. Buenos días.', 'es-MX']
  page.evaluate("() => { speechSynthesis.speak = u => u.onerror({error:'synthesis-failed'}) }")
  listen.tap()
  expect(page.locator('#notice')).to_contain_text('Không phát được')
  print('PASS simulated late voices, es-MX selection and synthesis error')
  page.get_by_role('button',name='Học',exact=True).tap()
  page.evaluate("() => { IDBObjectStore.prototype.put = () => { throw new DOMException('Full','QuotaExceededError') } }")
  page.get_by_role('button',name='Bắt đầu học',exact=True).tap()
  expect(page.locator('#storage')).to_contain_text('Chưa lưu')
  expect(page.locator('#notice')).to_contain_text('Không lưu được')
  assert not errors,errors
  print('PASS simulated write failure warning')
  # A failed startup read must never allow the empty fallback to overwrite progress.
  page.add_init_script('''{
    if (!sessionStorage.failOnce) {
      sessionStorage.failOnce = '1';
      IDBObjectStore.prototype.get = () => { throw new Error('read failed') };
    }
  }''')
  page.reload()
  expect(page.locator('#storage')).to_contain_text('Chưa lưu')
  page.get_by_role('button',name='Bắt đầu học',exact=True).tap()
  expect(page.get_by_role('button',name='Bắt đầu luyện tập')).to_be_visible()
  page.reload()
  expect(page.get_by_role('heading',name='Giới thiệu bản thân')).to_be_visible(timeout=2000)
  assert not errors,errors
  print('PASS startup read failure preserves existing IndexedDB progress')
  from pilot import run_pilot
  pilot=browser.new_context(viewport=page.viewport_size,is_mobile=True,has_touch=True,accept_downloads=True)
  run_pilot(pilot.new_page(),ROOT,page.url)
  from transfer_test import transfer_test
  transfer_test(browser,page.url)
  from drive_test import drive_test
  drive_test(browser,page.url)
  from reader_test import reader_test
  reader_test(browser,page.url,page.viewport_size["width"])
  browser.close()
finally:
 server.shutdown();server.server_close();site.cleanup()
