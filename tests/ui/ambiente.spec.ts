import { test, expect } from '../../fixtures/test';
import { env } from '../../config/env';

test.use({ storageState: { cookies: [], origins: [] } });

test(`o utilizador do ambiente ${env.name} entra na loja certa`, async ({ loginPage, homePage, page }) => {
  await loginPage.login(env.user);

  await expect(homePage.greeting).toHaveText(`Olá, ${env.user.name}`);
  await expect(page.getByTestId('ambiente')).toHaveText(env.name.toUpperCase());
});
