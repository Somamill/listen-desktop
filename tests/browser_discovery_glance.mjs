/** Optional browser regression; requires a caller-supplied Playwright Core installation and Chromium. */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createInterface } from 'node:readline';
import { pathToFileURL } from 'node:url';
import { resolve,join } from 'node:path';

const modulePath=process.env.PLAYWRIGHT_MODULE;
const executablePath=process.env.CHROMIUM_EXECUTABLE;
assert.ok(modulePath&&executablePath,'Set PLAYWRIGHT_MODULE (Playwright Core index.mjs) and CHROMIUM_EXECUTABLE');
const { chromium }=await import(pathToFileURL(resolve(modulePath)));
const child=spawn(process.env.PYTHON||'.venv/bin/python',['tests/fixtures/serve_discovery_glance.py'],{stdio:['ignore','pipe','pipe']});
child.stderr.resume();
let browser;
try {
  const lines=createInterface({input:child.stdout});
  const [line]=await Promise.race([once(lines,'line'),once(child,'exit').then(()=>{throw Error('Flask fixture exited')})]);
  const {base,token}=JSON.parse(line);
  browser=await chromium.launch({executablePath,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  const page=await browser.newPage({viewport:{width:1280,height:900},extraHTTPHeaders:{'X-Listen-Token':token}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const disallowed=[];let rejectNext=false;
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.origin!==base||url.pathname==='/cover')return route.abort();
    if(['/send','/api/client/ready','/library/transfer'].includes(url.pathname)){disallowed.push(url.pathname);return route.abort()}
    if(url.pathname==='/reading/track'&&rejectNext){rejectNext=false;return route.fulfill({status:500,body:'{}',contentType:'application/json'})}
    return route.continue();
  });
  await page.goto(base+'/discover');
  // Dismiss first-run dialog if the fixture settings shape doesn't suppress it.
  if(await page.locator('#connection-dialog').isVisible())await page.getByText('Continue to discovery',{exact:true}).click();
  const count=page.locator('#glance-count');
  const visibleCards=()=>page.locator('[data-listening-state]:visible');
  assert.equal(await count.textContent(),'2');
  if(process.env.GLANCE_CAPTURE_DIR)await page.locator('.discovery-glance').screenshot({path:join(process.env.GLANCE_CAPTURE_DIR,'glance-light.png')});
  await page.locator('#glance-listening').focus();
  await page.locator('#glance-listening').press('Enter');
  assert.equal(await visibleCards().count(),2);
  assert.equal(await page.locator('[data-reading-shelf]:visible').count(),2);
  assert.equal(await page.locator('[data-shelf-tab="listening"]').getAttribute('aria-pressed'),'true');
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.shelfTab),'listening');
  await visibleCards().first().locator('select').selectOption('finished');
  await page.waitForFunction(()=>document.querySelector('#glance-count').textContent==='1');
  assert.equal(await visibleCards().count(),1);
  await page.reload();
  assert.equal(await count.textContent(),'1');
  assert.equal(await visibleCards().count(),1);
  rejectNext=true;
  await visibleCards().first().locator('select').selectOption('finished');
  await page.waitForFunction(()=>!document.querySelector('[data-listening-state="listening"]:not([hidden]) select').disabled);
  assert.equal(await visibleCards().first().locator('select').inputValue(),'listening');
  assert.equal(await count.textContent(),'1');
  await visibleCards().first().locator('select').selectOption('finished');
  await page.waitForFunction(()=>document.querySelector('#glance-count').textContent==='0');
  assert.ok(await page.locator('#glance-listening').isDisabled());
  assert.equal(await visibleCards().count(),3);
  assert.equal(await page.locator('[data-shelf-tab="all"]').getAttribute('aria-pressed'),'true');
  const geometry=await page.locator('.discovery-glance').evaluate(el=>({w:el.clientWidth,scroll:el.scrollWidth,h:[...el.querySelectorAll('a,button')].map(x=>x.getBoundingClientRect().height)}));
  assert.ok(geometry.scroll<=geometry.w+1);
  assert.ok(geometry.h.every(h=>h>=44));
  await page.evaluate(()=>fetch('/api/settings',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ui_language:'ar',theme:'dark'})}));
  await page.setViewportSize({width:390,height:844});
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('dir'),'rtl');
  assert.equal(await page.locator('html').getAttribute('data-mode'),'dark');
  const narrow=await page.locator('.discovery-glance').evaluate(el=>({w:el.clientWidth,scroll:el.scrollWidth,h:[...el.querySelectorAll('a,button')].map(x=>x.getBoundingClientRect().height)}));
  assert.ok(narrow.scroll<=narrow.w+1);
  assert.ok(narrow.h.every(h=>h>=44));
  if(process.env.GLANCE_CAPTURE_DIR)await page.locator('.discovery-glance').screenshot({path:join(process.env.GLANCE_CAPTURE_DIR,'glance-rtl-dark.png')});
  assert.deepEqual(disallowed,[]);
  assert.deepEqual(errors,[]);
  console.log('Discovery glance: actual Flask + Chromium, filter, persisted changes, failed-save rollback, zero-state, Arabic RTL/dark narrow layout and no download actions passed.');
}finally{
  if(browser)await browser.close();
  child.kill();
}
