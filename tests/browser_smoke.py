from playwright.sync_api import sync_playwright
from pathlib import Path
import zipfile,csv,io
p=Path(__file__).resolve().parents[1]; errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox']); page=b.new_page(viewport={'width':1200,'height':900},accept_downloads=True)
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script('Crypto.prototype.getRandomValues=function(a){a.fill(12345);return a;}')
 page.set_content((p/'index.html').read_text().replace('<head>','<head><script>Crypto.prototype.getRandomValues=function(a){a.fill(12345);return a;}</script>',1));page.wait_for_selector('#captchaCanvas');assert page.locator('.wordmark').inner_text()=='KUEIARTS';assert page.locator('.wordmark').get_attribute('href')=='https://www.kueiarts.com/';assert '© 2026 Yu-Chien Kuei / KUEIARTS / Xenoesis Lab' in page.locator('.site-footer').inner_text();page.screenshot(path=str(p/'docs/original-mode.png'),full_page=True); ans=page.evaluate("BopoEngine.createChallenge({seed:'KUEI-0000303900003039'}).answer")
 page.fill('#captchaInput','XXXX');page.click('#verifyButton');assert 'failed' in page.locator('#messageBox').inner_text();page.fill('#captchaInput',ans);page.click('#verifyButton');assert page.locator('#nextScreen').is_visible();page.click('#backButton');assert page.locator('#captchaScreen').is_visible();page.locator('[data-research]').click();page.wait_for_selector('#researchScreen');page.screenshot(path=str(p/'docs/research-mode.png'),full_page=True)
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
 before=page.locator('#anatomyStage5').evaluate('(c)=>c.toDataURL()');clean=page.locator('#anatomyStage0').evaluate('(c)=>c.toDataURL()');page.locator('#anatomy-wave').fill('0');assert before!=page.locator('#anatomyStage5').evaluate('(c)=>c.toDataURL()');assert clean==page.locator('#anatomyStage0').evaluate('(c)=>c.toDataURL()');page.click('#anatomyReset');assert before==page.locator('#anatomyStage5').evaluate('(c)=>c.toDataURL()');page.screenshot(path=str(p/'docs/methodology.png'),full_page=True)
 page.locator('[data-page=about]').click();page.wait_for_selector('#aboutTitle');page.screenshot(path=str(p/'docs/about.png'),full_page=True)
 page.locator('[data-page=laboratory]').click();page.wait_for_selector('#researchScreen');assert page.locator('#humanRate').inner_text()=='100%'
 page.locator('[data-page=experience]').click();page.wait_for_selector('#captchaScreen');page.set_viewport_size({'width':375,'height':667});page.mouse.move(0,0);page.screenshot(path=str(p/'docs/mobile-mode.png'),full_page=True);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 for name in ['laboratory','methodology','about']:
  page.locator('[data-page='+name+']').click();assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 assert not errors,errors
 print('PASS: original wrong/correct/back, research entry/exit, deterministic rendering, distortion change, script switch, scoring, PNG/CSV/24-image ZIP, four-page navigation, anatomy layer isolation and reset, mobile width, no page errors')
 b.close()
