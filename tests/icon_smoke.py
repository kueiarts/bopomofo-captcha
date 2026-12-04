import tempfile
from playwright.sync_api import sync_playwright
from pathlib import Path
capture_dir=Path(tempfile.mkdtemp(prefix="bopo-smoke-"))
p=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH'),args=['--no-sandbox'],timeout=10000)
 page=b.new_page(viewport={'width':1200,'height':900}); page.set_default_timeout(4000)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('https://fonts.googleapis.com/**',lambda route:route.abort())
 page.set_content((p/'index.html').read_text(),wait_until='domcontentloaded',timeout=10000)
 print('loaded',flush=True)
 assert page.locator('svg.ui-arrow').count()==12
 assert page.locator('svg.ui-arrow:not([aria-hidden=true])').count()==0
 assert '↗' not in page.locator('body').text_content()
 for width in [320,375,390,430,800,1200]:
  page.set_viewport_size({'width':width,'height':900})
  for name in ['experience','laboratory','methodology','about']:
   page.locator('[data-page='+name+']').click()
   page.locator('#'+{'experience':'experienceTitle','laboratory':'researchTitle','methodology':'methodTitle','about':'aboutTitle'}[name]).wait_for(state='visible')
   assert page.evaluate('''()=>{const icons=[...document.querySelectorAll('svg.ui-arrow')].filter(e=>e.getClientRects().length>0);return icons.length>0 && icons.every(e=>e.getBoundingClientRect().width>0 && getComputedStyle(e).stroke===getComputedStyle(e).color)}''')
   if width==1200:
    page.screenshot(path=str(capture_dir/({'experience':'original-mode','laboratory':'research-mode','methodology':'methodology','about':'about'}[name]+'.png')),full_page=True,timeout=5000)
   if width==375 and name=='experience':page.screenshot(path=str(capture_dir/'mobile-mode.png'),full_page=True,timeout=5000)
  print('PASS icons at',width,flush=True)
 assert not errors,errors
 b.close()
