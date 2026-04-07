import { useCallback, useState } from 'react'
import { apiConfig } from '../config/api.config'
import { GenerateRequest, GenerateResponse } from '../types/anime'

export function useAnimeGenerator() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string>('')

  const generate = useCallback(async (request: GenerateRequest): Promise<GenerateResponse> => {
    setIsGenerating(true)
    setError('')

    try {
      // 检查配置
      if (!apiConfig.endpoint || !apiConfig.apiKey) {
        throw new Error('API 未配置。请在 .env 文件中配置 VITE_API_ENDPOINT 和 VITE_API_KEY')
      }

      const response = await fetch(apiConfig.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiConfig.apiKey}`,
        },
        body: JSON.stringify(request),
        signal: AbortSignal.timeout(apiConfig.timeout),
      })

      if (!response.ok) {
        throw new Error(`API 请求失败: ${response.status}`)
      }

      const data = await response.json()
      
      return {
        success: true,
        image: data.image || data.url,
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '生成失败'
      setError(errorMessage)
      return {
        success: false,
        error: errorMessage,
      }
    } finally {
      setIsGenerating(false)
    }
  }, [])

  return {
    generate,
    isGenerating,
    error,
  }
}
