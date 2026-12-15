import type { Locator, Page } from '@playwright/test';

export class NavBar {
  private readonly root: Locator;
  readonly items: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('navigation', { name: 'Menu principal' });
    this.items = this.root.getByRole('menuitem');
    this.logoutButton = page.getByRole('button', { name: 'Sair' });
  }

  async abrir(item: string) {
    await this.root.getByRole('menuitem', { name: item, exact: true }).click();
  }

  async logout() {
    await this.logoutButton.click();
  }
}
