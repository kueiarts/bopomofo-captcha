import tempfile
from pathlib import Path
capture_dir=Path(tempfile.mkdtemp(prefix="bopo-smoke-"))
from playwright.sync_api import sync_playwright
import os
root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':1200,'height':900},device_scale_factor=1)
    page.set_default_timeout(5000)
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.route('https://fonts.googleapis.com/**',lambda route:route.abort())
    page.set_content((root/'index.html').read_text(),wait_until='domcontentloaded')
    sections={'experience':('experienceTitle','original-mode'),'laboratory':('researchTitle','research-mode'),'methodology':('methodTitle','methodology'),'about':('aboutTitle','about')}
    for width in (1200,390,320):
        page.set_viewport_size({'width':width,'height':900})
        for section,(title,filename) in sections.items():
            page.locator('[data-page='+section+']').click()
            h=page.locator('#'+title)
            h.wait_for(state="visible")
            assert h.evaluate('(el)=>getComputedStyle(el).color')=='rgb(23, 23, 23)'
            assert h.locator('span').count()==0
            assert h.text_content().endswith('?' if section=='about' else '.')
            assert page.locator('svg.ui-arrow').count()==12
            if width==1200:
                page.screenshot(path=str(capture_dir/f'{filename}.png'),full_page=True,timeout=10000)
            if width==390 and section=='experience':
                page.screenshot(path=str(capture_dir/'mobile-mode.png'),full_page=True,timeout=10000)
        print(f'PASS: four black headings, SVG preserved, width {width}',flush=True)
    assert not errors,errors
    browser.close()
