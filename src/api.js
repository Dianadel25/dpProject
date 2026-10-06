// src/api.js
// ─── Central API helper ───────────────────────────────────────────────────────
// Every request that needs auth automatically attaches the JWT token that was
// stored in localStorage at login / register time.

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// ── low-level fetch wrapper ───────────────────────────────────────────────────
async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };

  if (auth) {
    const token = localStorage.getItem('token');
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const api = {
  auth: {
    login:    (email, password) =>
      request('/auth/login',    { method: 'POST', body: { email, password } }),

    register: (payload) =>
      request('/auth/register', { method: 'POST', body: payload }),
  },

  // ── Tutors ──────────────────────────────────────────────────────────────────
  tutors: {
    getAll: () => request('/tutors'),
    getOne: (id) => request(`/tutors/${id}`),

    /**
     * Update the logged-in tutor's own profile.
     * Allowed fields: subjects, expertise, experience,
     *                 hourlyRate, bio, phone, meetingLink
     *
     * PATCH /api/tutors/profile  ← static route, before /:id routes in tutors.js
     * Requires valid JWT (auth: true)
     */
    updateProfile: (fields) =>
      request('/tutors/profile', {
        method: 'PATCH',
        body:   fields,
        auth:   true,          // ← sends Authorization: Bearer <token>
      }),

    /**
     * Replace the tutor's weekly availability template.
     * body: { availability: [...patterns] }
     * PATCH /api/tutors/:id/availability
     */
    updateAvailability: (tutorId, availability) =>
      request(`/tutors/${tutorId}/availability`, {
        method: 'PATCH',
        body:   { availability },
        auth:   true,
      }),
  },

  // ── Bookings ─────────────────────────────────────────────────────────────────
  bookings: {
    create: (payload) =>
      request('/bookings', { method: 'POST', body: payload, auth: true }),

    byStudent: (studentId) =>
      request(`/bookings/student/${studentId}`),

    byTutor: (tutorId) =>
      request(`/bookings/tutor/${tutorId}`),
  },

  // ── Reviews ───────────────────────────────────────────────────────────────────
  reviews: {
    create: (payload) =>
      request('/reviews', { method: 'POST', body: payload, auth: true }),

    byTutor: (tutorId) =>
      request(`/reviews/tutor/${tutorId}`),
  },
};