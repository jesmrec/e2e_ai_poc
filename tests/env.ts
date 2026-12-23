function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

export const SERVER   = requireEnv('OWNCLOUD_SERVER');
export const USERNAME = requireEnv('OWNCLOUD_USERNAME');
export const PASSWORD = requireEnv('OWNCLOUD_PASSWORD');
