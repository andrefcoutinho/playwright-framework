import { test, expect } from '../../fixtures/test';
import { users } from '../../data/users';

test.describe('Login', () => {
  test('login válido mostra a saudação', async ({ loginPage, homePage, page }) => {
    await loginPage.login(users.admin);

    await expect(page).toHaveURL('/admin');
    await expect(homePage.greeting).toHaveText(`Olá, ${users.admin.name}`);
    await expect(homePage.role).toHaveText(users.admin.role);
  });

  test('login inválido mostra erro', async ({ loginPage, page }) => {
    await loginPage.login({ username: users.admin.username, password: 'errada' });

    await expect(loginPage.error).toHaveText('Utilizador ou palavra-passe inválidos');
    await expect(page).toHaveURL('/login');
  });
});
