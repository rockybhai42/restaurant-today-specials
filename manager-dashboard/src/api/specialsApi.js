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

export function fetchAdminSpecials(params = {}) {
  return httpClient(`/specials/admin${buildQueryString(params)}`);
}

export function fetchAdminSpecial(id) {
  return httpClient(`/specials/admin/${id}`);
}

export function createSpecial(formData) {
  return httpClient('/specials', { method: 'POST', body: formData });
}

export function updateSpecial(id, formData) {
  return httpClient(`/specials/${id}`, { method: 'PUT', body: formData });
}

export function updateSpecialStatus(id, isActive) {
  return httpClient(`/specials/${id}/status`, { method: 'PATCH', body: { is_active: isActive } });
}

export function deleteSpecial(id) {
  return httpClient(`/specials/${id}`, { method: 'DELETE' });
}
