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
      const viewer = page.locator('[data-review-walkthrough]');
      const hero = page.locator('.pa-hero');
      await expect(hero.locator('.wf-draft img')).toHaveAttribute('src',/draft-review-workspace\.png\?sha256=69dfd46b/);
      await expect(hero.locator('.pa-actions a').nth(0)).toHaveAttribute('href',/^mailto:hello@auxtho\.com/);
      await expect(hero.locator('.pa-actions a').nth(1)).toHaveAttribute('href','#usage-film');
      await hero.locator('.pa-film-link').click();
      await expect(page.locator('#usage-film video')).toBeInViewport();
      await expect(hero.locator('.pa-actions a').nth(2)).toHaveAttribute('href','https://app.auxtho.com/');
      await hero.locator('[href="#august-review"]').click();
      const first = viewer.locator('[data-review-frame="0"]');
      await expect(first.locator('.wf-recorded-status')).toContainText(lang==='ko'?'담당자 검토 승인':'Reviewer approval recorded');
      await expect(first.locator('.wf-zoom')).toHaveAttribute('href',/app-original-review-chat\.jpg/);
      await viewer.locator('[data-review-action="0"]').click();
      await expect(viewer.locator('[data-review-frame="1"]')).toContainText('£120,000');
      await viewer.locator('.wf-s1').click();
      await expect(viewer.locator('[data-review-step="2"]')).toHaveAttribute('aria-current','step');
      await viewer.locator('[data-review-action="2"]').click();
      await expect(viewer.locator('[data-review-frame="3"]')).toContainText(lang==='ko'?'차단':'blocked');
      const snapshot = page.locator('.wf-results');
      await expect(snapshot.locator('summary')).toBeVisible();
      await snapshot.locator('summary').click();
      await expect(snapshot.locator('time')).toHaveAttribute('datetime','2026-12-11');
      await expect(snapshot.locator('a')).toHaveCount(2);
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

test('the previous homepage never renders while the new homepage script is loading', async ({ page }) => {
  let releaseScript;
  const scriptReady = new Promise(resolve => { releaseScript = resolve; });
  await page.route(/\/assets\/auxtho-overview-20261026\/home\.[a-f0-9]+\.js$/, async route => {
    await scriptReady;
    await route.continue();
  });
  await page.goto(base + '/?lang=ko', { waitUntil: 'commit' });
  try {
    // The shared portfolio script sets the locale before the product homepage loads.
    await expect(page.locator('html')).toHaveAttribute('lang', 'ko');
    await expect(page.locator('main .hero')).toHaveCount(0);
    await expect(page.locator('#auxtho #pa-headline')).toBeVisible();
  } finally {
    releaseScript();
  }
  await expect(page.locator('#auxtho #pa-headline')).toContainText('금융 문서에');
  await expect(page.locator('[data-research-record] a')).toHaveAttribute('href', /lang=ko/);
});

test('desktop disclosures can be closed by click, keyboard and Escape', async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 900 });
  await page.goto(base + '/?lang=en');
  for (const id of ['as-defense-panel','as-whitecell-panel','as-metdol-panel','as-agentrunner-panel']) {
    const button = page.locator('button[aria-controls="' + id + '"]');
    await page.mouse.move(1, 1);
    await button.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const box = await button.boundingBox();
    const actionPoint = { position: { x: Math.floor(box.width * 0.9), y: Math.floor(box.height / 2) } };
    await button.hover(actionPoint);
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await button.click(actionPoint);
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#' + id)).toHaveAttribute('aria-hidden', 'true');
    await button.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await button.press('Space');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await button.press('Enter');
    await button.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  }
});
