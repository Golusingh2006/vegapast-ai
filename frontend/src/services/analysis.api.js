import api from './api'

/**
 * Uploads a resume file with optional target role & job description, runs AI LLM analysis, and saves to MongoDB.
 * @param {{ file: File, targetRole?: string, jobDescription?: string }} payload
 */
export const analyzeResume = async ({ file, targetRole = '', jobDescription = '' }) => {
  const formData = new FormData()
  formData.append('resume', file)
  if (targetRole.trim()) {
    formData.append('targetRole', targetRole.trim())
  }
  if (jobDescription.trim()) {
    formData.append('jobDescription', jobDescription.trim())
  }

  const response = await api.post('/analysis/analyze', formData)
  return response.data
}

/**
 * Re-analyzes an already-saved resume in MongoDB against a new target role and job description.
 * @param {{ resumeId: string, targetRole?: string, jobDescription?: string }} payload
 */
export const reanalyzeSavedResume = async ({
  resumeId,
  targetRole = '',
  jobDescription = '',
}) => {
  const response = await api.post(`/analysis/reanalyze/${resumeId}`, {
    targetRole: targetRole.trim(),
    jobDescription: jobDescription.trim(),
  })
  return response.data
}

/**
 * Fetches saved resume analysis history from MongoDB.
 */
export const getAnalysisHistory = async () => {
  const response = await api.get('/analysis/history')
  return response.data
}

/**
 * Deletes an analysis record from MongoDB history.
 * @param {string} id
 */
export const deleteAnalysisHistory = async (id) => {
  const response = await api.delete(`/analysis/${id}`)
  return response.data
}

