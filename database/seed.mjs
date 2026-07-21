import { pool } from '../server/config/db.js';
import { hashPassword } from '../server/utils/password.js';

/**
 * Creates the first manager account from SEED_MANAGER_* environment
 * variables. Safe to run more than once: if a manager with that email
 * already exists, it exits without making changes instead of failing on
 * the UNIQUE constraint.
 */
async function seedManager() {
  const name = process.env.SEED_MANAGER_NAME;
  const email = process.env.SEED_MANAGER_EMAIL;
  const password = process.env.SEED_MANAGER_PASSWORD;

  if (!name || !email || !password) {
    throw new Error(
      'Missing SEED_MANAGER_NAME, SEED_MANAGER_EMAIL, or SEED_MANAGER_PASSWORD in server/.env'
    );
  }

  if (password.length < 8) {
    throw new Error('SEED_MANAGER_PASSWORD must be at least 8 characters long.');
  }

  const existing = await pool.query('SELECT id FROM managers WHERE email = ? LIMIT 1', [email]);

  if (existing.length > 0) {
    console.log(`Manager with email "${email}" already exists (id: ${existing[0].id}). Skipping.`);
    return;
  }

  const passwordHash = await hashPassword(password);

  const result = await pool.query(
    'INSERT INTO managers (name, email, password_hash) VALUES (?, ?, ?)',
    [name, email, passwordHash]
  );

  console.log(`Manager "${name}" <${email}> created (id: ${result.insertId}).`);
}

try {
  await seedManager();
} catch (err) {
  console.error('Seed failed:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
