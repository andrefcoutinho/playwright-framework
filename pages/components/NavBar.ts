import type { Locator, Page } from '@playwright/test';

export class NavBar {
  private readonly root: Locator;
  private readonly toggle: Locator;
  readonly items: Locator;
  readonly logoutButton: Locator;

  constructor(private readonly page: Page) {
    this.root = page.getByRole('navigation', { name: 'Menu principal' });
    this.toggle = page.getByRole('button', { name: 'Abrir menu' });
    this.items = this.root.getByRole('menuitem');
    this.logoutButton = page.getByRole('button', { name: 'Sair' });
  }

  async abrir(item: string) {
    await this.mostrarMenu();
    await this.root.getByRole('menuitem', { name: item, exact: true }).click();
  }

  async logout() {
    await this.logoutButton.click();
  }

  private async mostrarMenu() {
    const largura = this.page.viewportSize()?.width ?? 1280;
    if (largura > 700) return;
    if ((await this.toggle.getAttribute('aria-expanded')) === 'false') {
      await this.toggle.click();
    }
  }
}
