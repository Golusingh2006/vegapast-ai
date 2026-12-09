import axios from 'axios'

// const DEFAULT_API_URL = 'https://vegapast-ai-resume-analyzer-muu8-hazel.vercel.app/api'
const DEFAULT_API_URL = 'http://localhost:5000/api'

function normalizeApiBaseUrl(rawUrl) {
  const trimmed = (rawUrl || DEFAULT_API_URL).trim().replace(/\/+$/, '')
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`
}

export const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_URL)

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  withCredentials: true,
})

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    if (status === 401 && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('vegapast:unauthorized'))
    }
    return Promise.reject(error)
  }
)

export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const status = error?.response?.status
  const serverMessage = error?.response?.data?.message

  if (serverMessage) return serverMessage
  if (status === 401) return 'Session expired or not logged in. Please sign in again.'
  if (status === 402) return 'Insufficient credits. Please purchase a credit pack to continue.'
  if (status === 403) return 'Access denied. You do not have permission for this action.'
  if (status === 413) return 'File exceeds the 2MB limit. Please choose a smaller file.'
  if (status >= 500) return 'Server error occurred. Please try again shortly.'
  if (error?.code === 'ERR_NETWORK') {
    return `Unable to reach the backend server (${API_BASE_URL}). Check your network connection or Vercel deployment status.`
  }
  return error?.message || fallback
}

export default axiosInstance
