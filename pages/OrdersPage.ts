import type { Locator, Page } from '@playwright/test';
import { NavBar } from './components/NavBar';

export class OrdersPage {
  readonly heading: Locator;
  readonly rows: Locator;
  readonly emptyMessage: Locator;
  readonly error: Locator;
  readonly nav: NavBar;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Encomendas' });
    this.rows = page.getByRole('row').filter({ has: page.getByRole('link', { name: /^Encomenda \d+$/ }) });
    this.emptyMessage = page.getByTestId('lista-vazia');
    this.error = page.getByRole('alert');
    this.nav = new NavBar(page);
  }

  async open() {
    await this.page.goto('/encomendas');
  }

  row(orderId: number): Locator {
    return this.rows.filter({ hasText: `Encomenda ${orderId}` });
  }

  status(orderId: number): Locator {
    return this.row(orderId).getByRole('cell').nth(4);
  }

  async cancel(orderId: number) {
    await this.row(orderId).getByRole('button', { name: 'Cancelar' }).click();
  }
}
