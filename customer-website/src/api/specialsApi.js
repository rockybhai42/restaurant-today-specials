import { httpClient } from './httpClient.js';

function buildQueryString(params) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, value);
    }
  });

  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

export function fetchPublicSpecials(params = {}) {
  return httpClient(`/specials${buildQueryString(params)}`);
}
