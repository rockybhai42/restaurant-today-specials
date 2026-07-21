import { httpClient } from './httpClient.js';

export function login(email, password) {
  return httpClient('/auth/login', { method: 'POST', body: { email, password } });
}

export function fetchCurrentManager() {
  return httpClient('/auth/me');
}
