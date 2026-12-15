import type { Locator, Page } from '@playwright/test';

export class OrderDetailPage {
  readonly heading: Locator;
  readonly status: Locator;
  readonly total: Locator;
  readonly vat: Locator;
  readonly cancelButton: Locator;
  readonly invoiceLink: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1 });
    this.status = page.getByRole('status');
    this.total = page.getByTestId('total');
    this.vat = page.getByTestId('iva');
    this.cancelButton = page.getByRole('button', { name: 'Cancelar' });
    this.invoiceLink = page.getByRole('link', { name: 'Ver fatura' });
  }

  async open(orderId: number) {
    await this.page.goto(`/encomendas/${orderId}`);
  }

  async cancel() {
    await this.cancelButton.click();
  }
}
