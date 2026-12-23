# e2e PoC — ownCloud Android

Proof of concept for mobile end-to-end testing using the [e2e](https://e2e.com) framework against the ownCloud Android app.

## Stack

| Layer | Tool |
|---|---|
| Test framework | [e2e](https://e2e.com) v0.26.x |
| Mobile engine | `@e2e-dev/mobile` (UiAutomator2 / Android) |
| Language | TypeScript |
| CI | GitHub Actions + `reactivecircus/android-emulator-runner` |
| Backend | ownCloud Infinite Scale (oCIS) |

## Project structure

```
e2e_poc/
├── e2e.config.ts          # Framework config: targets, credentials, reporters
├── app/
│   └── owncloud.apk       # App under test
├── tests/
│   ├── login.e2e.ts       # Login flow
│   └── files.e2e.ts       # File listing, download, sharing, folder creation
└── .github/
    └── workflows/
        └── e2e.yml        # CI pipeline
```

## Tests

### login.e2e.ts
| Test | Description |
|---|---|
| Logs in with valid credentials | Enters server URL, checks server, accepts certificate if shown, fills credentials, verifies files screen |

### files.e2e.ts
| Test | Description |
|---|---|
| Is logged in and shows the files screen | Verifies the Personal tab is visible after login |
| Shows a file uploaded to the backend | Uploads a file via WebDAV, restarts app, asserts file appears in the list |
| Opens a file and shows its content | Taps a file, verifies content preview on screen and file presence in device Downloads folder |
| Shares a file with another user | Shares with admin user, verifies share in UI and via OCS Share API |
| Creates a folder and shows it in the list | Creates folder via UI, verifies it appears and exists on the server via WebDAV |

## Running locally

### Prerequisites

- Node.js 24+
- Android SDK with ADB in `PATH`
- Android emulator or physical device connected (`adb devices`)
- ownCloud APK at `app/owncloud.apk`

### Install dependencies

```sh
npm install
```

### Run all tests

```sh
npm run test:e2e
```

### Run a single test file

```sh
npx e2e run tests/login.e2e.ts
npx e2e run tests/files.e2e.ts
```

## Configuration

Credentials and server are configured via environment variables. **All three are mandatory** — the tests will not run if any is missing.

| Variable | Purpose |
|---|---|
| `OWNCLOUD_SERVER` | Full URL of the ownCloud server (e.g. `https://myserver:9200`) |
| `OWNCLOUD_USERNAME` | Username of the test account |
| `OWNCLOUD_PASSWORD` | Password of the test account |

Export them before running locally:

```sh
export OWNCLOUD_SERVER=https://myserver:9200
export OWNCLOUD_USERNAME=myuser
export OWNCLOUD_PASSWORD=mypassword
```

In CI they are injected from GitHub Actions secrets.

## CI

Every push and pull request triggers the `e2e` workflow. It:

1. Boots an Android emulator (API 34, x86_64, Pixel 9 profile) with KVM acceleration
2. Installs the ownCloud APK
3. Wakes the emulator screen and waits 30 seconds for the device to settle
4. Runs all tests
5. Uploads the report, summary, and traces as a GitHub Actions artifact (retained 7 days)

## Backend verification

Tests that assert server state use two APIs directly from the test process:

- **WebDAV** (`PUT`, `DELETE`, `HEAD`) — file and folder setup, teardown, and existence checks
- **OCS Share API** (`GET /ocs/v2.php/apps/files_sharing/api/v1/shares`) — verifies shares created via the UI exist on the server

