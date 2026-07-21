import { pool } from '../config/db.js';

const PUBLIC_COLUMNS =
  'id, title, dish_name, price, description, media_type, media_path, created_at, updated_at';
const ADMIN_COLUMNS = `${PUBLIC_COLUMNS}, is_active, created_by`;

/**
 * Builds a MATCH...AGAINST clause for the title/dish_name FULLTEXT index.
 * Returns an empty clause when there's no search term, so callers can
 * always splice the result into a WHERE clause unconditionally.
 */
function buildSearchClause(search) {
  if (!search) return { clause: '', params: [] };
  return {
    clause: 'AND MATCH(title, dish_name) AGAINST (? IN NATURAL LANGUAGE MODE)',
    params: [search],
  };
}

/**
 * Lists active specials for the public customer site.
 */
export async function findPublic({ search, limit, offset }) {
  const { clause, params } = buildSearchClause(search);
  return pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM today_specials
     WHERE is_active = 1 ${clause}
     ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
}

export async function countPublic({ search }) {
  const { clause, params } = buildSearchClause(search);
  const rows = await pool.query(
    `SELECT COUNT(*) AS total FROM today_specials WHERE is_active = 1 ${clause}`,
    params
  );
  return rows[0].total;
}

/**
 * Finds a single active special by id. Returns null for inactive or
 * missing specials — the customer site should never distinguish between
 * "doesn't exist" and "exists but inactive".
 */
export async function findByIdPublic(id) {
  const rows = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM today_specials WHERE id = ? AND is_active = 1 LIMIT 1`,
    [id]
  );
  return rows[0] ?? null;
}

/**
 * Lists specials for the manager dashboard. isActive undefined means
 * "any status"; true/false filters to that status specifically.
 */
export async function findAdmin({ search, isActive, limit, offset }) {
  const { clause: searchClause, params: searchParams } = buildSearchClause(search);
  const statusClause = isActive === undefined ? '' : 'AND is_active = ?';
  const statusParams = isActive === undefined ? [] : [isActive ? 1 : 0];

  return pool.query(
    `SELECT ${ADMIN_COLUMNS} FROM today_specials
     WHERE 1 = 1 ${searchClause} ${statusClause}
     ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [...searchParams, ...statusParams, limit, offset]
  );
}

export async function countAdmin({ search, isActive }) {
  const { clause: searchClause, params: searchParams } = buildSearchClause(search);
  const statusClause = isActive === undefined ? '' : 'AND is_active = ?';
  const statusParams = isActive === undefined ? [] : [isActive ? 1 : 0];

  const rows = await pool.query(
    `SELECT COUNT(*) AS total FROM today_specials WHERE 1 = 1 ${searchClause} ${statusClause}`,
    [...searchParams, ...statusParams]
  );
  return rows[0].total;
}

export async function findByIdAdmin(id) {
  const rows = await pool.query(`SELECT ${ADMIN_COLUMNS} FROM today_specials WHERE id = ? LIMIT 1`, [
    id,
  ]);
  return rows[0] ?? null;
}

/**
 * Creates a special. media_type/media_path default to NULL when no file
 * was uploaded alongside the create request.
 */
export async function create({
  title,
  dishName,
  price,
  description,
  createdBy,
  mediaType = null,
  mediaPath = null,
}) {
  const result = await pool.query(
    'INSERT INTO today_specials (title, dish_name, price, description, created_by, media_type, media_path) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [title, dishName, price, description ?? null, createdBy, mediaType, mediaPath]
  );
  return findByIdAdmin(result.insertId);
}

/**
 * Replaces the editable content fields of a special. Does not touch
 * is_active — that has its own dedicated update path. media_type/
 * media_path are only updated when a new file was uploaded (both
 * defined); omitting them from the request leaves existing media intact.
 */
export async function update(id, { title, dishName, price, description, mediaType, mediaPath }) {
  const hasNewMedia = mediaType !== undefined && mediaPath !== undefined;

  if (hasNewMedia) {
    await pool.query(
      'UPDATE today_specials SET title = ?, dish_name = ?, price = ?, description = ?, media_type = ?, media_path = ? WHERE id = ?',
      [title, dishName, price, description ?? null, mediaType, mediaPath, id]
    );
  } else {
    await pool.query(
      'UPDATE today_specials SET title = ?, dish_name = ?, price = ?, description = ? WHERE id = ?',
      [title, dishName, price, description ?? null, id]
    );
  }

  return findByIdAdmin(id);
}

export async function updateStatus(id, isActive) {
  await pool.query('UPDATE today_specials SET is_active = ? WHERE id = ?', [isActive ? 1 : 0, id]);
  return findByIdAdmin(id);
}

/**
 * Deletes a special and reports whether a row was actually removed, so
 * the caller can distinguish "deleted" from "already didn't exist".
 */
export async function remove(id) {
  const result = await pool.query('DELETE FROM today_specials WHERE id = ?', [id]);
  return result.affectedRows > 0;
}
