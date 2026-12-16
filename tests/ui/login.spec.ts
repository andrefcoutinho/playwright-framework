import { test, expect } from '../../fixtures/test';
import { users } from '../../data/users';

test.use({ storageState: { cookies: [], origins: [] } });

const perfis = [
  { user: users.admin, destino: '/admin', menu: 6 },
  { user: users.viewer, destino: '/home', menu: 4 },
  { user: users.guest, destino: '/welcome', menu: 2 },
];

const cenariosDeErro = [
  {
    caso: 'palavra-passe errada',
    username: 'ana',
    password: 'errada',
    mensagem: 'Utilizador ou palavra-passe inválidos',
  },
  {
    caso: 'utilizador em branco',
    username: '',
    password: 's3cret',
    mensagem: 'Indique o utilizador',
  },
  {
    caso: 'palavra-passe em branco',
    username: 'ana',
    password: '',
    mensagem: 'Indique a palavra-passe',
  },
  {
    caso: 'utilizador desconhecido',
    username: 'zeca',
    password: 's3cret',
    mensagem: 'Utilizador ou palavra-passe inválidos',
  },
];

test.describe('Login', () => {
  test('login válido mostra a saudação', { tag: '@smoke' }, async ({ loginPage, homePage, page }) => {
    await loginPage.login(users.admin);

    await expect(page).toHaveURL('/admin');
    await expect(homePage.greeting).toHaveText(`Olá, ${users.admin.name}`);
    await expect(homePage.role).toHaveText(users.admin.role);
  });

  for (const { user, destino, menu } of perfis) {
    test(`login como ${user.role} vai para ${destino}`, async ({ loginPage, homePage, page }) => {
      await loginPage.login(user);

      await expect(page).toHaveURL(destino);
      await expect(homePage.nav.items).toHaveCount(menu);
    });
  }

  for (const { caso, username, password, mensagem } of cenariosDeErro) {
    test(`login com ${caso} mostra "${mensagem}"`, async ({ loginPage, page }) => {
      await test.step(`tentar entrar como "${username}"`, async () => {
        await loginPage.login({ username, password });
      });

      await test.step('validar a mensagem de erro', async () => {
        await expect(loginPage.error).toHaveText(mensagem);
        await expect(page).toHaveURL('/login');
      });
    });
  }
});
