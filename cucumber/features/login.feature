@login @smoke
Feature: User Authentication — Login

  As a user of Sauce Labs Demo App
  I want to be able to log in with valid credentials
  So that I can access the product inventory

  Background:
    Given the user is on the login page

  @critical
  Scenario: Successful login with standard user
    When the user enters username "standard_user" and password "secret_sauce"
    And the user clicks the login button
    Then the user should be redirected to the inventory page

  @regression
  Scenario: Failed login with locked out user
    When the user enters username "locked_out_user" and password "secret_sauce"
    And the user clicks the login button
    Then an error message should be displayed containing "locked out"

  @regression
  Scenario: Failed login with invalid credentials
    When the user enters username "invalid_user" and password "wrong_pass"
    And the user clicks the login button
    Then an error message should be displayed containing "Username and password do not match"

  @regression
  Scenario: Login without entering username
    When the user enters only password "secret_sauce"
    And the user clicks the login button
    Then an error message should be displayed containing "Username is required"

  @regression
  Scenario: Login without entering password
    When the user enters only username "standard_user"
    And the user clicks the login button
    Then an error message should be displayed containing "Password is required"

  @regression
  Scenario Outline: Login with multiple user types
    When the user enters username "<username>" and password "<password>"
    And the user clicks the login button
    Then the user should see "<result>"

    Examples:
      | username               | password     | result         |
      | standard_user          | secret_sauce | inventory      |
      | locked_out_user        | secret_sauce | locked out     |
      | performance_glitch_user | secret_sauce | inventory      |
