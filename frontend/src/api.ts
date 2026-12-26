// This file sends requests to the backend and stores the login token.
const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api';

// Read the saved JWT.
export function getAuthToken(): string | null {
  return localStorage.getItem('mysa_auth_token');
}

// Save or remove the JWT.
export function setAuthToken(token: string | null) {
  if (token) {
    localStorage.setItem('mysa_auth_token', token);
  } else {
    localStorage.removeItem('mysa_auth_token');
  }
}

// Send an API request and turn backend errors into readable messages.
export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  const contentType = response.headers.get('content-type') ?? '';
  const body = contentType.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    const message = typeof body === 'object' && body && 'message' in body
      ? String(body.message)
      : 'The server request failed.';
    throw new Error(message);
  }

  return body as T;
}

// A small CRUD helper used by every backend resource.
function resourceApi(resource: string) {
  return {
    list: (query = '') =>
      apiRequest<Record<string, unknown>>(`/${resource}${query ? `?${query}` : '?limit=100'}`),
    get: (id: string | number) =>
      apiRequest<unknown>(`/${resource}/${id}`),
    create: (data: unknown) =>
      apiRequest<unknown>(`/${resource}`, { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string | number, data: unknown) =>
      apiRequest<unknown>(`/${resource}/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    remove: (id: string | number) =>
      apiRequest<unknown>(`/${resource}/${id}`, { method: 'DELETE' }),
  };
}

// Frontend names for every backend API resource.
export const backendApi = {
  auth: {
    login: (email: string, password: string) =>
      apiRequest<{ token: string; user: { id: number; name: string; email: string; role: string } }>(
        '/auth/login',
        { method: 'POST', body: JSON.stringify({ email, password }) },
      ),
    signup: (data: { name: string; email: string; password: string }) =>
      apiRequest<{ token: string; user: { id: number; name: string; email: string; role: string } }>(
        '/auth/signup',
        { method: 'POST', body: JSON.stringify(data) },
      ),
    createStaff: (data: {
      name: string;
      email: string;
      password?: string;
      specialization?: string | null;
      profileImage?: string | null;
      isAvailable?: boolean;
    }) =>
      apiRequest<unknown>('/auth/staff', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },
  brands: resourceApi('brands'),
  services: resourceApi('services'),
  serviceCategories: {
    list: () => apiRequest<{ categories: string[] }>('/service-categories'),
  },
  teams: resourceApi('teams'),
  users: resourceApi('users'),
  bookings: resourceApi('bookings'),
  reviews: resourceApi('reviews'),
  timeOff: resourceApi('time-off'),
  workingSchedules: resourceApi('working-schedules'),
};
