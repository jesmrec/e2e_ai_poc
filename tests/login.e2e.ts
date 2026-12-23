import { test } from '@e2e-dev/mobile';
import { expect, credentials } from 'e2e';
import { SERVER } from './env.ts';

const SERVER_URL = SERVER;

test.describe('login', () => {
  test.beforeEach(async ({ app }) => {
    await app.clearState();
    await app.open();
  });

  test('logs in with valid credentials', async ({ screen }) => {
    const user1 = credentials.user('user1');

    // Enter server URL and trigger server check
    await screen.getByTestId('hostUrlInput').fill(SERVER_URL);
    await screen.getByTestId('embeddedCheckServerButton').tap();

    // Accept certificate dialog if shown (ownCloud app may prompt on first connect)
    await screen.getByRole('button', 'YES').waitFor({ timeout: 8_000 }).then(
      async () => { await screen.getByRole('button', 'YES').tap(); },
      () => {},
    );

    await screen.getByTestId('account_username').fill(user1.username);
    await screen.getByTestId('account_password').fill(user1.password);
    await screen.getByTestId('loginButton').tap();

    await expect(screen.getByRole('tab', 'Personal')).toBeVisible({ timeout: 15_000 });
  });
});
