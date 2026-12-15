import { test, expect } from '@playwright/test';

test.describe('Login', () => {
  test('login válido mostra a saudação', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Utilizador').fill('ana');
    await page.getByLabel('Palavra-passe').fill('s3cret');
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page).toHaveURL('/admin');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Olá, Ana');
    await expect(page.getByTestId('perfil')).toHaveText('admin');
  });

  test('login inválido mostra erro', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Utilizador').fill('ana');
    await page.getByLabel('Palavra-passe').fill('errada');
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page.getByRole('alert')).toHaveText('Utilizador ou palavra-passe inválidos');
    await expect(page).toHaveURL('/login');
  });
});
