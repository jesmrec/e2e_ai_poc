import { test } from '@e2e-dev/mobile';
import { expect, credentials } from 'e2e';

const SERVER_URL = 'https://192.168.1.44:9200';

test.describe('login', () => {
  test.beforeEach(async ({ app }) => {
    await app.clearState();
    await app.open();
  });

  test('logs in with valid credentials', async ({ screen }) => {
    const user1 = credentials.user('einstein');

    // Enter server URL and trigger server check
    await screen.getByTestId('hostUrlInput').fill(SERVER_URL);
    await screen.getByTestId('embeddedCheckServerButton').tap();

    // Accept untrusted certificate
    await screen.getByRole('button', 'YES').tap();

    // Enter credentials
    await screen.getByTestId('account_username').fill(user1.username);
    await screen.getByTestId('account_password').fill(user1.password);
    await screen.getByTestId('loginButton').tap();

    await expect(screen.getByText('No files in here')).toBeVisible({ timeout: 15_000 });
  });
});
