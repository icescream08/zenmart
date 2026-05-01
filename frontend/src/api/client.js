const BASE = import.meta.env.VITE_API_URL || '';

function getToken() {
  return localStorage.getItem('zm_token') || '';
}

export async function api(path, { method = 'GET', body, headers = {}, raw = false } = {}) {
  const token = getToken();
  const opts = {
    method,
    headers: {
      ...(body && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  };
  if (body) opts.body = body instanceof FormData ? body : JSON.stringify(body);
  const res = await fetch(`${BASE}${path}`, opts);
  if (raw) return res;
  let data = null;
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) data = await res.json();
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const apiUploadFiles = async (files) => {
  const fd = new FormData();
  for (const f of files) fd.append('files', f);
  return api('/api/uploads', { method: 'POST', body: fd });
};
