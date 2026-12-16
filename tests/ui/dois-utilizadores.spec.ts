import { test, expect } from '@playwright/test';

test('dois utilizadores no mesmo teste, cada um com a sua sessão', async ({ browser }) => {
  const contextoAna = await browser.newContext({
    baseURL: 'http://localhost:3000',
    storageState: { cookies: [], origins: [] },
  });
  const contextoRui = await browser.newContext({
    baseURL: 'http://localhost:3000',
    storageState: { cookies: [], origins: [] },
  });

  try {
    const paginaAna = await contextoAna.newPage();
    const paginaRui = await contextoRui.newPage();

    await paginaAna.goto('/login');
    await paginaAna.getByLabel('Utilizador').fill('ana');
    await paginaAna.getByLabel('Palavra-passe').fill('s3cret');
    await paginaAna.getByRole('button', { name: 'Entrar' }).click();

    await paginaRui.goto('/login');
    await paginaRui.getByLabel('Utilizador').fill('rui');
    await paginaRui.getByLabel('Palavra-passe').fill('viewer123');
    await paginaRui.getByRole('button', { name: 'Entrar' }).click();

    await expect(paginaAna.getByRole('heading', { level: 1 })).toHaveText('Olá, Ana');
    await expect(paginaRui.getByRole('heading', { level: 1 })).toHaveText('Olá, Rui');

    const sessaoAna = (await contextoAna.cookies()).find((cookie) => cookie.name === 'sessao');
    const sessaoRui = (await contextoRui.cookies()).find((cookie) => cookie.name === 'sessao');

    expect(sessaoAna?.value).toBeTruthy();
    expect(sessaoRui?.value).toBeTruthy();
    expect(sessaoAna?.value).not.toBe(sessaoRui?.value);

    const segundaPaginaAna = await contextoAna.newPage();
    await segundaPaginaAna.goto('/encomendas');
    await expect(segundaPaginaAna).toHaveURL('/encomendas');
  } finally {
    await Promise.all([contextoAna.close(), contextoRui.close()]);
  }
});
