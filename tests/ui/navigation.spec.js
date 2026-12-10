import {test,expect} from '@playwright/test';
test('five mobile destinations put CV left, Home centre and Settings right',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{localStorage.setItem('ve:data',JSON.stringify({session:'a'.repeat(64),email:'test@example.org'}));localStorage.setItem('ve:settings',JSON.stringify({lang:'en'}));});
 await page.route('**/functions/v1/veille',r=>r.fulfill({json:r.request().postDataJSON().action==='offers'?{ok:true,offers:[]}:{ok:true,account:{status:'inactive',email:'test@example.org',prefs:{}}}}));
 await page.goto('/');
 for(const width of [360,412]){
  await page.setViewportSize({width,height:850});
  const buttons=page.locator('#bottomNav > button:visible');
  await expect(buttons).toHaveCount(5);
  expect(await buttons.evaluateAll(nodes=>nodes.map(n=>n.id))).toEqual(['navAlerts','navOffers','navHome','navApplications','navSettings']);
  const centres=await buttons.evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return r.x+r.width/2;}));
  expect(centres[2]).toBeCloseTo(width/2,0);
  expect(centres).toEqual([...centres].sort((a,b)=>a-b));
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.locator('#navAlerts').click();await expect(page.locator('label[for=cv]')).toBeVisible();
 await page.locator('#navHome').click();await expect(page.locator('#dashboardView')).toBeVisible();
 await page.locator('#navSettings').click();await expect(page.locator('#settings')).toBeVisible();
 await page.keyboard.press('Escape');
 await page.screenshot({path:'ui-previews/five-item-navigation.png'});
 await page.locator('#mobileMenu').click();await expect(page.locator('#navMail')).toBeVisible();await page.locator('#navMail').click();await expect(page.locator('#mailImportCard')).toBeVisible();
 await page.setViewportSize({width:1440,height:900});await expect(page.locator('#navSettings')).toBeVisible();
});
