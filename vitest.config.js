import { defineConfig, coverageConfigDefaults } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'html'],
      // vendor/hub-kit is a copy of the Hub's kit, not this repo's code
      exclude: [...coverageConfigDefaults.exclude, 'vendor/**']
    }
  }
});
