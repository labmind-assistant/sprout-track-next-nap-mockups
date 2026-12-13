const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

async function check() {
  const browser = await chromium.launch();
  try {
    for (const width of [320, 390, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 844 } });
      await page.goto(process.argv[2] || 'http://127.0.0.1:18754');
      const target = page.getByText('asleep by 10:30 AM', { exact: true });
      const summary = page.getByRole('heading', { name: 'Daily Summary' });
      const row = page.locator('.sleep-row');
      assert.ok(await target.isVisible());
      assert.ok(await page.getByText('Today, December 13').isVisible());
      for (const action of ['End Sleep', 'Feed', 'Diaper', 'Bath', 'Notes']) {
        assert.ok(await page.getByRole('list', { name: 'Quick log' })
          .getByText(action, { exact: true }).isVisible());
      }
      assert.equal(await page.getByText('Awake', { exact: true }).count(), 1);
      const activity = page.getByRole('list', { name: 'Activity timeline' });
      assert.ok(await activity.getByText('Overnight sleep').isVisible());
      assert.ok(await activity.getByText('Bottle feed').first().isVisible());
      assert.ok((await summary.boundingBox()).y > (await row.boundingBox()).y);
      assert.ok((await row.boundingBox()).height <= 52);
      assert.ok((await activity.boundingBox()).y < 844);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

      const screenshotDir = process.env.SPROUT_SCREENSHOTS;
      if (screenshotDir && width !== 320) {
        await page.screenshot({ path: path.join(screenshotDir, width === 390 ? 'phone.png' : 'desktop.png') });
      }
      const why = page.getByText('Why?', { exact: true });
      const rationale = page.locator('#sleep-rationale');
      assert.ok(!(await rationale.isVisible()));
      await why.click();
      assert.match(await rationale.innerText(), /wake-up.*recent sleep/i);
      assert.ok(await rationale.isVisible());
      if (screenshotDir && width === 390) {
        await page.screenshot({ path: path.join(screenshotDir, 'phone-why.png') });
      }
      await why.press('Enter');
      assert.ok(!(await rationale.isVisible()));
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

check().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
