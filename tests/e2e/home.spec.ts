import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('home (parked page)', () => {
  test('shows the hero, disclaimer and has no accessibility violations', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1, name: 'GrandLineDLE' })).toBeVisible();
    await expect(page.getByText('Unofficial fan project', { exact: true }).first()).toBeVisible();
    await expect(
      page.getByText(
        'Unofficial fan project. Not affiliated with Eiichiro Oda, Shueisha, or Toei Animation.',
      ),
    ).toBeVisible();

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test('unknown routes show the 404 page and link back home', async ({ page }) => {
    await page.goto('/this-page-does-not-exist');

    await expect(
      page.getByRole('heading', { level: 1, name: 'This page drifted off the Grand Line.' }),
    ).toBeVisible();

    await page.getByRole('link', { name: 'Back to home' }).click();
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { level: 1, name: 'GrandLineDLE' })).toBeVisible();
  });

  test('has no horizontal overflow', async ({ page }) => {
    await page.goto('/');

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasOverflow).toBe(false);
  });
});
