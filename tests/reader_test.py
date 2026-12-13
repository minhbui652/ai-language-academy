from playwright.sync_api import expect

def reader_test(browser,url,width=360):
    ctx=browser.new_context(viewport={'width':width,'height':800},is_mobile=True,has_touch=True)
    page=ctx.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url+'#books')
    def tap(name):
        page.get_by_role('button',name=name,exact=True).tap()
    def check(n):
        expect(page.locator('#reading-status')).to_contain_text(f'Trang {n} · Đã lưu',timeout=30000)
        assert page.locator('canvas').evaluate('''c=>{
          const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
          let ink=0;
          for(let i=0;i<data.length;i+=32) if(data[i]<100) ink++;
          return ink>100;
        }''')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    expect(page.locator('.hero')).to_contain_text('FSI Spanish Basic Course', timeout=15000)
    tap('Bắt đầu bài 1 · Câu nói thông dụng')
    check(16)
    tap('Trang sau')
    check(17)
    tap('Phóng to')
    assert page.locator('#sheet').evaluate('s=>s.scrollWidth>s.clientWidth')
    tap('Trang trước')
    check(16)
    page.locator('#page-number').fill('44')
    tap('Đi')
    check(44)
    page.reload()
    expect(page.locator('.hero')).to_contain_text('FSI Spanish Basic Course', timeout=15000)
    tap('Đọc tiếp · Tập 1 · Trang 44')
    check(44)
    for i,n in enumerate([10,14,12],2):
        tap('‹ Thư viện')
        page.get_by_text(f'Mục lục tập {i}',exact=True).tap()
        page.locator('.volume').nth(i-1).locator('.chapter').first.tap()
        check(n)
    tap('‹ Thư viện')
    page.locator('summary').first.tap()
    page.locator('details.card button').filter(has_text='Tập 1 · Trang 17').tap()
    check(17)
    assert not errors,errors
    ctx.close()
    print('PASS four FSI volumes, rendered ink, zoom, page controls, history and resume')
