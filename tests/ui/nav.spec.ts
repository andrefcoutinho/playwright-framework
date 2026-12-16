import { test, expect } from '../../fixtures/test';

test.use({ storageState: { cookies: [], origins: [] } });

const devicesByProject: Record<string, string> = {
  mobile: 'Pixel 7',
  iphone: 'iPhone 16',
};

test.beforeEach(({}, testInfo) => {
  const device = devicesByProject[testInfo.project.name];
  if (device) {
    testInfo.annotations.push({ type: 'Device', description: device });
  }
});

test.describe('Menu de navegação', () => {
  test('o menu leva às encomendas', { tag: '@mobile' }, async ({ loggedInPage, ordersPage }) => {
    await ordersPage.nav.abrir('Encomendas');

    await expect(loggedInPage).toHaveURL('/encomendas');
    await expect(ordersPage.heading).toBeVisible();
  });

  test('sair termina a sessão', async ({ loggedInPage, ordersPage }) => {
    await ordersPage.open();

    await ordersPage.nav.logout();

    await expect(loggedInPage).toHaveURL('/login');
  });
});
