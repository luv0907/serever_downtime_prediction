import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

// Response interceptor for unified error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.detail ||
      error.message ||
      'An unexpected error occurred'
    return Promise.reject(new Error(message))
  }
)

export const predictSingle = (data) => api.post('/predict', data)

export const predictBatch = (dataArray) =>
  api.post('/predict/batch', { vms: dataArray })

export const getModelInfo = () => api.get('/model/info')

export const healthCheck = () => api.get('/health')

export default api
