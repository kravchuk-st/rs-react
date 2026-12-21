import { expect, test } from '@playwright/test';
import { mockCharacterApi } from './mockApi';

test.beforeEach(async ({ page }) => {
  await mockCharacterApi(page);
});

test('opening the app lands on the first page of the list', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByRole('heading', { name: /character catalog/iu })).toBeVisible();
  await expect(page.getByText('Page 1 of 3')).toBeVisible();
});

test.describe('pagination', () => {
  test('paginates the list and keeps the URL in sync, including Back and Forward', async ({
    page,
  }) => {
    await page.goto('/characters?page=1');
    await expect(page.getByRole('link', { name: /Character 4\b/u })).toBeVisible();

    await page.getByRole('link', { name: 'Next' }).click();
    await expect(page).toHaveURL(/page=2$/u);
    await expect(page.getByText('Page 2 of 3')).toBeVisible();
    await expect(page.getByRole('link', { name: /Character 21\b/u })).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/page=1$/u);
    await expect(page.getByText('Page 1 of 3')).toBeVisible();

    await page.goForward();
    await expect(page).toHaveURL(/page=2$/u);
    await expect(page.getByText('Page 2 of 3')).toBeVisible();
  });

  test('disables Previous on the first page and Next on the last page', async ({ page }) => {
    await page.goto('/characters?page=1');
    await expect(page.getByRole('link', { name: 'Previous' })).toHaveCount(0);
    await page.goto('/characters?page=3');
    await expect(page.getByText('Page 3 of 3')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Next' })).toHaveCount(0);
  });

  test('replaces an invalid page value with page 1 without a new history entry', async ({
    page,
  }) => {
    await page.goto('/characters?page=abc');
    await expect(page).toHaveURL(/page=1$/u);
    await expect(page.getByText('Page 1 of 3')).toBeVisible();

    await page.goBack();
    await expect(page).not.toHaveURL(/characters/u);
  });
});

test.describe('master-detail', () => {
  test('opens a character beside the list and closes it', async ({ page }) => {
    await page.goto('/characters?page=1');
    await expect(page.getByRole('complementary', { name: /details/iu })).toBeEmpty();

    await page.getByRole('link', { name: /Character 7\b/u }).click();
    await expect(page).toHaveURL(/\/characters\/7\?page=1$/u);
    const details = page.getByRole('complementary', { name: /details/iu });
    await expect(details.getByRole('heading', { name: 'Character 7' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Character 8\b/u })).toBeVisible();

    await details.getByRole('link', { name: 'Close' }).click();
    await expect(page).toHaveURL(/\/characters\?page=1$/u);
    await expect(details.getByRole('heading')).toHaveCount(0);
  });

  test('restores the open character and the page when the URL is reloaded', async ({ page }) => {
    await page.goto('/characters/5?page=2');
    await expect(page.getByRole('heading', { name: 'Character 5' })).toBeVisible();
    await expect(page.getByText('Page 2 of 3')).toBeVisible();

    await page.reload();
    await expect(page.getByRole('heading', { name: 'Character 5' })).toBeVisible();
    await expect(page.getByText('Page 2 of 3')).toBeVisible();
  });

  test('shows a message for a character that does not exist', async ({ page }) => {
    await page.goto('/characters/9999?page=1');
    await expect(page.getByRole('alert')).toHaveText('Character not found.');
  });
});

test.describe('search', () => {
  test('puts the search term in the URL and resets the page to 1', async ({ page }) => {
    await page.goto('/characters?page=2');
    await expect(page.getByText('Page 2 of 3')).toBeVisible();

    await page.getByRole('searchbox', { name: /search by name/iu }).fill('rick');
    await page.getByRole('button', { name: 'Search' }).click();

    await expect(page).toHaveURL(/page=1&search=rick$/u);
    await expect(page.getByRole('link', { name: /Rick Variant/u })).toHaveCount(3);
    await expect(page.getByText('Page 1 of 1')).toBeVisible();
  });

  test('shows an empty state when nothing matches', async ({ page }) => {
    await page.goto('/characters?page=1&search=zzz');
    await expect(page.getByText('No characters found.')).toBeVisible();
  });
});

test.describe('navigation and 404', () => {
  test('navigates to the About page from the menu', async ({ page }) => {
    await page.goto('/characters?page=1');
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'About' })
      .click();
    await expect(page).toHaveURL(/\/about$/u);
    await expect(page.getByRole('heading', { name: 'About' })).toBeVisible();
    await expect(page.getByRole('link', { name: /RS School React course/iu })).toBeVisible();
  });

  test('shows the 404 page for an unknown route and links back to the app', async ({ page }) => {
    await page.goto('/no/such/page');
    await expect(page.getByRole('heading', { name: /404/u })).toBeVisible();

    await page.getByRole('link', { name: /back to the catalog/iu }).click();
    await expect(page).toHaveURL(/\/characters\?page=1$/u);
    await expect(page.getByText('Page 1 of 3')).toBeVisible();
  });
});
