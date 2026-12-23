import { test } from '@e2e-dev/mobile';
import { expect, credentials } from 'e2e';
import { execSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import https from 'node:https';

const SERVER = 'https://46.62.237.60:9200';
const WEBDAV_BASE = `${SERVER}/remote.php/webdav`;
const USERNAME = 'Einstein';

function webdavRequest(method: string, filename: string, body?: Buffer): Promise<number> {
  const auth = Buffer.from(`${USERNAME}:${process.env.OWNCLOUD_PASSWORD}`).toString('base64');
  return new Promise((resolve, reject) => {
    const url = new URL(`${WEBDAV_BASE}/${filename}`);
    const req = https.request(
      {
        hostname: url.hostname,
        port: Number(url.port),
        path: url.pathname,
        method,
        headers: {
          Authorization: `Basic ${auth}`,
          ...(body ? { 'Content-Type': 'text/plain', 'Content-Length': body.length } : {}),
        },
        rejectUnauthorized: false,
      },
      (res) => resolve(res.statusCode ?? 0),
    );
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

const filesTest = test.extend<{ uploadedFile: string; folderName: string }>({
  uploadedFile: async ({}, use) => {
    const filename = `poc-${randomUUID()}.txt`;
    let created = false;
    try {
      const status = await webdavRequest('PUT', filename, Buffer.from('poc content'));
      expect(status).toBe(201);
      created = true;
      await use(filename);
    } finally {
      if (created) await webdavRequest('DELETE', filename);
    }
  },
  folderName: async ({}, use) => {
    const name = `poc-folder-${randomUUID().slice(0, 8)}`;
    let created = false;
    try {
      await use(name);
      created = true;
    } finally {
      if (created) await webdavRequest('DELETE', name);
    }
  },
});

filesTest.describe('files', () => {
  filesTest.beforeAll(async ({ app, screen }) => {
    await app.clearState();
    await app.open();

    const einstein = credentials.user('einstein');
    await screen.getByTestId('hostUrlInput').fill(SERVER);
    await screen.getByTestId('embeddedCheckServerButton').tap();

    // Accept certificate dialog if shown (ownCloud app may prompt on first connect)
    await screen.getByRole('button', 'YES').waitFor({ timeout: 8_000 }).then(
      async () => { await screen.getByRole('button', 'YES').tap(); },
      () => {},
    );

    await screen.getByTestId('account_username').fill(einstein.username);
    await screen.getByTestId('account_password').fill(einstein.password);
    await screen.getByTestId('loginButton').tap();

    await screen.getByRole('tab', 'Personal').waitFor({ timeout: 15_000 });
  });

  filesTest('is logged in and shows the files screen', async ({ screen }) => {
    await expect(screen.getByRole('tab', 'Personal')).toBeVisible();
  });

  filesTest('shows a file uploaded to the backend', async ({ app, screen, uploadedFile }) => {
    await app.restart();

    await expect(screen.getByText(uploadedFile)).toBeVisible({ timeout: 15_000 });
  });

  filesTest('opens a file from the list and shows its content', async ({ app, screen, uploadedFile }) => {
    await app.restart();

    await screen.getByText(uploadedFile).waitFor({ timeout: 15_000 });
    await screen.getByText(uploadedFile).tap();

    await expect(screen.getByText('poc content')).toBeVisible({ timeout: 15_000 });

    const devicePath = execSync(
      `adb shell find /sdcard/Download/owncloud -name "${uploadedFile}" 2>/dev/null`,
      { encoding: 'utf8' },
    ).trim();
    expect(devicePath).toContain(uploadedFile);
  });

  filesTest('creates a folder and shows it in the list', async ({ app, screen, folderName }) => {
    await app.restart();

    await screen.getByTestId('fab_expand_menu_button').tap();
    await screen.getByRole('button', 'New folder').tap();
    await screen.getByTestId('user_input').fill(folderName);
    await screen.getByRole('button', 'OK').tap();

    await expect(screen.getByText(folderName)).toBeVisible({ timeout: 10_000 });

    const serverStatus = await webdavRequest('HEAD', folderName);
    expect(serverStatus).toBe(200);
  });
});
