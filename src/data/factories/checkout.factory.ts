import { faker } from '@faker-js/faker';
import type { CheckoutInfo, User } from '../../types';

export class CheckoutInfoFactory {
  static create(overrides: Partial<CheckoutInfo> = {}): CheckoutInfo {
    return {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      postalCode: faker.location.zipCode('#####'),
      ...overrides,
    };
  }

  static createInvalid(): Partial<CheckoutInfo> {
    return { firstName: '', lastName: '', postalCode: '' };
  }

  static createMissingFirstName(): Partial<CheckoutInfo> {
    return { firstName: '', lastName: faker.person.lastName(), postalCode: faker.location.zipCode() };
  }

  static createMissingLastName(): Partial<CheckoutInfo> {
    return { firstName: faker.person.firstName(), lastName: '', postalCode: faker.location.zipCode() };
  }

  static createMissingPostalCode(): Partial<CheckoutInfo> {
    return { firstName: faker.person.firstName(), lastName: faker.person.lastName(), postalCode: '' };
  }

  static createBulk(count: number): CheckoutInfo[] {
    return Array.from({ length: count }, () => this.create());
  }
}

export class UserFactory {
  static createRandomCredentials(): User {
    return {
      username: faker.internet.username().toLowerCase(),
      password: faker.internet.password({ length: 12, memorable: false }),
    };
  }
}

export class ProductDataFactory {
  static getRandomProductSubset(products: string[], count: number): string[] {
    const shuffled = [...products].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(count, products.length));
  }
}
