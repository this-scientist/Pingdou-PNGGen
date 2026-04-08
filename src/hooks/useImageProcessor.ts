import { useCallback, useState } from 'react'
import { artkalColors } from '../data/artkalColors'
import { 
  ColorDistanceMethod, 
  colorDistanceMethods,
  findClosestColor,
  floydSteinbergColorDither,
  atkinsonDither,
  scanlineDither,
  mergeSimilarColors,
  rgbDistance,
  cie76Distance,
} from '../utils/colorUtils'

export type DitherMethod = 'none' | 'floyd-steinberg' | 'atkinson' | 'scanline'

export const ditherMethods = [
  { id: 'none', name: '无抖动', desc: '简单颜色映射' },
  { id: 'floyd-steinberg', name: 'Floyd-Steinberg', desc: '经典抖动，平滑过渡' },
  { id: 'atkinson', name: 'Atkinson', desc: '更亮，杂色少' },
  { id: 'scanline', name: '扫描线', desc: '快速，效果不错' },
]

interface ProcessOptions {
  colorMethod?: ColorDistanceMethod
  ditherMethod?: DitherMethod
  mergeColors?: boolean  // 是否合并相似颜色
  mergeThreshold?: number
}

export function useImageProcessor() {
  const [options, setOptions] = useState<ProcessOptions>({
    colorMethod: 'cie76',
    ditherMethod: 'floyd-steinberg',
    mergeColors: true,
    mergeThreshold: 20,
  })

  const updateOptions = useCallback((newOptions: Partial<ProcessOptions>) => {
    setOptions(prev => ({ ...prev, ...newOptions }))
  }, [])

  const processImage = useCallback((
    imageData: ImageData,
    size: number
  ): (number | null)[][] => {
    const { data, width, height } = imageData
    const { colorMethod, ditherMethod, mergeColors, mergeThreshold } = options
    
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
    const palette = artkalColors.map((c, i) => ({
      hex: c.hex,
      colorIndex: i
    }))

    let pixels: (number | null)[][]

    // 根据抖动方法选择处理方式
    if (ditherMethod === 'none') {
      // 简单颜色映射
      pixels = simpleColorMapping(scaledData, targetWidth, targetHeight, palette, colorMethod)
    } else if (ditherMethod === 'floyd-steinberg') {
      // Floyd-Steinberg 抖动
      pixels = floydSteinbergColorDither(scaledData, targetWidth, targetHeight, palette, colorMethod)
    } else if (ditherMethod === 'atkinson') {
      // Atkinson 抖动
      pixels = atkinsonDither(scaledData, targetWidth, targetHeight, palette, colorMethod)
    } else if (ditherMethod === 'scanline') {
      // 扫描线抖动
      pixels = scanlineDither(scaledData, targetWidth, targetHeight, palette, colorMethod)
    } else {
      pixels = simpleColorMapping(scaledData, targetWidth, targetHeight, palette, colorMethod)
    }

    // 合并相似颜色减少杂色
    if (mergeColors && ditherMethod !== 'none') {
      const paletteHexes = artkalColors.map(c => c.hex)
      pixels = mergeSimilarColors(pixels, targetWidth, targetHeight, paletteHexes, mergeThreshold)
    }

    return pixels
  }, [options])

  return { processImage, options, updateOptions }
}

// 简单颜色映射（无抖动）
function simpleColorMapping(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  palette: { hex: string; colorIndex: number }[],
  method: ColorDistanceMethod
): (number | null)[][] {
  const pixels: (number | null)[][] = []
  const paletteHexes = palette.map(p => p.hex)
  const colorIndexMap = new Map(palette.map(p => [p.hex, p.colorIndex]))

  for (let y = 0; y < height; y++) {
    const row: (number | null)[] = []
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const r = data[idx]
      const g = data[idx + 1]
      const b = data[idx + 2]
      const a = data[idx + 3]

      // 跳过透明像素
      if (a < 128) {
        row.push(null)
        continue
      }

      const hex = rgbToHex(r, g, b)
      const { index } = findClosestColor(hex, paletteHexes, method)
      row.push(colorIndexMap.get(paletteHexes[index]) ?? index)
    }
    pixels.push(row)
  }

  return pixels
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

// 保持向后兼容的 findClosestColor 函数
function findClosestColorOld(rgb: { r: number; g: number; b: number }, colors: typeof artkalColors): number {
  let minDistance = Infinity
  let closestIndex = 0

  colors.forEach((color, index) => {
    const r = parseInt(color.hex.slice(1, 3), 16)
    const g = parseInt(color.hex.slice(3, 5), 16)
    const b = parseInt(color.hex.slice(5, 7), 16)
    
    const distance = rgbDistance(`#${rgb.r.toString(16).padStart(2,'0')}${rgb.g.toString(16).padStart(2,'0')}${rgb.b.toString(16).padStart(2,'0')}`, color.hex)
    
    if (distance < minDistance) {
      minDistance = distance
      closestIndex = index
    }
  })

  return closestIndex
}

function rgbDistance(hex1: string, hex2: string): number {
  const r1 = parseInt(hex1.slice(1, 3), 16)
  const g1 = parseInt(hex1.slice(3, 5), 16)
  const b1 = parseInt(hex1.slice(5, 7), 16)
  const r2 = parseInt(hex2.slice(1, 3), 16)
  const g2 = parseInt(hex2.slice(3, 5), 16)
  const b2 = parseInt(hex2.slice(5, 7), 16)
  
  return Math.sqrt(
    Math.pow(r1 - r2, 2) +
    Math.pow(g1 - g2, 2) +
    Math.pow(b1 - b2, 2)
  )
}
