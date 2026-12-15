import type { Locator, Page } from '@playwright/test';
import type { Credentials } from '../models/User';
import { NavBar } from './components/NavBar';

export class LoginPage {
  readonly username: Locator;
  readonly password: Locator;
  readonly btn: Locator;
  readonly error: Locator;
  readonly nav: NavBar;

  constructor(private readonly page: Page) {
    this.username = page.getByLabel('Utilizador');
    this.password = page.getByLabel('Palavra-passe');
    this.btn = page.getByRole('button', { name: 'Entrar' });
    this.error = page.getByRole('alert');
    this.nav = new NavBar(page);
  }

  async open() {
    await this.page.goto('/login');
  }

  async login(user: Credentials) {
    await this.open();
    await this.username.fill(user.username);
    await this.password.fill(user.password);
    await this.btn.click();
  }
}
