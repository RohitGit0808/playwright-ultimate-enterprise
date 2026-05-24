import { Page, expect } from '@playwright/test';

export class HeaderComponent {
  private readonly page: Page;

  readonly cartIcon = this.page.locator('.shopping_cart_link');
  readonly cartBadge = this.page.locator('.shopping_cart_badge');
  readonly menuButton = this.page.locator('#react-burger-menu-btn');
  readonly menuPanel = this.page.locator('.bm-menu-wrap');
  readonly menuClose = this.page.locator('#react-burger-cross-btn');
  readonly logoutLink = this.page.locator('#logout_sidebar_link');
  readonly allItemsLink = this.page.locator('#inventory_sidebar_link');
  readonly aboutLink = this.page.locator('#about_sidebar_link');
  readonly resetLink = this.page.locator('#reset_sidebar_link');
  readonly pageTitle = this.page.locator('.title');

  constructor(page: Page) {
    this.page = page;
  }

  async openCart(): Promise<void> {
    await this.cartIcon.click();
    await expect(this.page).toHaveURL(/cart/);
  }

  async getCartCount(): Promise<number> {
    if (!(await this.cartBadge.isVisible())) return 0;
    return parseInt((await this.cartBadge.textContent()) ?? '0');
  }

  async assertCartCount(expected: number): Promise<void> {
    if (expected === 0) {
      await expect(this.cartBadge).not.toBeVisible();
    } else {
      await expect(this.cartBadge).toHaveText(String(expected));
    }
  }

  async openMenu(): Promise<void> {
    await this.menuButton.click();
    await expect(this.menuPanel).toBeVisible();
  }

  async closeMenu(): Promise<void> {
    await this.menuClose.click();
    await expect(this.logoutLink).not.toBeVisible();
  }

  async logout(): Promise<void> {
    await this.openMenu();
    await this.logoutLink.click();
    await expect(this.page).toHaveURL('/');
  }

  async navigateToAllItems(): Promise<void> {
    await this.openMenu();
    await this.allItemsLink.click();
    await expect(this.page).toHaveURL(/inventory/);
  }

  async resetAppState(): Promise<void> {
    await this.openMenu();
    await this.resetLink.click();
    await this.closeMenu();
  }

  async getPageTitle(): Promise<string> {
    return (await this.pageTitle.textContent()) ?? '';
  }

  async assertPageTitle(title: string): Promise<void> {
    await expect(this.pageTitle).toHaveText(title);
  }
}
