import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';

export default {
  tests: 'tests/**/*.e2e.ts',
  workers: 1, retries: 0, timeout: 60000, assertionTimeout: 10000,
  targets: [{
    name: 'chromium',
    engine: web({ viewport: { width: 1440, height: 900 } }),
    app: {
      url: 'http://127.0.0.1:0',
      command: {
        executable: 'node',
        args: ['scripts/serve-e2e.mjs', '/vidyaraut', '{port}'],
        log: '.e2e/logs/app.log',
      },
    },
  }],
} satisfies E2EConfig;
