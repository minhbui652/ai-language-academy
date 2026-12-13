"""Google is stubbed. No requests, tokens or learning data leave the test."""
import json
from urllib.parse import urlsplit, parse_qs
from playwright.sync_api import expect


def drive_test(browser, url):
    files = {}
    failures = []
    control = {'error': 0}
    client = '123-test.apps.googleusercontent.com'
    script = """window.google={accounts:{oauth2:{initTokenClient(options){
        if (options.scope !== 'https://www.googleapis.com/auth/drive.appdata' ||
            options.include_granted_scopes !== false) throw Error('unexpected scope');
        return {requestAccessToken(){options.callback({access_token:'mock',expires_in:3600})}};
    }}}};"""

    def route(r):
        req = r.request
        uri = urlsplit(req.url)
        headers = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,content-type',
                   'Access-Control-Allow-Methods':'GET,POST,PATCH,OPTIONS'}
        if req.method == 'OPTIONS':
            return r.fulfill(status=204,headers=headers)
        assert req.headers['authorization'] == 'Bearer mock'
        if control['error']:
            return r.fulfill(status=control['error'],headers=headers,json={})
        key = uri.path.split('/')[-1]
        if key == 'about':
            result = {'user':{'permissionId':'test','emailAddress':'test@example.invalid'}}
        elif req.method == 'POST':
            boundary = req.headers['content-type'].split('boundary=')[1]
            parts = req.post_data_buffer.decode().split('--'+boundary)
            meta, data = [json.loads(p.split('\r\n\r\n')[1]) for p in parts[1:3]]
            assert meta['parents'] == ['appDataFolder']
            key = str(len(files)+1)
            files[key] = data
            result = {'id':key}
        elif req.method == 'PATCH':
            data = json.loads(req.post_data_buffer)
            assert files[key]['device'] == data['device']
            files[key] = data
            result = {'id':key}
        elif key == 'files':
            assert parse_qs(uri.query)['spaces'] == ['appDataFolder']
            result = {'files':[{'id':k} for k in files]}
        else:
            result = files[key]
        r.fulfill(headers=headers,json=result)

    def tap(page,name):
        page.get_by_role('button',name=name,exact=True).tap()

    def synced(page):
        expect(page.locator('#drive-pill')).to_contain_text('Đã đồng bộ Drive',timeout=8000)

    def device(width):
        ctx = browser.new_context(viewport={'width':width,'height':844},has_touch=True)
        ctx.route('https://accounts.google.com/gsi/client',lambda r:r.fulfill(
            content_type='application/javascript',body=script))
        ctx.route('https://www.googleapis.com/**',route)
        page = ctx.new_page()
        page.set_default_timeout(5000)
        page.on('pageerror',lambda e: failures.append(str(e)))
        page.on('dialog',lambda d: d.accept('0') if d.type=='prompt' else d.accept())
        page.goto(url)
        return page

    def connect(page):
        expect(page.locator('.hero')).to_be_visible()
        tap(page,'Tiến độ')
        page.locator('#drive-client').fill(client)
        tap(page,'Chuẩn bị đăng nhập')
        tap(page,'Kết nối Google Drive')
        synced(page)
        assert 'mock' not in page.evaluate('JSON.stringify(localStorage)')

    desktop = device(1200)
    connect(desktop)
    tap(desktop,'Học')
    tap(desktop,'Bắt đầu học')
    tap(desktop,'Bắt đầu luyện tập')
    tap(desktop,'Xin chào')
    expect(desktop.get_by_role('heading',name='Chính xác')).to_be_visible()
    synced(desktop)
    assert len(files['1']['backup']['state']['attempts']) == 1
    tap(desktop,'Đọc sách')
    tap(desktop,'Bắt đầu bài 1 · Câu nói thông dụng')
    expect(desktop.locator('#reading-status')).to_contain_text('Trang 16 · Đã lưu',timeout=30000)
    synced(desktop)
    assert files['1']['backup']['state']['reading']['last']['1'] == 16
    desktop.close()

    phone = device(360)
    connect(phone)
    tap(phone,'Đọc sách')
    expect(phone.get_by_role('button',name='Đọc tiếp · Tập 1 · Trang 16')).to_be_visible()
    tap(phone,'Học')
    tap(phone,'Tiếp tục')
    tap(phone,'Tiếp tục')
    phone.locator('#answer').fill('Hola')
    tap(phone,'Kiểm tra')
    expect(phone.get_by_role('heading',name='Chính xác')).to_be_visible()
    synced(phone)
    assert len(files['2']['backup']['state']['attempts']) == 2

    laptop = desktop.context.new_page()
    laptop.on('dialog',lambda d:d.accept('1') if d.type=='prompt' else d.accept())
    laptop.goto(url)
    connect(laptop)
    expect(laptop.locator('.stats strong').nth(1)).to_have_text('2')
    control['error'] = 503
    tap(laptop,'Học')
    tap(laptop,'Tiếp tục')
    tap(laptop,'Tiếp tục')
    expect(laptop.locator('#drive-pill')).to_contain_text('503')
    control['error'] = 0
    tap(phone,'Tiếp tục')
    tap(phone,'Cảm ơn')
    expect(phone.get_by_role('heading',name='Chính xác')).to_be_visible()
    synced(phone)
    laptop.evaluate("window.dispatchEvent(new Event('online'))")
    expect(laptop.locator('#drive-pill')).to_contain_text('khác nhau')
    tap(laptop,'Tiến độ')
    tap(laptop,'Đồng bộ ngay')
    synced(laptop)
    control['error'] = 401
    tap(phone,'Tiến độ')
    tap(phone,'Đồng bộ ngay')
    expect(phone.locator('#drive-pill')).to_contain_text('hết hạn')
    expect(phone.locator('.stats strong').nth(1)).to_have_text('3')
    assert not failures,failures
    desktop.context.close()
    phone.context.close()
    print('PASS mocked private Drive, closed source, return, offline fork, explicit resolution and 401')
