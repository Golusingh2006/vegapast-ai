import api from './api'

/**
 * Extracts a readable error message from an Axios error or generic Error.
 * @param {unknown} error
 * @param {string} fallback
 * @returns {string}
 */
export function getApiErrorMessage(error, fallback = 'Request failed. Please try again.') {
  if (error?.response?.data?.message) {
    return error.response.data.message
  }
  if (error?.code === 'ERR_NETWORK') {
    return `Cannot reach the backend server (${api.defaults.baseURL || 'API'}). Check your network connection or Vercel deployment status.`
  }
  if (error?.message) {
    return error.message
  }
  return fallback
}

/**
 * Uploads a PDF or DOCX resume file to POST /api/resume/upload so it is saved in MongoDB.
 * @param {File} file
 */
export const uploadResume = async (file) => {
  const formData = new FormData()
  // Must match upload.single("resume") in backend
  formData.append('resume', file)

  const response = await api.post('/resume/upload', formData)
  return response.data
}

/**
 * Fetches recently uploaded resumes stored in MongoDB.
 */
export const getResumes = async () => {
  const response = await api.get('/resume')
  return response.data
}

/**
 * Deletes a stored resume by its MongoDB document ID.
 * @param {string} id
 */
export const deleteResume = async (id) => {
  const response = await api.delete(`/resume/${id}`)
  return response.data
}

/**
 * Builds the download URL for a saved resume file.
 * @param {string} id
 * @returns {string}
 */
export const getResumeDownloadUrl = (id) => `${api.defaults.baseURL}/resume/${id}/download`
