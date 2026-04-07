export interface AnimeStyle {
  id: string
  name: string
  icon: string
  prompt: string
  thumbnail?: string  // 示例图片路径，格式: /img/styles/{id}.png
}

export interface SizePreset {
  id: string
  name: string
  width: number
  height: number
}

export interface GenerateRequest {
  image: string        // Base64
  style: string        // 模板 ID
  width: number
  height: number
  prompt?: string
}

export interface GenerateResponse {
  success: boolean
  image?: string       // Base64 或 URL
  error?: string
}

export type AppMode = 'perler' | 'anime'
