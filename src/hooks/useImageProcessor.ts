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
    
    // 准备色卡
    const paletteHexes = artkalColors.map(c => c.hex)
    const colorIndexMap = new Map(artkalColors.map((c, i) => [c.hex, i]))

    // 简单颜色映射（不进行智能合并）
    let pixels: (number | null)[][] = []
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

        const hex = rgbToHex(r, g, b)
        const { index } = findClosestColor(hex, paletteHexes, 'cie76')
        row.push(colorIndexMap.get(paletteHexes[index]) ?? index)
      }
      pixels.push(row)
    }

    return pixels
  }, [])

  // 去除杂色：根据色块ID列表，去除这些颜色中孤立的像素（面积小于阈值的区域）
  const removeScatteredColors = useCallback((
    pixels: (number | null)[][],
    width: number,
    height: number,
    colorIndexToRemove: number
  ): (number | null)[][] => {
    const merged = pixels.map(row => [...row])
    const visited = Array(height).fill(null).map(() => Array(width).fill(false))

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (visited[y][x]) continue
        if (pixels[y][x] !== colorIndexToRemove) continue

        // BFS 查找连通区域
        const region: [number, number][] = []
        const queue: [number, number][] = [[x, y]]

        while (queue.length > 0) {
          const [cx, cy] = queue.shift()!
          if (cx < 0 || cx >= width || cy < 0 || cy >= height) continue
          if (visited[cy][cx]) continue
          if (pixels[cy][cx] !== colorIndexToRemove) continue

          visited[cy][cx] = true
          region.push([cx, cy])

          queue.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1])
        }

        // 如果区域太小（杂色），合并到相邻大区域
        if (region.length < 4) {
          const neighbors = new Map<number, number>()
          region.forEach(([rx, ry]) => {
            [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx, dy]) => {
              const nx = rx + dx
              const ny = ry + dy
              if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                const nColor = pixels[ny][nx]
                if (nColor !== null && nColor !== colorIndexToRemove) {
                  neighbors.set(nColor, (neighbors.get(nColor) || 0) + 1)
                }
              }
            })
          })

          let maxNeighbor: number | null = null
          let maxCount = 0
          neighbors.forEach((count, nColor) => {
            if (count > maxCount) {
              maxCount = count
              maxNeighbor = nColor
            }
          })

          if (maxNeighbor !== null && maxCount >= 2) {
            region.forEach(([rx, ry]) => {
              merged[ry][rx] = maxNeighbor
            })
          }
        }
      }
    }

    return merged
  }, [])

  return { processImage, removeScatteredColors }
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = Math.round(x).toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }).join('')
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
