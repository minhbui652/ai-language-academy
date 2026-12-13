import os
from playwright.sync_api import sync_playwright
from reader_test import reader_test

with sync_playwright() as p:
    browser = p.chromium.launch()
    reader_test(browser, 'https://minhbui652.github.io/ai-language-academy/',int(os.environ['WIDTH']))
    browser.close()
