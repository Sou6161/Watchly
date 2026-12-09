import { defineConfig } from 'vitest/config';

/** Homebrew/Postgres.app superuser is named after the OS user, not "postgres". */
const LOCAL_TEST_DB = `postgresql://${process.env.USER ?? 'postgres'}@localhost:5432/watchly_test`;

/** Tests run against a real Postgres, not mocks. */
export default defineConfig({
  test: {
    // Set here rather than .env: dotenv doesn't override variables already set.
    env: {
      DATABASE_URL: process.env.DATABASE_URL ?? LOCAL_TEST_DB,
      DIRECT_URL: process.env.DIRECT_URL ?? LOCAL_TEST_DB,
      JWT_ACCESS_SECRET:
        process.env.JWT_ACCESS_SECRET ?? 'test_access_secret_at_least_32_chars_long',
      JWT_REFRESH_SECRET:
        process.env.JWT_REFRESH_SECRET ?? 'test_refresh_secret_at_least_32_chars_lo',
      NODE_ENV: 'test',

      // Skip the 1.8s anti-enumeration delay in tests.
      SIGNUP_TIME_FLOOR_MS: '0',

      // Blank so tests never call TMDB and only see seeded data.
      TMDB_API_KEY: '',
    },

    // One shared database: parallel files would TRUNCATE each other's fixtures.
    fileParallelism: false,

    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.ts'],
    testTimeout: 20_000,
  },
});
