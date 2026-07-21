import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SERVER_ROOT = path.join(__dirname, '..');

/**
 * Deletes a previously uploaded file given its stored media_path (e.g.
 * "uploads/<uuid>.jpg"). A missing file is not treated as an error, since
 * the caller's intent ("this file should no longer exist") is already
 * satisfied.
 */
export async function deleteUploadedFile(mediaPath) {
  if (!mediaPath) return;

  const absolutePath = path.join(SERVER_ROOT, mediaPath);

  try {
    await fs.unlink(absolutePath);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error(`Failed to delete uploaded file "${mediaPath}":`, err.message);
    }
  }
}
