import type { Locator, Page } from '@playwright/test';
import { NavBar } from './components/NavBar';

export class HomePage {
  readonly greeting: Locator;
  readonly role: Locator;
  readonly nav: NavBar;

  constructor(page: Page) {
    this.greeting = page.getByRole('heading', { level: 1 });
    this.role = page.getByTestId('perfil');
    this.nav = new NavBar(page);
  }
}
