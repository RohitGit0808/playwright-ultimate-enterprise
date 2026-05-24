import { Page, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { testLogger } from '../utils/logger';
import { parsePrice } from '../utils/helpers';
import type { CheckoutInfo, OrderSummary } from '../types';

export class CheckoutPage extends BasePage {
  // Step One — Customer Info
  readonly firstNameInput = this.page.locator('[data-test="firstName"]');
  readonly lastNameInput = this.page.locator('[data-test="lastName"]');
  readonly postalCodeInput = this.page.locator('[data-test="postalCode"]');
  readonly continueButton = this.page.locator('[data-test="continue"]');
  readonly cancelButton = this.page.locator('[data-test="cancel"]');
  readonly errorMessage = this.page.locator('[data-test="error"]');

  // Step Two — Overview
  readonly overviewItems = this.page.locator('.cart_item');
  readonly itemTotalLabel = this.page.locator('.summary_subtotal_label');
  readonly taxLabel = this.page.locator('.summary_tax_label');
  readonly totalLabel = this.page.locator('.summary_total_label');
  readonly finishButton = this.page.locator('[data-test="finish"]');
  readonly overviewCancelButton = this.page.locator('[data-test="cancel"]');

  // Confirmation
  readonly confirmationHeader = this.page.locator('.complete-header');
  readonly confirmationText = this.page.locator('.complete-text');
  readonly backHomeButton = this.page.locator('[data-test="back-to-products"]');

  constructor(page: Page) {
    super(page);
  }

  get pageUrl() { return '/checkout-step-one.html'; }
  get pageTitle() { return 'Swag Labs'; }

  async fillCustomerInfo(info: CheckoutInfo): Promise<void> {
    testLogger.section('CHECKOUT: Filling customer information');
    await this.fillField(this.firstNameInput, info.firstName, 'First Name');
    await this.fillField(this.lastNameInput, info.lastName, 'Last Name');
    await this.fillField(this.postalCodeInput, info.postalCode, 'Postal Code');
  }

  async continueToOverview(): Promise<void> {
    await this.continueButton.click();
    await expect(this.page).toHaveURL(/checkout-step-two/);
    testLogger.step('Moved to checkout overview');
  }

  async fillInfoAndContinue(info: CheckoutInfo): Promise<void> {
    await this.fillCustomerInfo(info);
    await this.continueToOverview();
  }

  async getOrderSummary(): Promise<OrderSummary> {
    const itemTotalText = await this.itemTotalLabel.textContent() ?? '';
    const taxText = await this.taxLabel.textContent() ?? '';
    const totalText = await this.totalLabel.textContent() ?? '';

    return {
      itemTotal: parsePrice(itemTotalText),
      tax: parsePrice(taxText),
      total: parsePrice(totalText),
    };
  }

  async finishOrder(): Promise<void> {
    testLogger.step('Finishing order');
    await this.finishButton.click();
    await expect(this.page).toHaveURL(/checkout-complete/);
  }

  async assertOrderConfirmed(): Promise<void> {
    await expect(this.confirmationHeader).toHaveText('Thank you for your order!');
    await expect(this.confirmationText).toBeVisible();
    testLogger.pass('Order confirmed successfully');
  }

  async getConfirmationMessage(): Promise<string> {
    return this.getText(this.confirmationHeader);
  }

  async backToProducts(): Promise<void> {
    await this.backHomeButton.click();
    await expect(this.page).toHaveURL(/inventory/);
  }

  async cancelCheckout(): Promise<void> {
    await this.cancelButton.click();
  }

  async assertValidationError(expectedMessage: string | RegExp): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toContainText(expectedMessage);
  }

  async assertTaxCalculation(): Promise<void> {
    const summary = await this.getOrderSummary();
    const expectedTotal = parseFloat((summary.itemTotal + summary.tax).toFixed(2));
    expect(summary.total).toBeCloseTo(expectedTotal, 2);
    testLogger.pass(`Tax calculation verified: $${summary.itemTotal} + $${summary.tax} = $${summary.total}`);
  }
}
