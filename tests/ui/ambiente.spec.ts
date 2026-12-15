import { test, expect } from '../../fixtures/test';
import { LoginPage } from '../../pages/LoginPage';
import { env } from '../../config/env';

test(`o utilizador do ambiente ${env.name} entra na loja certa`, async ({ page }) => {
  await new LoginPage(page).login(env.user.username, env.user.password);

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(`Olá, ${env.user.name}`);
  await expect(page.getByTestId('ambiente')).toHaveText(env.name.toUpperCase());
});
