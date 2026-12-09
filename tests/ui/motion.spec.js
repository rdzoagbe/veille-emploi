import {test, expect} from '@playwright/test';

for (const reducedMotion of ['no-preference','reduce']) {
 test(`dashboard motion respects ${reducedMotion} and leaves controls usable`, async({page}) => {
  await page.emulateMedia({reducedMotion});
  await page.addInitScript(()=>{
   localStorage.setItem('ve:data',JSON.stringify({session:'a'.repeat(64),email:'test@example.org',prenom:'Alex',roles:['Engineer'],locations:['FRANCE']}));
   localStorage.setItem('ve:settings',JSON.stringify({lang:'en',theme:'light'}));
  });
  await page.route('**/functions/v1/veille',route=>route.fulfill({json:route.request().postDataJSON().action==='offers'?{ok:true,offers:[]}:{ok:true,account:{status:'active',email:'test@example.org',prefs:{name:'Alex',roles:['Engineer'],locations:['FRANCE']}}}}));
  await page.goto('/');
  await expect(page.locator('#dashboardView')).toBeVisible();
  if(reducedMotion==='reduce') {
   await expect(page.locator('.workspace-intro')).toHaveCount(0);
   expect(await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length)).toBe(0);
  } else {
   await expect(page.locator('.workspace-intro')).toBeAttached();
   await expect.poll(()=>page.evaluate(()=>document.getAnimations().some(a=>a.effect?.target?.matches('.welcome-hero')))).toBe(true);
   await page.screenshot({path:'ui-previews/motion-opening.png'});
   await expect(page.locator('.workspace-intro')).toHaveCount(0,{timeout:4000});
   await expect.poll(()=>page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length)).toBe(0);
   await page.screenshot({path:'ui-previews/motion-settled.png'});
  }
  await page.locator('#heroApplications').click();
  await expect(page.locator('#historyTitle')).toHaveText('Applications');
  await page.locator('#navHome').click();
  await expect(page.locator('.workspace-intro')).toHaveCount(0);
  await page.locator('#heroAlerts').click();
  await page.locator('#locTrigger').click();
  await expect(page.locator('#locDone')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 });
}
