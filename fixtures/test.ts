import { test as base, expect, type Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

type Fixtures = {
  loggedInPage: Page;
};

export const test = base.extend<Fixtures>({
  loggedInPage: async ({ page }, use) => {
    await new LoginPage(page).login('ana', 's3cret');
    await expect(page.getByRole('heading', { name: 'Olá, Ana' })).toBeVisible();

    await use(page);

    const response = await page.request.post('/logout');
    await expect(response).toBeOK();
  },
});

export { expect } from '@playwright/test';
