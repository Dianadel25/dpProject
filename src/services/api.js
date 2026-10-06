const API_URL = 'http://localhost:5000/api';

export async function apiCall(endpoint, method = 'GET', data = null) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };

  const options = { method, headers };
  if (data) options.body = JSON.stringify(data);

  const response = await fetch(`${API_URL}${endpoint}`, options);
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'API error');
  }
  return response.json();
}

export const api = {
  auth: {
    login: (email, password) => apiCall('/auth/login', 'POST', { email, password }),
    register: (data) => apiCall('/auth/register', 'POST', data),
  },
  tutors: {
    getAll: () => apiCall('/tutors'),
    getById: (id) => apiCall(`/tutors/${id}`),
    updateSlot: (id, slotId) => apiCall(`/tutors/${id}/slots`, 'PATCH', { slotId }),
    updateAvailability: (id, availability) => apiCall(`/tutors/${id}/availability`, 'PATCH', { availability }),
    updateProfile: (fields) => apiCall('/tutors/profile', 'PATCH', fields),
  },
  bookings: {
    create: (data) => apiCall('/bookings', 'POST', data),
    getByStudent: (studentId) => apiCall(`/bookings/student/${studentId}`),
    getByTutor: (tutorId) => apiCall(`/bookings/tutor/${tutorId}`),
  },
  reviews: {
    create: (data) => apiCall('/reviews', 'POST', data),
    getByTutor: (tutorId) => apiCall(`/reviews/tutor/${tutorId}`),
  },
};
