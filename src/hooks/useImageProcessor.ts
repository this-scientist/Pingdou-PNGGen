import { useCallback } from 'react'
import { artkalColors } from '../data/artkalColors'
import { findClosestColor } from '../utils/colorUtils'

export function useImageProcessor() {
  const processImage = useCallback((
    imageData: ImageData,
    size: number
  ): (number | null)[][] => {
    const { data, width, height } = imageData
    
    // 计算缩放后的尺寸（保持宽高比）
    const aspectRatio = width / height
    let targetWidth = size
    let targetHeight = size
    
    if (aspectRatio > 1) {
      targetHeight = Math.round(size / aspectRatio)
    } else {
      targetWidth = Math.round(size * aspectRatio)
    }

    // 缩放图片
    const scaledData = scaleImageData(data, width, height, targetWidth, targetHeight)
    
    // 转换像素
    const pixels: (number | null)[][] = []
    
    for (let y = 0; y < targetHeight; y++) {
      const row: (number | null)[] = []
      for (let x = 0; x < targetWidth; x++) {
        const idx = (y * targetWidth + x) * 4
        const r = scaledData[idx]
        const g = scaledData[idx + 1]
        const b = scaledData[idx + 2]
        const a = scaledData[idx + 3]

        // 跳过透明像素
        if (a < 128) {
          row.push(null)
          continue
        }

        // 找到最接近的 Artkal 颜色
        const colorIndex = findClosestColor({ r, g, b }, artkalColors)
        row.push(colorIndex)
      }
      pixels.push(row)
    }

    return pixels
  }, [])

  return { processImage }
}

// 简单的最近邻缩放
function scaleImageData(
  data: Uint8ClampedArray,
  srcWidth: number,
  srcHeight: number,
  targetWidth: number,
  targetHeight: number
): Uint8ClampedArray {
  const result = new Uint8ClampedArray(targetWidth * targetHeight * 4)
  
  const xRatio = srcWidth / targetWidth
  const yRatio = srcHeight / targetHeight

  for (let y = 0; y < targetHeight; y++) {
    for (let x = 0; x < targetWidth; x++) {
      const srcX = Math.floor(x * xRatio)
      const srcY = Math.floor(y * yRatio)
      const srcIdx = (srcY * srcWidth + srcX) * 4
      
      const dstIdx = (y * targetWidth + x) * 4
      
      result[dstIdx] = data[srcIdx]
      result[dstIdx + 1] = data[srcIdx + 1]
      result[dstIdx + 2] = data[srcIdx + 2]
      result[dstIdx + 3] = data[srcIdx + 3]
    }
  }

  return result
}
