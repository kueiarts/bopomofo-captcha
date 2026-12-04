import tempfile
from playwright.sync_api import sync_playwright
from pathlib import Path
capture_dir=Path(tempfile.mkdtemp(prefix="bopo-smoke-"))
import zipfile,csv,io
p=Path(__file__).resolve().parents[1]; errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH'),args=['--no-sandbox']); page=b.new_page(viewport={'width':1200,'height':900},accept_downloads=True)
 page.route('https://fonts.googleapis.com/**',lambda route:route.abort())
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script('Crypto.prototype.getRandomValues=function(a){a.fill(12345);return a;}')
 page.set_content((p/'index.html').read_text().replace('<head>','<head><script>Crypto.prototype.getRandomValues=function(a){a.fill(12345);return a;}</script>',1));page.wait_for_selector('#captchaCanvas');assert page.locator('.wordmark').inner_text()=='KUEIARTS';assert page.locator('.wordmark').get_attribute('href')=='https://www.kueiarts.com/';assert '© 2026 Yu-Chien Kuei / KUEIARTS / Xenoesis Lab' in page.locator('.site-footer').inner_text();page.screenshot(path=str(capture_dir/'original-mode.png'),full_page=True); ans=page.evaluate("BopoEngine.createChallenge({seed:'KUEI-0000303900003039'}).answer")
 page.fill('#captchaInput','XXXX');page.click('#verifyButton');assert 'failed' in page.locator('#messageBox').inner_text();page.fill('#captchaInput',ans);page.click('#verifyButton');assert page.locator('#nextScreen').is_visible();page.click('#backButton');assert page.locator('#captchaScreen').is_visible();page.locator('[data-research]').click();page.wait_for_selector('#researchScreen');page.screenshot(path=str(capture_dir/'research-mode.png'),full_page=True)
 # Shared controls and single-line title, across mobile and desktop sizes.
 for width in (320,390,520,768,800,801,1024,1200,1440,1600):
  page.set_viewport_size({'width':width,'height':900})
  assert page.locator('#researchTitle').evaluate("""e=>{const r=document.createRange();r.selectNodeContents(e);return r.getClientRects().length===1&&r.getBoundingClientRect().width<=e.clientWidth+1}"""), width
  assert page.locator('#scriptSelect').evaluate("""e=>{const i=document.getElementById('seedInput'),a=getComputedStyle(e),b=getComputedStyle(i);return e.offsetHeight===44&&i.offsetHeight===44&&a.paddingLeft===b.paddingLeft&&a.fontSize===b.fontSize&&a.appearance==='none'&&a.backgroundImage.includes('svg')&&a.backgroundPosition.includes('13px')}"""), width
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), width
 page.set_viewport_size({'width':1200,'height':900})
 page.locator('#intensity').fill('0');page.click('#applyResearch');a=page.locator('#researchCanvas').evaluate('(c)=>c.toDataURL()');page.click('#applyResearch');assert a==page.locator('#researchCanvas').evaluate('(c)=>c.toDataURL()');page.locator('#intensity').fill('100');page.click('#applyResearch');assert a!=page.locator('#researchCanvas').evaluate('(c)=>c.toDataURL()')
 page.select_option('#scriptSelect','latin');ans=page.evaluate("BopoEngine.createChallenge({seed:'KUEI-001',script:'latin',intensity:100,length:4}).answer");page.fill('#researchGuess',ans);page.fill('#modelName','Synthetic test model');page.fill('#modelGuess','ZZZZ');page.click('#recordTrial');assert page.locator('#humanRate').inner_text()=='100%';assert page.locator('#machineRate').inner_text()=='0%';assert page.locator('#gapRate').inner_text()=='+100 pp'
 with page.expect_download() as d:page.click('#downloadPNG')
 assert Path(d.value.path()).read_bytes().startswith(b'\x89PNG')
 with page.expect_download() as d:page.click('#exportCSV')
 rr=list(csv.DictReader(io.StringIO(Path(d.value.path()).read_text(encoding='utf-8-sig'))));assert len(rr)==1 and rr[0]['humanExact']=='true'
 with page.expect_download(timeout=30000) as d:page.click('#dataset')
 with zipfile.ZipFile(d.value.path()) as z:
  assert z.testzip() is None;assert len([n for n in z.namelist() if n.endswith('.png')])==24;assert len(list(csv.DictReader(io.StringIO(z.read('manifest.csv').decode()))))==24
 page.locator('[data-page=methodology]').click();page.wait_for_selector('#anatomyStage5');assert page.locator('#anatomyStages canvas').count()==6
 before=page.locator('#anatomyStage5').evaluate('(c)=>c.toDataURL()');clean=page.locator('#anatomyStage0').evaluate('(c)=>c.toDataURL()');page.locator('#anatomy-wave').fill('0');assert before!=page.locator('#anatomyStage5').evaluate('(c)=>c.toDataURL()');assert clean==page.locator('#anatomyStage0').evaluate('(c)=>c.toDataURL()');page.click('#anatomyReset');assert before==page.locator('#anatomyStage5').evaluate('(c)=>c.toDataURL()');page.screenshot(path=str(capture_dir/'methodology.png'),full_page=True)
 # Glyph blur must change actual pixels from stage 3 onward, not just the percentage label.
 def anatomy_pixels():return [page.locator('#anatomyStage'+str(i)).evaluate('(c)=>c.toDataURL()') for i in range(6)]
 page.fill('#anatomy-blur','0');sharp=anatomy_pixels()
 page.fill('#anatomy-blur','50');medium=anatomy_pixels()
 page.fill('#anatomy-blur','100');soft=anatomy_pixels()
 assert sharp[:2]==medium[:2]==soft[:2], 'Blur must not affect original glyphs or background-only stage'
 assert all(sharp[i]!=medium[i] and medium[i]!=soft[i] for i in range(2,6)), 'Blur must affect glyph stage and all subsequent stages'
 page.fill('#anatomy-blur','0');assert anatomy_pixels()==sharp
 # Simulate an unavailable/ineffective native Canvas filter; the anatomy glyph blur is independent of it.
 page.evaluate("window.__originalCanvasFilter=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'filter');Object.defineProperty(CanvasRenderingContext2D.prototype,'filter',{configurable:true,get(){return 'none'},set(v){}})")
 page.fill('#anatomy-blur','100');assert anatomy_pixels()[2]==soft[2]
 page.fill('#anatomy-blur','0');assert anatomy_pixels()[2]==sharp[2]
 page.evaluate("if(window.__originalCanvasFilter)Object.defineProperty(CanvasRenderingContext2D.prototype,'filter',window.__originalCanvasFilter);else delete CanvasRenderingContext2D.prototype.filter;delete window.__originalCanvasFilter")
 page.click('#anatomyReset')
 page.locator('[data-page=about]').click();page.wait_for_selector('#aboutTitle');assert page.locator('#peoplePracticeTitle').is_visible();assert page.locator('.people-practice article').count()==2;assert page.locator('.people-practice a').last.get_attribute('href')=='https://kueiarts.github.io/nipple-color-system/';page.screenshot(path=str(capture_dir/'about.png'),full_page=True)
 page.locator('[data-page=laboratory]').click();page.wait_for_selector('#researchScreen');assert page.locator('#humanRate').inner_text()=='100%'
 page.locator('[data-page=experience]').click();page.wait_for_selector('#captchaScreen');page.set_viewport_size({'width':375,'height':667});page.mouse.move(0,0);page.screenshot(path=str(capture_dir/'mobile-mode.png'),full_page=True);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 for name in ['laboratory','methodology','about']:
  page.locator('[data-page='+name+']').click();assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 assert not errors,errors
 print('PASS: original wrong/correct/back, research entry/exit, deterministic rendering, distortion change, script switch, scoring, PNG/CSV/24-image ZIP, four-page navigation, anatomy layer isolation and reset, mobile width, no page errors')
 b.close()
