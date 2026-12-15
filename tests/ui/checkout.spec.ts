import { test, expect } from '../../fixtures/test';
import { users } from '../../data/users';

test.describe('Nova encomenda', () => {
  test.beforeEach(async ({ request, loginPage, checkoutPage }) => {
    const resetResponse = await request.post('/api/reset');
    await expect(resetResponse).toBeOK();

    await loginPage.login(users.admin);
    await checkoutPage.open();
  });

  test('comprar duas canecas', async ({ checkoutPage, orderDetailPage }) => {
    await checkoutPage.encomendar('Caneca Playwright', 2);
    await expect(checkoutPage.message).toContainText('criada');

    await checkoutPage.orderLink.click();
    await expect(orderDetailPage.status).toHaveText('Nova');
    await expect(orderDetailPage.total).toHaveText('59,80 €');
    await expect(orderDetailPage.vat).toHaveText('23%');
  });

  test('quantidade inválida mostra erro', async ({ checkoutPage }) => {
    await checkoutPage.encomendar('Livro de QA', 0);
    await expect(checkoutPage.message).toHaveText('quantity tem de ser um inteiro entre 1 e 99');
  });
});
