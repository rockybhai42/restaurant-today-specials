import mariadb from 'mariadb';
import { env } from './env.js';

/**
 * Shared connection pool used by all models.
 *
 * bigIntAsNumber / decimalAsNumber: without these, BIGINT columns come back
 * as JS BigInt (which JSON.stringify cannot serialize) and DECIMAL columns
 * come back as strings. Coercing both to plain numbers keeps every API
 * response JSON-safe without special-casing it in every model.
 */
export const pool = mariadb.createPool({
  host: env.db.host,
  port: env.db.port,
  database: env.db.name,
  user: env.db.user,
  password: env.db.password,
  connectionLimit: 10,
  connectTimeout: 5000,
  acquireTimeout: 5000,
  bigIntAsNumber: true,
  decimalAsNumber: true,
});

/**
 * Verifies the pool can reach MariaDB before the server starts accepting
 * requests, so connection issues fail loudly at boot instead of on the
 * first incoming request.
 */
export async function testConnection() {
  let conn;
  try {
    conn = await pool.getConnection();
    await conn.ping();
  } finally {
    if (conn) await conn.release();
  }
}
