import api from './api'

// Send Google user info (and Google ID token credential) to backend /api/auth/google
export async function loginWithGoogle({ name, email, credential }) {
  const response = await api.post('/auth/google', {
    name,
    email,
    credential,
  })
  return response.data
}

// Get current logged-in user using HTTP-only JWT cookie
export async function getCurrentUser() {
  const response = await api.get('/user/current-user')
  return response.data
}

// Clear login cookie on backend
export async function logoutUser() {
  const response = await api.get('/auth/logout')
  return response.data
}
