import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Resolve .env relative to this file (not process.cwd()) so config loads
// correctly whether the server is started from server/ or a script in
// database/ imports this module from a different working directory.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const REQUIRED_ENV_VARS = [
  'PORT',
  'DB_HOST',
  'DB_PORT',
  'DB_NAME',
  'DB_USER',
  'DB_PASSWORD',
  'JWT_SECRET',
  'JWT_EXPIRES_IN',
  'UPLOAD_DIR',
  'MAX_UPLOAD_SIZE_MB',
  'MANAGER_DASHBOARD_ORIGIN',
  'CUSTOMER_WEBSITE_ORIGIN',
];

/**
 * Fails fast at startup if any required environment variable is missing,
 * rather than letting the app boot with undefined secrets or config.
 */
function validateEnv() {
  const missing = REQUIRED_ENV_VARS.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

validateEnv();

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT),
  db: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    name: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN,
  },
  uploads: {
    dir: process.env.UPLOAD_DIR,
    maxSizeMb: Number(process.env.MAX_UPLOAD_SIZE_MB),
  },
  cors: {
    managerDashboardOrigin: process.env.MANAGER_DASHBOARD_ORIGIN,
    customerWebsiteOrigin: process.env.CUSTOMER_WEBSITE_ORIGIN,
  },
};
