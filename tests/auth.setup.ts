import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { users } from '../data/users';

setup('autenticar', async ({ page }) => {
  await new LoginPage(page).login(users.admin);
  await expect(new HomePage(page).greeting).toHaveText(`Olá, ${users.admin.name}`);

  await page.context().storageState({ path: '.auth/admin.json' });
});
