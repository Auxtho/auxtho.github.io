const { expect, test } = require('@playwright/test');
const { createServer } = require('../scripts/qa/serve-demo.cjs');

let server;
let base;

test.beforeAll(async () => {
  server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
});

test.afterAll(async () => {
  if (server) await new Promise(resolve => server.close(resolve));
});

for (const suffix of ['', 'index.html']) {
  for (const lang of ['en', 'ko']) {
    test('homepage actions, film and date on /' + suffix + ' in ' + lang, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(base + '/' + suffix + '?lang=' + lang);
      const hero = page.locator('#auxtho');
      await expect(hero.locator('.homepage-example input')).toBeVisible();
      await expect(hero.locator('.actions .cta')).toHaveAttribute('href','#trial');
      await hero.locator('.actions .cta').click();
      await expect(page.locator('#mail')).toBeInViewport();
      await expect(page.locator('#mail')).toHaveAttribute('href',/^mailto:hello@auxtho\.com/);
      await hero.locator('.actions [href="#usage-film"]').click();
      await expect(page.locator('#usage-film video')).toBeInViewport();
      await expect(page.locator('footer [href="https://app.auxtho.com/"]')).toBeVisible();
      await hero.locator('[href="#case"]').click();
      const viewer = page.locator('#financialRecord');
      await expect(viewer).toContainText(lang==='ko'?'버전 2를 승인':'approved version 2');
      await expect(viewer).toContainText('£120,000');
      await expect(viewer).toContainText(lang==='ko'?'차단':'blocked');
      for (const [id,image] of [['showChat','app-original-review-chat.jpg'],['showReport','review-editor-v2.png'],['showRows','ledger-s1-v2-hosted-en.jpg'],['showHandoff','console-handoff-workspace.jpg']]) {
        await viewer.locator('#'+id).click();
        await expect(page.locator('#capture[open] img')).toHaveAttribute('src',new RegExp(image));
        await page.keyboard.press('Escape');
      }
      const snapshot = page.locator('details').filter({has:page.locator('#board')});
      await snapshot.locator('summary').click();
      await expect(snapshot).toContainText(lang==='ko'?'2026년 12월 11일':'11 December 2026');
      await expect(snapshot.locator('#overview,#board')).toHaveCount(2);
      await page.locator('#regulatory').click();
      await expect(page.locator('#regulatoryRecord')).toBeVisible();
      await expect(viewer).toBeHidden();
      await page.locator('#showReg').click();
      await expect(page.locator('#capture[open] img')).toHaveAttribute('src',/frozen-demo/);
      await page.keyboard.press('Escape');
      await page.locator('#financial').click();
      await expect(viewer).toBeVisible();
      const product = '/products/auxtho/' + suffix + '?lang=' + lang + '#usage-film';
      await page.goto(base + product);
      await expect(page.locator('#usage-film video')).toBeVisible();
      await expect(page.locator('#operator-demo')).toHaveCount(1);
      await expect(page.locator('#app-today dt')).toHaveText('Today · 9');
      await page.locator('.gr-links a[href="#gr-handoff-title"]').click();
      await expect(page).toHaveURL(base + product.replace('#usage-film', '#gr-handoff-title'));
      await expect(page.locator('#gr-handoff-title')).toBeInViewport();
    });
  }
}

for (const [lang, width, question] of [
  ['en', 1440, 'Does the August ledger total match the summary total?'],
  ['ko', 390, '8월 원장 합계와 요약표 합계가 일치하나요?'],
]) {
  test('homepage example opens all twelve cited rows under public CSP in ' + lang, async ({ page }) => {
    await page.setViewportSize({width, height: 900});
    await page.route(url => url.origin === base && url.pathname === '/', async route => {
      const response = await route.fetch();
      await route.fulfill({response, headers: {
        ...response.headers(),
        'content-security-policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https:; font-src 'self'; connect-src 'self' https://api.auxtho.com; frame-src https://www.youtube-nocookie.com https://www.youtube.com; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'",
      }});
    });
    await page.goto(base + '/?lang=' + lang);
    const demo = page.locator('.homepage-example');
    const input = demo.locator('input');
    const reset = demo.getByRole('button', {name: lang === 'ko' ? '다시 시작' : 'Start again'});
    await expect(demo.locator('.draft-status')).toContainText(lang === 'ko' ? '업무 영역' : 'Work area');
    await expect(demo.locator('.draft-status')).toContainText(lang === 'ko' ? '8월 원장' : 'August ledger');
    await expect(input).toBeVisible();
    await expect(page.locator('#auxtho .wf-draft-image')).toHaveCount(0);
    const requests = [];
    page.on('request', request => {
      if (['fetch', 'xhr', 'websocket'].includes(request.resourceType()) || request.method() !== 'GET') {
        requests.push(request.url());
      }
    });
    await input.fill('This is outside the ledger example.');
    await input.press('Enter');
    await expect(demo.locator('.draft-result')).toContainText(lang === 'ko' ? '이 예제에서는' : 'This example only');
    await expect(demo.locator('.draft-source-token')).toHaveCount(0);
    await demo.getByRole('button', {name: question, exact: true}).click();
    await expect(input).toHaveValue(question);
    if (lang === 'en') await input.press('Enter');
    else await demo.locator('button[type="submit"]').click();
    await expect(demo.locator('.draft-totals')).toContainText('£120,000.00');
    await expect(demo.locator('.draft-totals')).toContainText('£0.00');
    await demo.locator('.draft-source-token').click();
    const evidence = demo.locator('dialog[open]');
    await expect(evidence.locator('[data-testid="csv-calculation-total"]')).toContainText('£120,000.00');
    const rows = evidence.locator('mark[data-row-id]');
    await expect(rows).toHaveCount(12);
    await expect(rows.last()).toHaveAttribute('data-row-id', 'ROW-12');
    await expect(evidence.locator('a.draft-recording')).toHaveAttribute('href','/products/auxtho/?lang='+lang+'#review-example');
    await expect(evidence.locator('a.draft-recording')).toHaveAttribute('rel','noopener');
    await page.keyboard.press('Escape');
    await reset.click();
    await expect(input).toHaveValue('');
    await expect(demo.locator('.draft-result')).toHaveCount(0);
    expect(requests).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.reload();
    await expect(page.locator('.homepage-example input')).toBeVisible();
    await expect(page.locator('.homepage-example .draft-result')).toHaveCount(0);
  });
}

for (const [suffix, family, lang, other] of [
  ['', 'insurance', 'en', 'ko'],
  ['', 'other', 'ko', 'en'],
  ['index.html', 'insurance', 'ko', 'en'],
  ['index.html', 'other', 'en', 'ko']
]) {
  test('full menu keeps ' + family + ' when switching ' + lang + ' on /products/auxtho/' + suffix, async ({ page }) => {
    await page.goto(base + '/products/auxtho/' + suffix + '?lang=' + lang + '&ref=review#auxtho-workflow');
    const tab = page.locator('[data-av-family="' + family + '"]');
    await tab.click();
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    const translated = new URL(page.url());
    translated.searchParams.set('lang', other);
    await page.locator('.am-menu-trigger').click();
    const link = page.locator('#am-full-menu [data-am-language]');
    await expect(link).toHaveAttribute('href', translated.pathname + translated.search + translated.hash);
    await link.click();
    await expect(page).toHaveURL(translated.href);
    await expect(page.locator('html')).toHaveAttribute('lang', other);
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#av-view-' + family)).toBeVisible();
  });
}

test('only the reviewed V4 landing page is present before its script loads', async ({ page }) => {
  let releaseScript;
  const ready = new Promise(resolve=>{ releaseScript=resolve; });
  await page.route(/\/assets\/auxtho-overview-20261026\/review\.[a-f0-9]+\.js$/, async route=>{
    await ready;
    await route.continue();
  });
  await page.goto(base+'/?lang=ko',{waitUntil:'commit'});
  try {
    await expect(page.locator('#auxtho #pa-headline')).toBeVisible();
    await expect(page.locator('#auxtho [data-example-mount]')).toBeVisible();
    await expect(page.locator('.wf-draft img,.wf-hero,.pa-hero,iframe')).toHaveCount(0);
    await expect(page.locator('main h1')).toHaveCount(1);
  } finally { releaseScript(); }
  await expect(page.locator('#pa-headline')).toContainText('AI와 함께하는 금융 업무');
  await expect(page.locator('[data-research-record] a')).toHaveAttribute('href',/lang=ko/);
});

test('review, security and history disclosures close by click, keyboard and Escape', async ({ page }) => {
  await page.setViewportSize({width:1360,height:900});
  await page.goto(base+'/?lang=en');
  const folds=page.locator('#security details,#console-replay,#auxtho-network details,#budget');
  await expect(folds).toHaveCount(5);
  for(const fold of await folds.all()){
    const toggle=fold.locator('summary');
    await toggle.click();
    await expect(fold).toHaveAttribute('open','');
    await toggle.click();
    await expect(fold).not.toHaveAttribute('open','');
    await toggle.press('Enter');
    await expect(fold).toHaveAttribute('open','');
    await toggle.press('Space');
    await expect(fold).not.toHaveAttribute('open','');
    await toggle.press('Enter');
    await toggle.press('Escape');
    await expect(fold).not.toHaveAttribute('open','');
    await expect(toggle).toBeFocused();
  }
});
