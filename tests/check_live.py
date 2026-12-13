from playwright.sync_api import sync_playwright, expect
from drive_test import drive_test

url = 'https://minhbui652.github.io/ai-language-academy/'
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width':360,'height':844})
    page.goto(url+'drive-setup.html')
    expect(page.get_by_role('heading', name='Học tiếp trên máy khác')).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.goto(url)
    expect(page.locator('.hero')).to_be_visible()
    page.get_by_role('button',name='Tiến độ').click()
    expect(page.get_by_role('heading',name='Đồng bộ Google Drive')).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.close()
    drive_test(browser,url)
    browser.close()
