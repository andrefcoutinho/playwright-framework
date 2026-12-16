import 'dotenv/config';
import { defineConfig, devices } from '@playwright/test';
import { env } from './config/env';

const nodeMajorVersion = Number(process.versions.node.split('.')[0]);
if (nodeMajorVersion !== 22) {
  throw new Error(`Playwright tests require Node.js 22.x; current version is ${process.version}.`);
}

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Keep tests sequential while resetting shared demo data. */
  fullyParallel: false,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ['html'],
    ['junit', { outputFile: 'results/junit.xml' }],
  ],
  expect: {
    timeout: env.timeoutMs,
  },
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    baseURL: env.baseUrl,
    trace: 'on-first-retry',
  },

  /* Configure projects for major browsers */
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    {
      name: 'chromium',
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], storageState: '.auth/admin.json' },
    },

    {
      name: 'firefox',
      dependencies: ['setup'],
      use: { ...devices['Desktop Firefox'], storageState: '.auth/admin.json' },
    },
    {
      name: 'mobile',
      dependencies: ['setup'],
      grep: /@mobile/,
      use: { ...devices['Pixel 7'], storageState: '.auth/admin.json' },
    },
    {
      name: 'iphone',
      dependencies: ['setup'],
      grep: /@mobile/,
      use: { ...devices['iPhone 16'], storageState: '.auth/admin.json' },
    },
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  webServer: {
    command: 'npm start',
    cwd: '../app-loja',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
