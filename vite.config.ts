import cloudflare from '@cloudflare/oxlint-config/vite-plus'
import { defineConfig } from 'vite-plus'

export default defineConfig({
  run: {
    tasks: {
      // `npm start` runs this next to webpack and Wrangler, and opens the site when it is up.
      dev: {
        command: "while ! nc -z localhost 8787; do sleep 1; done; open 'http://localhost:8787'",
        dependsOn: ['webpack-dev', 'wrangler-dev'],
        cache: false,
      },
    },
  },
  test: {
    dir: './test',
    // The tests use `describe`, `test` and `expect` without importing them.
    globals: true,
  },
  check: {
    // The repo has no formatter.
    fmt: false,
  },
  lint: {
    extends: [cloudflare],
    env: cloudflare.env,
    ignorePatterns: [...cloudflare.ignorePatterns, '.claude/**', 'public/**', 'src/js/vendor/**'],
    rules: {
      // Style only. Fixing these would rewrite code that open pull requests change.
      'eslint/curly': 'off',
      'eslint/no-var': 'off',
      'eslint/prefer-arrow-callback': 'off',
      'unicorn/catch-error-name': 'off',
      'unicorn/consistent-function-scoping': 'off',
      'unicorn/prefer-dom-node-append': 'off',
      'unicorn/prefer-node-protocol': 'off',
      'unicorn/prefer-number-properties': 'off',
      'unicorn/prefer-set-has': 'off',
      'unicorn/prefer-string-replace-all': 'off',
      'unicorn/text-encoding-identifier-case': 'off',

      // Asks for a type annotation, which JavaScript files cannot have.
      'typescript/use-unknown-in-catch-callback-variable': 'off',

      // `statusSortIndex` leaves index 0 empty so that sorting starts at 1.
      'eslint/no-sparse-arrays': 'off',
    },
    overrides: [
      {
        // The Worker adds `ISP_TWITTER` to the page in an inline script.
        files: ['src/js/**'],
        env: { browser: true },
        globals: { ISP_TWITTER: 'readonly' },
        rules: {
          // `now` in `runTest` is unused. #917 removes it; drop this exception after that.
          'eslint/no-unused-vars': ['error', { args: 'none', varsIgnorePattern: '^(_|now$)' }],
        },
      },
      {
        files: ['workers-site/**'],
        env: { serviceworker: true },
        // `ENVIRONMENT` is set in `wrangler.toml`.
        globals: { ENVIRONMENT: 'readonly', HTMLRewriter: 'readonly' },
      },
      {
        files: ['test/**'],
        env: { node: true, vitest: true },
        rules: { 'typescript/no-require-imports': 'off' },
      },
      {
        files: ['webpack.config.js'],
        env: { node: true },
        rules: { 'typescript/no-require-imports': 'off' },
      },
    ],
  },
})
