const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

/**
 * Thin fetch wrapper for the public, read-only API. No auth token is ever
 * attached here — the customer site only ever calls endpoints that don't
 * require one.
 */
export async function httpClient(path) {
  const response = await fetch(`${API_BASE_URL}${path}`);
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(payload?.message ?? 'Request failed.');
  }

  return payload;
}

/**
 * Builds the full URL for an uploaded file given its stored media_path
 * (e.g. "uploads/<uuid>.jpg"). Files are served from the API's origin
 * directly, not under /api.
 */
export function getMediaUrl(mediaPath) {
  if (!mediaPath) return null;
  return `${API_ORIGIN}/${mediaPath}`;
}
