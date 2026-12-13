from playwright.sync_api import expect

def transfer_test(browser, url):
    contexts = [browser.new_context(viewport={'width':w,'height':844},has_touch=True)
                for w in (1200,360)]
    desktop, phone = [ctx.new_page() for ctx in contexts]
    for page in (desktop,phone):
        page.set_default_timeout(5000)
    def tap(page,name):
        page.get_by_role('button',name=name,exact=True).tap()
    password = 'synthetic test passphrase'
    def send(page):
        tap(page,'Tiến độ')
        page.locator('#transfer-pass').fill(password)
        tap(page,'Tạo liên kết mã hóa')
        link=page.locator('#out-link').input_value()
        assert link.startswith(url+'#academy-v1=') and password not in link
        return link

    desktop.goto(url)
    tap(desktop,'Bắt đầu học')
    tap(desktop,'Bắt đầu luyện tập')
    tap(desktop,'Xin chào')
    expect(desktop.get_by_role('heading',name='Chính xác')).to_be_visible()
    link=send(desktop)
    phone.goto(link)
    expect(phone.locator('#transfer-pass')).to_be_visible()
    assert phone.url == url
    phone.locator('#transfer-pass').fill('wrong passphrase')
    tap(phone,'Mở tiến độ nhận được')
    expect(phone.locator('#notice')).to_contain_text('Không mở được')
    phone.on('dialog',lambda d:d.accept())
    phone.locator('#transfer-pass').fill(password)
    tap(phone,'Mở tiến độ nhận được')
    expect(phone.locator('#notice')).to_contain_text('Đã nhận')
    phone.reload()
    tap(phone,'Tiếp tục')
    tap(phone,'Tiếp tục')
    phone.locator('#answer').fill('hola')
    tap(phone,'Kiểm tra')
    expect(phone.get_by_role('heading',name='Chính xác')).to_be_visible()
    back=send(phone)
    desktop.on('dialog',lambda d:d.accept())
    desktop.get_by_text('Dán liên kết từ máy khác',exact=True).click()
    desktop.locator('#in-link').fill(back)
    desktop.locator('#transfer-pass').fill(password)
    tap(desktop,'Xem tiến độ trước khi nhận')
    expect(desktop.locator('#notice')).to_contain_text('Đã nhận')
    tap(desktop,'Tiến độ')
    expect(desktop.locator('.stats strong').nth(1)).to_have_text('2')
    desktop.get_by_text('Khôi phục sau khi đổi máy',exact=True).click()
    tap(desktop,'Xem bản trước khi nhận')
    expect(desktop.locator('#notice')).to_contain_text('Đã nhận')
    desktop.reload()
    expect(desktop.locator('.hero')).to_be_visible()
    tap(desktop,'Tiến độ')
    expect(desktop.locator('.stats strong').nth(1)).to_have_text('1')
    for ctx in contexts:
        ctx.close()
    print('PASS encrypted desktop to phone, password rejection, reload, return and undo')
