const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

// Small fetch wrapper: adds the token and turns error responses into exceptions
export async function api(path, { body, token, method } = {}) {
  const res = await fetch(`${BASE}/api${path}`, {
    method: method || (body ? 'POST' : 'GET'),
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  }).catch(() => {
    throw new Error('Cannot reach the server. It may be waking up, so try again shortly.');
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.message || 'Request failed');
    error.status = res.status;
    throw error;
  }
  return data;
}
