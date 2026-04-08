export const apiConfig = {
  endpoint: import.meta.env.VITE_API_ENDPOINT || '',
  apiKey: import.meta.env.VITE_API_KEY || '',
  timeout: 60000,
  retryCount: 3,
}
