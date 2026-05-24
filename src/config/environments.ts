export type Environment = 'dev' | 'staging' | 'prod';

export interface EnvironmentConfig {
  name: Environment;
  baseUrl: string;
  apiBaseUrl: string;
  timeout: number;
  retries: number;
  headless: boolean;
  slowMo: number;
}

const environments: Record<Environment, EnvironmentConfig> = {
  dev: {
    name: 'dev',
    baseUrl: 'https://www.saucedemo.com',
    apiBaseUrl: 'https://jsonplaceholder.typicode.com',
    timeout: 60_000,
    retries: 0,
    headless: false,
    slowMo: 0,
  },
  staging: {
    name: 'staging',
    baseUrl: 'https://www.saucedemo.com',
    apiBaseUrl: 'https://jsonplaceholder.typicode.com',
    timeout: 45_000,
    retries: 1,
    headless: true,
    slowMo: 0,
  },
  prod: {
    name: 'prod',
    baseUrl: 'https://www.saucedemo.com',
    apiBaseUrl: 'https://jsonplaceholder.typicode.com',
    timeout: 30_000,
    retries: 2,
    headless: true,
    slowMo: 0,
  },
};

export function getEnvironmentConfig(env: Environment = 'dev'): EnvironmentConfig {
  return environments[env];
}

export const currentEnv = (process.env.TEST_ENV as Environment) ?? 'dev';
export const envConfig = getEnvironmentConfig(currentEnv);
