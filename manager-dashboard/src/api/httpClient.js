const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');
const TOKEN_STORAGE_KEY = 'managerToken';

/**
 * Builds the full URL for an uploaded file given its stored media_path
 * (e.g. "uploads/<uuid>.jpg"). Uploaded files are served from the API's
 * origin directly, not under /api, so this strips that suffix.
 */
export function getMediaUrl(mediaPath) {
  if (!mediaPath) return null;
  return `${API_ORIGIN}/${mediaPath}`;
}

/**
 * Thin fetch wrapper shared by every API call: prefixes the API base URL,
 * attaches the stored JWT when present, and throws a plain Error using
 * the server's message on failure so callers only need one catch shape.
 *
 * FormData bodies (file uploads) must not have Content-Type set manually
 * — the browser needs to add the multipart boundary itself.
 */
export async function httpClient(path, { method = 'GET', body, headers = {} } = {}) {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  const isFormData = body instanceof FormData;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body && !isFormData ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: isFormData ? body : body ? JSON.stringify(body) : undefined,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(payload?.message ?? 'Request failed.');
  }

  return payload;
}

export { TOKEN_STORAGE_KEY };
