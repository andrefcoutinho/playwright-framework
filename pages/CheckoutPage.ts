import type { Locator, Page } from '@playwright/test';

export class CheckoutPage {
  readonly product: Locator;
  readonly quantity: Locator;
  readonly submit: Locator;
  readonly message: Locator;
  readonly orderLink: Locator;

  constructor(private readonly page: Page) {
    this.product = page.getByLabel('Produto');
    this.quantity = page.getByLabel('Quantidade');
    this.submit = page.getByRole('button', { name: 'Criar encomenda' });
    this.message = page.getByRole('alert');
    this.orderLink = this.message.getByRole('link');
  }

  async open() {
    await this.page.goto('/encomendas/nova');
  }

  async encomendar(produto: string, quantidade: number) {
    await this.product.selectOption({ label: produto });
    await this.quantity.fill(String(quantidade));
    await this.submit.click();
  }
}
