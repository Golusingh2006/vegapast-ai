import axiosInstance from './axiosInstance'

export async function checkApiHealth() {
  const response = await axiosInstance.get('/health', { timeout: 5000 })
  return response.data
}

export async function loginWithGoogle({ name, email, credential }) {
  const response = await axiosInstance.post('/auth/google', {
    name,
    email,
    credential,
  })
  return response.data
}

export async function getCurrentUser() {
  const response = await axiosInstance.get('/user/current-user')
  return response.data
}

export async function logoutUser() {
  const response = await axiosInstance.get('/auth/logout')
  return response.data
}
