import { Page } from '@playwright/test';

export class BasePage {
  constructor(protected readonly page: Page) {}

  async navigateTo(path: string = '/') {
    try {
      await this.page.goto(path, { waitUntil: 'networkidle', timeout: 30000 });
    } catch (error) {
      // Sometimes networkidle times out, but content is loaded
      await this.page.waitForLoadState('domcontentloaded');
    }
  }

  async waitForPageLoad() {
    await this.page.waitForLoadState('networkidle').catch(() => {
      // Ignore timeouts
    });
  }

  async getTitle() {
    return this.page.title();
  }

  async getURL() {
    return this.page.url();
  }

  async reload() {
    await this.page.reload({ waitUntil: 'networkidle' }).catch(() => {
      // Ignore timeouts
    });
  }
}
