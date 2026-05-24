import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { testLogger } from '../utils/logger';
import { parsePrice } from '../utils/helpers';
import type { SortOption } from '../types';

export class InventoryPage extends BasePage {
  readonly pageHeader = this.page.locator('.title');
  readonly sortDropdown = this.page.locator('[data-test="product-sort-container"]');
  readonly inventoryItems = this.page.locator('.inventory_item');
  readonly productNames = this.page.locator('.inventory_item_name');
  readonly productPrices = this.page.locator('.inventory_item_price');
  readonly shoppingCartBadge = this.page.locator('.shopping_cart_badge');
  readonly shoppingCartIcon = this.page.locator('.shopping_cart_link');
  readonly hamburgerMenu = this.page.locator('#react-burger-menu-btn');
  readonly menuLogout = this.page.locator('#logout_sidebar_link');
  readonly menuAllItems = this.page.locator('#inventory_sidebar_link');
  readonly menuAbout = this.page.locator('#about_sidebar_link');
  readonly menuReset = this.page.locator('#reset_sidebar_link');
  readonly menuClose = this.page.locator('#react-burger-cross-btn');

  constructor(page: Page) {
    super(page);
  }

  get pageUrl() { return '/inventory.html'; }
  get pageTitle() { return 'Swag Labs'; }

  private getAddToCartButton(productName: string): Locator {
    return this.page
      .locator('.inventory_item')
      .filter({ hasText: productName })
      .locator('[data-test^="add-to-cart"]');
  }

  private getRemoveButton(productName: string): Locator {
    return this.page
      .locator('.inventory_item')
      .filter({ hasText: productName })
      .locator('[data-test^="remove"]');
  }

  async addItemToCart(productName: string): Promise<void> {
    testLogger.step(`Adding to cart: ${productName}`);
    await this.getAddToCartButton(productName).click();
    await expect(this.getRemoveButton(productName)).toBeVisible();
  }

  async removeItemFromCart(productName: string): Promise<void> {
    testLogger.step(`Removing from cart: ${productName}`);
    await this.getRemoveButton(productName).click();
  }

  async addMultipleItemsToCart(productNames: string[]): Promise<void> {
    for (const name of productNames) await this.addItemToCart(name);
  }

  async sortProducts(option: SortOption): Promise<void> {
    testLogger.step(`Sorting products by: ${option}`);
    await this.sortDropdown.selectOption(option);
  }

  async getProductNames(): Promise<string[]> {
    return this.productNames.allTextContents();
  }

  async getProductPrices(): Promise<number[]> {
    const priceTexts = await this.productPrices.allTextContents();
    return priceTexts.map(parsePrice);
  }

  async getProductCount(): Promise<number> {
    return this.inventoryItems.count();
  }

  async getCartBadgeCount(): Promise<number> {
    const badge = await this.shoppingCartBadge.textContent();
    return badge ? parseInt(badge) : 0;
  }

  async openShoppingCart(): Promise<void> {
    await this.shoppingCartIcon.click();
    await expect(this.page).toHaveURL(/cart/);
  }

  async openMenu(): Promise<void> {
    await this.hamburgerMenu.click();
    await expect(this.menuLogout).toBeVisible();
  }

  async logout(): Promise<void> {
    await this.openMenu();
    await this.menuLogout.click();
    await expect(this.page).toHaveURL(/\//);
    testLogger.step('Logged out successfully');
  }

  async resetAppState(): Promise<void> {
    await this.openMenu();
    await this.menuReset.click();
    await this.menuClose.click();
  }

  async assertPageHeaderVisible(): Promise<void> {
    await expect(this.pageHeader).toHaveText('Products');
  }

  async assertCartBadgeCount(expected: number): Promise<void> {
    if (expected === 0) {
      await expect(this.shoppingCartBadge).not.toBeVisible();
    } else {
      await expect(this.shoppingCartBadge).toHaveText(String(expected));
    }
  }

  async getFirstProductName(): Promise<string> {
    return (await this.productNames.first().textContent()) ?? '';
  }

  async clickProductByName(name: string): Promise<void> {
    await this.productNames.filter({ hasText: name }).click();
  }
}
