"""Run in a fresh browser context with synthetic answers only."""
import json
from copy import deepcopy
from pathlib import Path
from playwright.sync_api import expect
from jsonschema import Draft202012Validator, FormatChecker

def run_pilot(page, root, url):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('dialog', lambda dialog: dialog.accept())
    page.set_default_timeout(10000)
    page.goto(url)

    def load(name):
        return json.loads((root / 'data' / (name + '.json')).read_text())

    def btn(name):
        return page.get_by_role('button', name=name, exact=True)

    def resume():
        page.reload()
        btn('Tiếp tục').tap()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

    def download(name):
        with page.expect_download() as result:
            btn(name).click()
        return json.loads(Path(result.value.path()).read_text())

    def restore(file, message):
        page.locator('#restore').set_input_files({
            'name':'backup.json', 'mimeType':'application/json',
            'buffer':json.dumps(file).encode()})
        expect(page.locator('#notice')).to_contain_text(message)

    expect(btn('Bắt đầu học')).to_be_visible(timeout=10000)
    btn('Từ vựng').tap()
    ipa = page.locator('.ipa')
    expect(ipa).to_have_text([w['pronunciation']['ipa'] for w in load('knowledge')])
    for line in ipa.all():
        expect(line).to_be_visible()
    page.evaluate("speechSynthesis.getVoices = () => []")
    btn('♪ Nghe').first.tap()
    expect(page.locator('#notice')).to_contain_text('Không tìm thấy')
    btn('Học').tap()
    expected = []
    for day, key in enumerate(load('manifest')['lesson_ids'], 1):
        lesson = load('lessons/' + key)
        questions = lesson['exercises']
        btn('Bắt đầu học').tap()
        if day != 7:
            expect(btn('Bắt đầu luyện tập')).to_be_visible()
            resume()
            btn('Bắt đầu luyện tập').tap()
        expect(page.get_by_role('heading', name=questions[0]['prompt_vi'], exact=True)).to_be_visible()
        resume()
        for i, q in enumerate(questions):
            expected.append(q['id'])
            expect(page.get_by_role('heading', name=q['prompt_vi'], exact=True)).to_be_visible()
            answer = q['accepted_answers'][-1]
            if q['type'] == 'choice':
                btn(answer).evaluate('(b) => { b.click(); b.click() }')
            else:
                field = page.locator('#answer')
                field.fill(answer)
                # Synchronous events before the IndexedDB transaction can finish.
                field.evaluate("""el => {
                  for (let n=0;n<2;n++) el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));
                  document.querySelector('[data-nav=coach]').click();
                }""")
            correct = page.get_by_role('heading', name='Chính xác')
            expect(correct).to_be_visible()
            if i == 0:
                resume()
                expect(correct).to_be_visible()
            btn('Tiếp tục').click()
        expect(btn('Đã thử nói')).to_be_visible()
        resume()
        btn('Đã thử nói').tap()
        expect(page.get_by_text(f'{len(questions)}/{len(questions)} đáp án đúng theo bộ mẫu.')).to_be_visible()
        btn('Về trang học').tap()
        page.reload()
        expect(page.locator('.hero')).to_contain_text(f'{day}/7 bài hoàn thành')
        print('PASS resume and finish', key, flush=True)

    btn('Tiến độ').tap()
    report = download('Xuất báo cáo JSON')
    Draft202012Validator(load('learning_report.schema'),format_checker=FormatChecker()).validate(report)
    assert [a['exercise_id'] for a in report['attempts']] == expected
    assert len(set(a['attempt_id'] for a in report['attempts'])) == 83
    assert len(set(a['session_id'] for a in report['attempts'])) == 7
    backup = download('Tải bản sao lưu')
    assert backup['state']['attempts'] == report['attempts']
    for path, bad in [
        (['pack_version'], 'bad'), (['language_id'], 'other'),
        (['state','attempts',0,'session_id'], 123),
        (['state','attempts',1,'exercise_id'], 'foreign'),
        (['state','attempts',1,'knowledge_ids'], ['unknown']),
        (['state','reviews','hola','level'], '2'),
        (['state','done','es-01','correct'], -1),
        (['state','active'], {'lessonId':'unknown'}),
    ]:
        damaged = deepcopy(backup)
        parent = damaged
        for k in path[:-1]:
            parent = parent[k]
        parent[path[-1]] = bad
        restore(damaged, 'không tương thích')
    assert download('Tải bản sao lưu') == backup
    print('PASS 27 IPA, exactly 83 attempts and invalid backup rejection', flush=True)

    # Revisit a completed lesson, flag an unlisted answer and save mid-quiz.
    btn('Học').tap()
    page.locator('.day').first.tap()
    btn('Bắt đầu luyện tập').tap()
    btn('Xin chào').tap()
    btn('Tiếp tục').tap()
    page.locator('#answer').fill('otra respuesta')
    btn('Kiểm tra').tap()
    page.locator('[data-act=ungrade]').tap()
    expect(page.get_by_role('heading', name='Không tính điểm')).to_be_visible()
    btn('Tiến độ').tap()
    mid = download('Tải bản sao lưu')
    assert len(mid['state']['attempts']) == 85
    assert mid['state']['attempts'][-1]['outcome'] == 'ungraded'
    damaged = deepcopy(mid)
    damaged['state']['active']['feedback']['attemptId'] = 'unknown'
    restore(damaged, 'không tương thích')
    page.evaluate("() => { IDBObjectStore.prototype.put = () => { throw new DOMException('Full','QuotaExceededError') } }")
    restore(backup, 'Không lưu được')
    assert download('Tải bản sao lưu') == mid
    page.reload()
    btn('Tiến độ').tap()
    assert download('Tải bản sao lưu') == mid
    restore(backup, 'Đã khôi phục')
    assert download('Tải bản sao lưu') == backup
    restore(mid, 'Đã khôi phục')
    resume()
    expect(page.get_by_role('heading', name='Không tính điểm')).to_be_visible()
    btn('Tiến độ').tap()
    restore(backup, 'Đã khôi phục')
    page.evaluate('''() => { const now = Date.now(); Date.now = () => now + 8*86400000; }''')
    btn('Học').tap()
    expect(page.locator('.hero button').first).to_contain_text('Ôn trước')
    expect(page.locator('.day').first).to_be_enabled()
    page.locator('.hero button').first.tap()
    btn('Lật thẻ').tap()
    btn('Đã nhớ').evaluate('(b) => { b.click(); b.click() }')
    expect(btn('Lật thẻ')).to_be_visible()
    btn('Tiến độ').tap()
    after = download('Xuất báo cáo JSON')
    assert len(after['attempts']) == 84 and after['metrics'] == report['metrics']
    assert next(m for m in after['metrics'] if m['skill']=='delayed_recall')['accuracy'] is None
    assert not errors, errors
    print('PASS repeat, failed and successful restore, due review and null retention')
