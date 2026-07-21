import * as specialService from '../services/specialService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { getMediaType } from '../middleware/uploadMiddleware.js';
import { env } from '../config/env.js';

/**
 * Builds the { mediaType, mediaPath } fields from an uploaded file, or an
 * empty object when no file was sent — spreading an empty object leaves
 * media fields untouched by the caller.
 */
function extractMediaFields(file) {
  if (!file) return {};
  return {
    mediaType: getMediaType(file.mimetype),
    mediaPath: `${env.uploads.dir}/${file.filename}`,
  };
}

export async function listPublic(req, res) {
  const { items, pagination } = await specialService.listPublicSpecials(req.query);
  sendSuccess(res, { data: { specials: items, pagination } });
}

export async function getPublic(req, res) {
  const special = await specialService.getPublicSpecial(req.params.id);
  sendSuccess(res, { data: { special } });
}

export async function listAdmin(req, res) {
  const { items, pagination } = await specialService.listAdminSpecials(req.query);
  sendSuccess(res, { data: { specials: items, pagination } });
}

export async function getAdmin(req, res) {
  const special = await specialService.getAdminSpecial(req.params.id);
  sendSuccess(res, { data: { special } });
}

export async function create(req, res) {
  const { title, dish_name: dishName, price, description } = req.body;

  const special = await specialService.createSpecial(
    { title, dishName, price: Number(price), description, ...extractMediaFields(req.file) },
    req.manager.id
  );

  sendSuccess(res, { statusCode: 201, message: 'Special created.', data: { special } });
}

export async function update(req, res) {
  const { title, dish_name: dishName, price, description } = req.body;

  const special = await specialService.updateSpecial(req.params.id, {
    title,
    dishName,
    price: Number(price),
    description,
    ...extractMediaFields(req.file),
  });

  sendSuccess(res, { message: 'Special updated.', data: { special } });
}

export async function updateStatus(req, res) {
  const special = await specialService.updateSpecialStatus(req.params.id, req.body.is_active);
  sendSuccess(res, { message: 'Special status updated.', data: { special } });
}

export async function remove(req, res) {
  await specialService.deleteSpecial(req.params.id);
  sendSuccess(res, { message: 'Special deleted.' });
}
