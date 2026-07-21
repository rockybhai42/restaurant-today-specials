import * as specialModel from '../models/specialModel.js';
import { AppError } from '../utils/AppError.js';
import { deleteUploadedFile } from '../utils/fileStorage.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

/**
 * Normalizes raw query-string pagination/search params into safe, bounded
 * values. Clamping limit prevents a client from requesting an unbounded
 * result set (e.g. ?limit=999999).
 */
function parseListParams(query) {
  const page = Math.max(DEFAULT_PAGE, Number.parseInt(query.page, 10) || DEFAULT_PAGE);
  const limit = Math.min(MAX_LIMIT, Math.max(1, Number.parseInt(query.limit, 10) || DEFAULT_LIMIT));
  const offset = (page - 1) * limit;
  const search = query.search?.trim() || undefined;
  return { page, limit, offset, search };
}

function parseIsActive(value) {
  if (value === 'true' || value === '1') return true;
  if (value === 'false' || value === '0') return false;
  return undefined;
}

function buildPagination({ page, limit, total }) {
  return { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

/**
 * Lists active specials for the public customer site.
 */
export async function listPublicSpecials(query) {
  const { page, limit, offset, search } = parseListParams(query);
  const [items, total] = await Promise.all([
    specialModel.findPublic({ search, limit, offset }),
    specialModel.countPublic({ search }),
  ]);
  return { items, pagination: buildPagination({ page, limit, total }) };
}

export async function getPublicSpecial(id) {
  const special = await specialModel.findByIdPublic(id);
  if (!special) throw new AppError('Special not found.', 404);
  return special;
}

/**
 * Lists specials for the manager dashboard, optionally filtered by
 * is_active via ?is_active=true|false. Omitting the param returns all
 * statuses.
 */
export async function listAdminSpecials(query) {
  const { page, limit, offset, search } = parseListParams(query);
  const isActive = parseIsActive(query.is_active);
  const [items, total] = await Promise.all([
    specialModel.findAdmin({ search, isActive, limit, offset }),
    specialModel.countAdmin({ search, isActive }),
  ]);
  return { items, pagination: buildPagination({ page, limit, total }) };
}

export async function getAdminSpecial(id) {
  const special = await specialModel.findByIdAdmin(id);
  if (!special) throw new AppError('Special not found.', 404);
  return special;
}

export async function createSpecial(data, managerId) {
  return specialModel.create({ ...data, createdBy: managerId });
}

/**
 * Updates a special's content fields. If the request included a new
 * uploaded file, the previous file (if any) is deleted from disk after
 * the DB row is successfully updated, so an old special never leaves
 * orphaned media behind.
 */
export async function updateSpecial(id, data) {
  const existing = await getAdminSpecial(id);
  const updated = await specialModel.update(id, data);

  const hasNewMedia = data.mediaPath !== undefined;
  if (hasNewMedia && existing.media_path) {
    await deleteUploadedFile(existing.media_path);
  }

  return updated;
}

export async function updateSpecialStatus(id, isActive) {
  await getAdminSpecial(id);
  return specialModel.updateStatus(id, isActive);
}

/**
 * Deletes a special and its associated media file (if any). The record
 * is fetched first so its media_path is known before the row is removed.
 */
export async function deleteSpecial(id) {
  const existing = await getAdminSpecial(id);
  await specialModel.remove(id);

  if (existing.media_path) {
    await deleteUploadedFile(existing.media_path);
  }
}
