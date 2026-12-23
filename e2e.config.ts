import type { E2EConfig } from 'e2e';
import { mobile } from '@e2e-dev/mobile';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

export default {
  targets: [{ name: 'android', engine: mobile({ platform: 'android' }), app: { bundleId: 'com.owncloud.android', permissions: { notifications: 'grant' } } }],
  workers: 1,
  reporters: ['list', 'markdown'],
  credentials: {
    user1: {
      username: requireEnv('OWNCLOUD_USERNAME'),
      password: requireEnv('OWNCLOUD_PASSWORD'),
    },
  },
} satisfies E2EConfig;
