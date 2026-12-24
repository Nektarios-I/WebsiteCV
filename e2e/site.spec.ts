import { expect, type Page, test } from '@playwright/test';

import { EXPERIENCE, PERSONAL, PROJECTS, RESUME } from '../site.config';

/** Collects page errors and requests that leave the site. */
function watch(page: Page) {
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(m.text());
  });
  page.on('request', (r) => {
    const url = new URL(r.url());
    const own = new URL(page.url() === 'about:blank' ? r.url() : page.url());
    if (url.protocol.startsWith('http') && url.host !== own.host) {
      problems.push(`external request: ${r.url()}`);
    }
  });
  return problems;
}

async function sceneReady(page: Page) {
  await expect(page.locator('canvas')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole('status')).toHaveCount(0, { timeout: 30_000 });
}

/** Pairs of visible controls that cover each other. */
function overlaps(page: Page) {
  return page.evaluate(() => {
    const items = [...document.querySelectorAll('a, button, p')]
      .map((el) => ({
        name: el.textContent?.trim() ?? '',
        box: el.getBoundingClientRect(),
      }))
      .filter(({ box }) => box.width > 1 && box.height > 1);
    return items.flatMap((a, i) =>
      items
        .slice(i + 1)
        .filter(
          (b) =>
            a.box.left < b.box.right - 1 &&
            b.box.left < a.box.right - 1 &&
            a.box.top < b.box.bottom - 1 &&
            b.box.top < a.box.bottom - 1,
        )
        .map((b) => `${a.name} / ${b.name}`),
    );
  });
}

test('home page introduces the person and links to every view', async ({
  page,
}) => {
  const problems = watch(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    PERSONAL.name,
  );
  for (const href of ['/cv', '/immersive', '/gallery']) {
    await expect(page.locator(`a[href="${href}"]`).first()).toBeVisible();
  }
  expect(problems).toEqual([]);
});

test('CV page shows every entry and fits the screen', async ({ page }) => {
  const problems = watch(page);
  await page.goto('/cv');
  for (const { role } of EXPERIENCE) {
    await expect(page.getByRole('heading', { name: role })).toBeVisible();
  }
  for (const { title } of PROJECTS) {
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
  }
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  expect(problems).toEqual([]);
});

test('CV download and old addresses work', async ({ request }) => {
  const pdf = await request.get(RESUME.file);
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()['content-type']).toContain('pdf');
  for (const path of ['/minimalist', '/about', '/projects', '/contact']) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(new URL(response.url()).pathname, path).toBe('/cv');
  }
  expect((await request.get('/does-not-exist')).status()).toBe(404);
});

test('desk opens and closes a section', async ({ page }) => {
  const problems = watch(page);
  await page.goto('/immersive');
  await sceneReady(page);
  for (const name of ['About', 'Experience', 'Projects', 'Skills']) {
    await expect(page.getByRole('button', { name })).toBeVisible();
  }
  expect(await overlaps(page)).toEqual([]);
  await page.getByRole('button', { name: 'Projects' }).click();
  const panel = page.getByRole('dialog', { name: 'Projects' });
  await expect(panel).toContainText(PROJECTS[0]!.title);
  // Enough of the panel is on screen to read, whatever way the phone is held.
  const { height } = page.viewportSize()!;
  await expect
    .poll(async () => (await panel.boundingBox())!.height)
    .toBeGreaterThan(height * 0.6);
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('gallery map jumps to a room and opens a work', async ({ page }) => {
  const problems = watch(page);
  await page.goto('/gallery');
  await sceneReady(page);
  expect(await overlaps(page)).toEqual([]);
  await page.getByRole('button', { name: 'Map' }).click();
  await page.getByRole('button', { name: 'Skills', exact: true }).click();
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: 'Map' }).click();
  await expect(page.locator('[aria-current="location"]')).toContainText(
    'Skills',
  );
  await page.getByRole('button', { name: /^Kouppi/ }).click();
  await expect(page.getByRole('dialog')).toContainText('Socket.IO');
  expect(problems).toEqual([]);
});
