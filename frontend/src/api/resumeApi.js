import axiosInstance from './axiosInstance'

export async function uploadResume(file) {
  const formData = new FormData()
  formData.append('resume', file)
  const response = await axiosInstance.post('/resume/upload', formData)
  return response.data
}

export async function getResumes() {
  const response = await axiosInstance.get('/resume')
  return response.data
}

export async function deleteResume(id) {
  const response = await axiosInstance.delete(`/resume/${id}`)
  return response.data
}

export function getResumeDownloadUrl(id) {
  return `${axiosInstance.defaults.baseURL}/resume/${id}/download`
}
