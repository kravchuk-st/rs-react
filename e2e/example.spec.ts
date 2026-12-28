import { expect, test, type Page } from '@playwright/test';

const cart = (page: Page) =>
  page.locator('section').filter({ has: page.getByRole('heading', { name: 'Cart' }) });

const addMonitor = (page: Page) =>
  page
    .getByRole('listitem')
    .filter({ has: page.getByRole('button', { name: 'Add to Cart' }) })
    .filter({ has: page.getByRole('heading', { name: 'Monitor', exact: true }) })
    .getByRole('button', { name: 'Add to Cart' })
    .click();

const openCart = (page: Page) => page.getByRole('link', { name: /^Cart/u }).click();

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('adds a product to the cart', async ({ page }) => {
  await addMonitor(page);
  await openCart(page);

  await expect(cart(page).getByRole('heading', { name: 'Monitor' })).toBeVisible();
  await expect(cart(page).getByText('Total Price: $180.00')).toBeVisible();
});

test('changes the quantity', async ({ page }) => {
  await addMonitor(page);
  await openCart(page);

  await page.getByRole('button', { name: 'Increase Monitor quantity' }).click();
  await expect(cart(page).getByText('Total Price: $360.00')).toBeVisible();

  await page.getByRole('button', { name: 'Decrease Monitor quantity' }).click();
  await expect(cart(page).getByText('Total Price: $180.00')).toBeVisible();
});

test('keeps the cart across navigation and reload', async ({ page }) => {
  await addMonitor(page);
  await openCart(page);
  await page.getByRole('link', { name: 'Products' }).click();
  await openCart(page);
  await page.reload();

  await expect(cart(page).getByText('Total Price: $180.00')).toBeVisible();
});

test('toggles the theme', async ({ page }) => {
  await page.getByRole('button', { name: 'Switch to Dark Mode' }).click();

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
