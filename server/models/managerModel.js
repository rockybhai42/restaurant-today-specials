import { pool } from '../config/db.js';

/**
 * Finds a manager by email, including the password hash. Used only by the
 * login flow, where the hash must be compared — never return this result
 * directly in an API response.
 */
export async function findByEmail(email) {
  const rows = await pool.query(
    'SELECT id, name, email, password_hash, created_at, updated_at FROM managers WHERE email = ? LIMIT 1',
    [email]
  );
  return rows[0] ?? null;
}

/**
 * Finds a manager by id, excluding the password hash. Safe to return
 * directly in an API response (e.g. GET /api/auth/me).
 */
export async function findById(id) {
  const rows = await pool.query(
    'SELECT id, name, email, created_at, updated_at FROM managers WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] ?? null;
}
