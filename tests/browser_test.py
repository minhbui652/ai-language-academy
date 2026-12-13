import json, subprocess, time, os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
from jsonschema import Draft202012Validator, FormatChecker
ROOT=Path(__file__).resolve().parents[1]
server=subprocess.Popen(['python','-m','http.server','8765','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 time.sleep(.5)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox'])
  ctx=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,accept_downloads=True)
  page=ctx.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto('http://127.0.0.1:8765'); expect(page.get_by_role('button',name='Bắt đầu học',exact=True)).to_be_visible(); print('PASS home and pack load')
  page.screenshot(path=str(ROOT/'tests/home-preview.png'),full_page=True)
  page.get_by_role('button',name='Bắt đầu học',exact=True).click();expect(page.get_by_text('/ˈola/',exact=True)).to_be_visible();page.get_by_role('button',name='Bắt đầu luyện tập').click()
  expect(page.get_by_text('Chọn nghĩa của: Hola',exact=True)).to_be_visible();page.get_by_role('button',name='Xin chào',exact=True).click();expect(page.get_by_role('heading',name='Chính xác')).to_be_visible();page.get_by_role('button',name='Tiếp tục',exact=True).click()
  expect(page.locator('#answer')).to_be_visible();page.locator('#answer').fill('hola');page.get_by_role('button',name='Kiểm tra',exact=True).click();expect(page.get_by_role('heading',name='Chính xác')).to_be_visible(); print('PASS typed answer via touch button')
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
  page.locator('#update').set_input_files({'name':'update.json','mimeType':'application/json','buffer':json.dumps(update).encode()});expect(page.get_by_role('button',name='Áp dụng thứ tự bài')).to_be_visible();page.get_by_role('button',name='Áp dụng thứ tự bài').click();expect(page.locator('#notice')).to_contain_text('Đã áp dụng');page.get_by_role('button',name='Học',exact=True).click();expect(page.get_by_role('heading',name='Giới thiệu bản thân')).to_be_visible();print('PASS import + apply lesson order')
  page.get_by_role('button',name='Từ vựng',exact=True).click();expect(page.get_by_role('heading',name='Kho kiến thức · 27')).to_be_visible();page.get_by_role('button',name='♪ Nghe',exact=True).first.click();expect(page.locator('#notice')).not_to_be_empty();print('PASS pronunciation controls and status; no audible verification')
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');assert not errors,errors;print('PASS mobile viewport no horizontal overflow and no JS errors')
  browser.close()
finally:
 server.terminate();server.wait()
