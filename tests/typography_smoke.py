import tempfile
from pathlib import Path
capture_dir=Path(tempfile.mkdtemp(prefix="bopo-smoke-"))
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1200,'height':900},device_scale_factor=1)
    page.set_default_timeout(5000)
    requests=[]; errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    def offline_font(route):
        requests.append(route.request.url)
        route.abort()
    page.route('https://fonts.googleapis.com/**',offline_font)
    page.set_content((root/'index.html').read_text(),wait_until='domcontentloaded',timeout=10000)
    assert any('IBM+Plex+Mono' in u for u in requests),requests
    assert page.locator('.site-footer').evaluate('(e)=>getComputedStyle(e).fontFamily').startswith('"IBM Plex Mono"')
    assert page.locator('body').evaluate('(e)=>getComputedStyle(e).fontFamily').startswith('Helvetica')
    for width in (320,390,800,1200):
        page.set_viewport_size({'width':width,'height':900})
        for name,title,filename in [('experience','experienceTitle','original-mode'),('laboratory','researchTitle','research-mode'),('methodology','methodTitle','methodology'),('about','aboutTitle','about')]:
            page.locator('[data-page='+name+']').click()
            h=page.locator('#'+title)
            assert h.evaluate('(e)=>getComputedStyle(e).color')=='rgb(23, 23, 23)'
            assert h.locator('span').count()==0
            assert h.text_content().endswith('?' if name=='about' else '.')
            assert page.locator('svg.ui-arrow').count()==12
            assert page.locator('.eyebrow:visible').first.evaluate('(e)=>getComputedStyle(e).fontFamily').startswith('"IBM Plex Mono"')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'),(width,name)
            if width==1200:page.screenshot(path=str(capture_dir/f'{filename}.png'),full_page=True,timeout=10000)
            if width==390 and name=='experience':page.screenshot(path=str(capture_dir/'mobile-mode.png'),full_page=True,timeout=10000)
        print(f'PASS: configured IBM Plex Mono stack, fallback layout, black punctuation and SVG at {width}px',flush=True)
    assert not errors,errors
    browser.close()
