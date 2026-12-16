const BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'pinui_admin_jwt';

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.error || (status ? 'Something went wrong. Please try again.' : 'The server cannot be reached. Check your connection.'));
    this.status = status;
    this.code = body?.code || 'NETWORK';
    this.details = body?.details;
  }
}

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

let onSessionExpired = () => {};
export const setSessionExpiredHandler = (fn) => { onSessionExpired = fn; };

async function call(method, path, body) {
  const token = tokenStorage.get();
  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const error = new ApiError(res.status, data);
    if (error.code === 'UNAUTHENTICATED') onSessionExpired();
    throw error;
  }
  return data;
}

const id = encodeURIComponent;

export const api = {
  google: (credential) => call('POST', '/auth/google', { credential, admin: true }),
  me: () => call('GET', '/auth/me'),

  applications: () => call('GET', '/admin/applications'),
  application: (leadId) => call('GET', `/admin/applications/${id(leadId)}`),
  updateApplication: (leadId, body) => call('PUT', `/admin/applications/${id(leadId)}`, body),
  previewEmail: (leadId, note) => call('POST', `/admin/applications/${id(leadId)}/preview`, { note }),
  sendApplication: (leadId, body) => call('POST', `/admin/applications/${id(leadId)}/send`, body),

  developers: () => call('GET', '/admin/developers'),
  createDeveloper: (body) => call('POST', '/admin/developers', body),
  updateDeveloper: (developerId, body) => call('PUT', `/admin/developers/${id(developerId)}`, body),
  linkDeveloper: (complexId, developerId) => call('PUT', `/admin/complexes/${id(complexId)}/developer`, { developerId }),
  contractors: (q) => call('GET', `/admin/contractors?q=${id(q)}`),
  complexes: (q) => call('GET', `/admin/complexes?limit=15&q=${id(q)}`),

  stats: (days) => call('GET', `/admin/stats?days=${days}`),
  seo: (days) => call('GET', `/admin/seo?days=${days}`),
  status: () => call('GET', '/admin/status'),
  articles: () => call('GET', '/admin/articles'),
  hideArticle: (slug, hidden) => call('PUT', `/admin/articles/${id(slug)}`, { hidden }),
  followers: () => call('GET', '/admin/followers'),
  users: () => call('GET', '/admin/investors'),
  setMembership: (email, isMember) => call('PUT', `/admin/investors/${id(email)}`, { isMember }),
};
