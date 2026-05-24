@checkout
Feature: Checkout Flow

  As an authenticated shopper
  I want to complete a purchase
  So that I can buy products from the store

  Background:
    Given the user is logged in as "standard_user"
    And the user has added "Sauce Labs Backpack" to the cart
    And the user navigates to the cart page

  @smoke @critical
  Scenario: Complete checkout with valid information
    When the user proceeds to checkout
    And the user fills in first name "John", last name "Doe", postal code "12345"
    And the user continues to the order overview
    Then the order summary should display item total and tax
    When the user finishes the order
    Then the order confirmation should be displayed

  @regression
  Scenario: Checkout fails with missing first name
    When the user proceeds to checkout
    And the user fills in first name "", last name "Doe", postal code "12345"
    And the user continues to the order overview
    Then a validation error should appear for "First Name is required"

  @regression
  Scenario: Checkout fails with missing postal code
    When the user proceeds to checkout
    And the user fills in first name "Jane", last name "Smith", postal code ""
    And the user continues to the order overview
    Then a validation error should appear for "Postal Code is required"

  @regression
  Scenario: Cancel checkout returns to cart
    When the user proceeds to checkout
    And the user cancels the checkout
    Then the user should be on the cart page

  @regression
  Scenario: Order total equals item total plus tax
    When the user proceeds to checkout
    And the user fills in first name "Test", last name "User", postal code "99999"
    And the user continues to the order overview
    Then the total should equal item total plus tax
