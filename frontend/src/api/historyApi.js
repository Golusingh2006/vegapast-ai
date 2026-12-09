import axiosInstance from './axiosInstance'

export async function analyzeResume({ file, targetRole = '', jobDescription = '' }) {
  const formData = new FormData()
  formData.append('resume', file)
  if (targetRole.trim()) {
    formData.append('targetRole', targetRole.trim())
  }
  if (jobDescription.trim()) {
    formData.append('jobDescription', jobDescription.trim())
  }

  const response = await axiosInstance.post('/analysis/analyze', formData)
  return response.data
}

export async function reanalyzeSavedResume({
  resumeId,
  targetRole = '',
  jobDescription = '',
}) {
  const response = await axiosInstance.post(`/analysis/reanalyze/${resumeId}`, {
    targetRole: targetRole.trim(),
    jobDescription: jobDescription.trim(),
  })
  return response.data
}

export async function getAnalysisHistory() {
  const response = await axiosInstance.get('/analysis/history')
  return response.data
}

export async function getAnalysisById(id) {
  const response = await axiosInstance.get(`/analysis/${id}`)
  return response.data
}

export async function deleteAnalysisHistory(id) {
  const response = await axiosInstance.delete(`/analysis/${id}`)
  return response.data
}
