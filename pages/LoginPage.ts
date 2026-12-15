import type { Locator, Page } from '@playwright/test';
import { NavBar } from './components/NavBar';

export class LoginPage {
  readonly username: Locator;
  readonly password: Locator;
  readonly btn: Locator;
  readonly nav: NavBar;

  constructor(private readonly page: Page) {
    this.username = page.getByLabel('Utilizador');
    this.password = page.getByLabel('Palavra-passe');
    this.btn = page.getByRole('button', { name: 'Entrar' });
    this.nav = new NavBar(page);
  }

  async login(user: string, pass: string) {
    await this.page.goto('/login');
    await this.username.fill(user);
    await this.password.fill(pass);
    await this.btn.click();
  }
}
