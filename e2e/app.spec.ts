import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { MT103, pacs008, UETR } from '../src/messages/samples.ts';

test('a person finds out what is wrong with their payment and nothing leaves the page', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const outside: string[] = [];
  page.on('request', (request) => {
    if (!request.url().startsWith('http://localhost:4173/') && !request.url().startsWith('data:')) outside.push(request.url());
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Empezar con mi caso' }).click();
  await page.getByRole('radio', { name: 'Ya la he enviado' }).check();
  await page.getByRole('radio', { name: /^El mensaje entre bancos/ }).check();
  await page.getByLabel('Pega el mensaje entero').fill(pacs008());
  await page.getByLabel('Divisa de la cuenta de quien cobra').selectOption('EUR');
  await page.getByLabel('Día en que la enviaste').fill('2026-12-22');
  await expect(page.getByRole('heading', { name: 'Van a llegar TRY a una cuenta en EUR' })).toBeVisible();
  await page.getByRole('button', { name: 'Copiar: Para tu banco' }).click();
  await expect(page.getByText('Copiado')).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  for (const fact of [UETR, 'la divisa no coincide', '22 de diciembre de 2026']) expect(copied).toContain(fact);
  await page.getByLabel('Pega el mensaje entero').fill(MT103);
  await expect(page.getByText('MT103', { exact: true })).toBeVisible();
  expect(outside).toEqual([]);
});

test('the browser refuses to talk to anybody', async ({ page }) => {
  await page.goto('/');
  for (const url of ['https://example.com/', '/index.html']) {
    expect(await page.evaluate((to) => fetch(to).then(() => false, () => true), url)).toBe(true);
  }
});

test('a year with six digits does not break the page', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('radio', { name: 'Ya la he enviado' }).check();
  const day = page.getByLabel('Día en que la enviaste');
  await day.focus();
  await page.keyboard.type('1222');
  await page.keyboard.type('202611');
  await day.evaluate((input: HTMLInputElement) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, '202611-12-22');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(page.getByText('Elige un día.')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('a real browser refuses a broken XML and one with entities', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('radio', { name: 'Ya la he enviado' }).check();
  await page.getByRole('radio', { name: /^El mensaje entre bancos/ }).check();
  await page.getByLabel('Pega el mensaje entero').fill(pacs008().slice(0, -5));
  await expect(page.getByText('El XML está incompleto o roto. Pega el mensaje entero.')).toBeVisible();
  await page.getByLabel('Pega el mensaje entero').fill(pacs008().replace('<Document', '<!DOCTYPE d><Document'));
  await expect(page.getByText(/^Trae una declaración DOCTYPE/)).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) {
  for (const sent of [false, true]) {
    test(`passes the automatic checks of WCAG 2.2 AA and fits a small phone, ${colorScheme}, ${sent ? 'sent' : 'not sent'}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto('/');
      if (sent) {
        await page.getByRole('radio', { name: 'Ya la he enviado' }).check();
        await page.getByRole('radio', { name: /^El mensaje entre bancos/ }).check();
        await page.getByLabel('Día en que la enviaste').fill('2026-12-15');
      } else {
        await page.getByLabel('IBAN de quien cobra').fill('TR33 0006 1005 1978 6457 8413 27');
      }
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(' ')}`)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    });
  }
}
