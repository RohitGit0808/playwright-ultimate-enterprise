import { Page, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { testLogger } from '../utils/logger';
import { parsePrice } from '../utils/helpers';

export class CartPage extends BasePage {
  readonly cartItems = this.page.locator('.cart_item');
  readonly cartItemNames = this.page.locator('.inventory_item_name');
  readonly cartItemPrices = this.page.locator('.inventory_item_price');
  readonly cartItemQuantities = this.page.locator('.cart_quantity');
  readonly checkoutButton = this.page.locator('[data-test="checkout"]');
  readonly continueShoppingButton = this.page.locator('[data-test="continue-shopping"]');
  readonly pageHeader = this.page.locator('.title');

  constructor(page: Page) {
    super(page);
  }

  get pageUrl() { return '/cart.html'; }
  get pageTitle() { return 'Swag Labs'; }

  private getRemoveButton(productName: string) {
    return this.page
      .locator('.cart_item')
      .filter({ hasText: productName })
      .locator('[data-test^="remove"]');
  }

  async removeItem(productName: string): Promise<void> {
    testLogger.step(`Removing from cart: ${productName}`);
    await this.getRemoveButton(productName).click();
  }

  async getCartItemNames(): Promise<string[]> {
    return this.cartItemNames.allTextContents();
  }

  async getCartItemPrices(): Promise<number[]> {
    const texts = await this.cartItemPrices.allTextContents();
    return texts.map(parsePrice);
  }

  async getCartItemCount(): Promise<number> {
    return this.cartItems.count();
  }

  async proceedToCheckout(): Promise<void> {
    testLogger.step('Clicking checkout button');
    await this.checkoutButton.click();
    await expect(this.page).toHaveURL(/checkout-step-one/);
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
    await expect(this.page).toHaveURL(/inventory/);
  }

  async assertItemInCart(productName: string): Promise<void> {
    await expect(
      this.cartItemNames.filter({ hasText: productName }),
    ).toBeVisible();
  }

  async assertItemNotInCart(productName: string): Promise<void> {
    await expect(
      this.cartItemNames.filter({ hasText: productName }),
    ).not.toBeVisible();
  }

  async assertCartIsEmpty(): Promise<void> {
    await expect(this.cartItems).toHaveCount(0);
  }

  async assertCartHasItemCount(count: number): Promise<void> {
    await expect(this.cartItems).toHaveCount(count);
  }

  async getTotalCartValue(): Promise<number> {
    const prices = await this.getCartItemPrices();
    return prices.reduce((sum, price) => sum + price, 0);
  }
}
