from playwright.sync_api import sync_playwright
from transfer_test import transfer_test

with sync_playwright() as p:
    browser = p.chromium.launch()
    transfer_test(browser, 'https://minhbui652.github.io/ai-language-academy/')
    browser.close()
