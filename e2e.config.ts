import type { E2EConfig } from 'e2e';
import { mobile } from '@e2e-dev/mobile';

export default {
  targets: [{ name: 'android', engine: mobile({ platform: 'android' }), app: { bundleId: 'com.owncloud.android', permissions: { notifications: 'grant' } } }],
  workers: 1,
  reporters: ['list', 'markdown'],
  credentials: {
    einstein: {
      username: 'Einstein',
      password: process.env.OWNCLOUD_PASSWORD ?? 'relativity',
    },
  },
} satisfies E2EConfig;
