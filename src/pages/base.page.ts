import { Page, Locator, expect } from '@playwright/test';
import { testLogger } from '../utils/logger';
import { TIMEOUTS } from '../config/constants';

export abstract class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  abstract get pageUrl(): string;
  abstract get pageTitle(): string | RegExp;

  async navigate(): Promise<void> {
    testLogger.step(`Navigating to ${this.pageUrl}`);
    await this.page.goto(this.pageUrl);
    await this.waitForPageLoad();
  }

  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded', { timeout: TIMEOUTS.PAGE_LOAD });
  }

  async assertOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(this.pageUrl.replace(/\//g, '\\/') + '$'));
  }

  async assertTitle(): Promise<void> {
    await expect(this.page).toHaveTitle(this.pageTitle);
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }

  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  async reload(): Promise<void> {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
  }

  async goBack(): Promise<void> {
    await this.page.goBack({ waitUntil: 'domcontentloaded' });
  }

  async takeScreenshot(name: string): Promise<Buffer> {
    testLogger.step(`Taking screenshot: ${name}`);
    return this.page.screenshot({ path: `test-results/screenshots/${name}.png`, fullPage: true });
  }

  protected async clickAndWait(locator: Locator, url?: string | RegExp): Promise<void> {
    await locator.click();
    if (url) await expect(this.page).toHaveURL(url, { timeout: TIMEOUTS.MEDIUM });
  }

  protected async fillField(locator: Locator, value: string, label?: string): Promise<void> {
    testLogger.step(`Filling ${label ?? 'field'}: ${value}`);
    await locator.clear();
    await locator.fill(value);
  }

  protected async selectDropdown(locator: Locator, value: string): Promise<void> {
    await locator.selectOption(value);
  }

  protected async waitForElement(locator: Locator, timeout = TIMEOUTS.MEDIUM): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
  }

  protected async isVisible(locator: Locator): Promise<boolean> {
    return locator.isVisible();
  }

  protected async getText(locator: Locator): Promise<string> {
    return (await locator.textContent()) ?? '';
  }

  protected async getAllTexts(locator: Locator): Promise<string[]> {
    return locator.allTextContents();
  }

  async waitForToast(message?: string | RegExp): Promise<void> {
    const toast = this.page.locator('[class*="toast"], [role="alert"], [class*="message"]');
    await toast.waitFor({ state: 'visible', timeout: TIMEOUTS.SHORT });
    if (message) await expect(toast).toContainText(message);
  }

  async dismissModal(): Promise<void> {
    const closeBtn = this.page.locator('[aria-label="Close"], button:has-text("Close"), button:has-text("×")');
    if (await closeBtn.isVisible()) await closeBtn.click();
  }

  async scrollToTop(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, 0));
  }

  async scrollToBottom(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }
}
