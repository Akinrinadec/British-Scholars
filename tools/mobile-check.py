from playwright.sync_api import sync_playwright
from pathlib import Path
import shutil
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('google-chrome'))
 errors=[]
 for w in (360,390,1366):
  t=b.new_page(viewport={'width':w,'height':840})
  t.route('https://**/*',lambda r:r.abort())
  t.on('pageerror',lambda e:errors.append(str(e)))
  for f in Path('.').glob('*.html'):
   t.goto(f.absolute().as_uri())
   width=t.evaluate('document.documentElement.scrollWidth')
   if width>w+1:errors.append((f.name,w,width))
   if t.locator('#worked-example').count():
    t.locator('#worked-example summary').click(timeout=4000)
    assert t.locator('#worked-example details p').first.is_visible()
    assert t.evaluate('document.documentElement.scrollWidth')<=w+1, f.name
   if t.locator('#estimate').count():
    assert '1,600' in t.locator('#estimate output').inner_text()
   if t.locator('#practice').count():
    for a in t.locator('input[value=yes]').all():a.check()
    t.locator('#practice button').click()
    assert '6 out of 6' in t.locator('#feedback').inner_text()
   if f.name=='index.html':
    for sel,val in zip(t.locator('#finder select').all(),['10','GCSE','English','Dubai Hills','Online']):sel.select_option(val)
    t.locator('#tutor-finder button').click()
    assert 'gcse-english' in t.locator('#suggestion a').first.get_attribute('href')
  print(w,errors,flush=True)
  t.close()
 assert not errors,errors
