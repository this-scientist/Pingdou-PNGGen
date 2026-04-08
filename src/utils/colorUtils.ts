/**
 * 颜色处理工具
 * 包含多种颜色距离算法和抖动算法
 */

// ============== 颜色距离算法 ==============

/**
 * RGB 欧氏距离（当前使用，简单快速）
 */
export function rgbDistance(hex1: string, hex2: string): number {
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

/**
 * RGB 曼哈顿距离（比欧几里得更轻量）
 */
export function rgbManhattanDistance(hex1: string, hex2: string): number {
  const r1 = parseInt(hex1.slice(1, 3), 16)
  const g1 = parseInt(hex1.slice(3, 5), 16)
  const b1 = parseInt(hex1.slice(5, 7), 16)
  const r2 = parseInt(hex2.slice(1, 3), 16)
  const g2 = parseInt(hex2.slice(3, 5), 16)
  const b2 = parseInt(hex2.slice(5, 7), 16)
  
  return Math.abs(r1 - r2) + Math.abs(g1 - g2) + Math.abs(b1 - b2)
}

/**
 * CIE Lab 颜色空间转换
 */
function rgbToLab(hex: string): [number, number, number] {
  // RGB to XYZ
  let r = parseInt(hex.slice(1, 3), 16) / 255
  let g = parseInt(hex.slice(3, 5), 16) / 255
  let b = parseInt(hex.slice(5, 7), 16) / 255

  r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92
  g = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92
  b = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92

  r *= 100
  g *= 100
  b *= 100

  const x = r * 0.4124564 + g * 0.3575761 + b * 0.1804375
  const y = r * 0.2126729 + g * 0.7151522 + b * 0.0721750
  const z = r * 0.0193339 + g * 0.1191920 + b * 0.9503041

  // XYZ to Lab (D65 illuminant)
  const xn = 95.047
  const yn = 100.0
  const zn = 108.883

  const fx = x / xn > 0.008856 ? Math.pow(x / xn, 1/3) : (7.787 * x / xn) + 16/116
  const fy = y / yn > 0.008856 ? Math.pow(y / yn, 1/3) : (7.787 * y / yn) + 16/116
  const fz = z / zn > 0.008856 ? Math.pow(z / zn, 1/3) : (7.787 * z / zn) + 16/116

  const L = (116 * fy) - 16
  const a = 500 * (fx - fy)
  const b_lab = 200 * (fy - fz)

  return [L, a, b_lab]
}

/**
 * CIE76 Delta E（简化版 Lab 距离，比 RGB 准确很多）
 */
export function cie76Distance(hex1: string, hex2: string): number {
  const [L1, a1, b1] = rgbToLab(hex1)
  const [L2, a2, b2] = rgbToLab(hex2)
  
  return Math.sqrt(
    Math.pow(L1 - L2, 2) +
    Math.pow(a1 - a2, 2) +
    Math.pow(b1 - b2, 2)
  )
}

/**
 * CIEDE2000 Delta E（最准确，但计算复杂）
 * 简化实现版本
 */
export function ciede2000Distance(hex1: string, hex2: string): number {
  const [L1, a1, b1] = rgbToLab(hex1)
  const [L2, a2, b2] = rgbToLab(hex2)

  // 简化版 CIEDE2000
  const kL = 1, kC = 1, kH = 1
  const L_bar = (L1 + L2) / 2
  const C1 = Math.sqrt(a1 * a1 + b1 * b1)
  const C2 = Math.sqrt(a2 * a2 + b2 * b2)
  const C_bar = (C1 + C2) / 2
  const G = 0.5 * (1 - Math.sqrt(Math.pow(C_bar, 7) / (Math.pow(C_bar, 7) + Math.pow(25, 7))))

  const a1_prime = a1 * (1 + G)
  const a2_prime = a2 * (1 + G)

  const C1_prime = Math.sqrt(a1_prime * a1_prime + b1 * b1)
  const C2_prime = Math.sqrt(a2_prime * a2_prime + b2 * b2)
  const C_bar_prime = (C1_prime + C2_prime) / 2

  const h1_prime = Math.atan2(b1, a1_prime) * 180 / Math.PI
  const h1_prime_adj = h1_prime < 0 ? h1_prime + 360 : h1_prime
  const h2_prime = Math.atan2(b2, a2_prime) * 180 / Math.PI
  const h2_prime_adj = h2_prime < 0 ? h2_prime + 360 : h2_prime

  let delta_h_prime
  if (Math.abs(h2_prime_adj - h1_prime_adj) <= 180) {
    delta_h_prime = h2_prime_adj - h1_prime_adj
  } else if (h2_prime_adj - h1_prime_adj > 180) {
    delta_h_prime = h2_prime_adj - h1_prime_adj - 360
  } else {
    delta_h_prime = h2_prime_adj - h1_prime_adj + 360
  }

  const delta_L_prime = L2 - L1
  const delta_C_prime = C2_prime - C1_prime
  const delta_H_prime = 2 * Math.sqrt(C1_prime * C2_prime) * Math.sin(delta_h_prime * Math.PI / 360)

  const L_bar_prime = L_bar
  const H_bar_prime = (Math.abs(h1_prime_adj - h2_prime_adj) > 180
    ? (h1_prime_adj + h2_prime_adj + 360) / 2
    : (h1_prime_adj + h2_prime_adj) / 2)

  const T = (1 
    - 0.17 * Math.cos((H_bar_prime - 30) * Math.PI / 180)
    + 0.24 * Math.cos(2 * H_bar_prime * Math.PI / 180)
    + 0.32 * Math.cos((3 * H_bar_prime + 6) * Math.PI / 180)
    - 0.20 * Math.cos((4 * H_bar_prime - 63) * Math.PI / 180))

  const SL = 1 + (0.015 * Math.pow(L_bar_prime - 50, 2)) / Math.sqrt(20 + Math.pow(L_bar_prime - 50, 2))
  const SC = 1 + 0.045 * C_bar_prime
  const SH = 1 + 0.015 * C_bar_prime * T

  const delta_theta = 30 * Math.exp(-Math.pow((H_bar_prime - 275) / 25, 2))

  const RC = 2 * Math.sqrt(Math.pow(C_bar_prime, 7) / (Math.pow(C_bar_prime, 7) + Math.pow(25, 7)))
  const RT = -RC * Math.sin(2 * delta_theta * Math.PI / 180)

  const delta_E = Math.sqrt(
    Math.pow(delta_L_prime / (kL * SL), 2) +
    Math.pow(delta_C_prime / (kC * SC), 2) +
    Math.pow(delta_H_prime / (kH * SH), 2) +
    RT * (delta_C_prime / (kC * SC)) * (delta_H_prime / (kH * SH))
  )

  return delta_E
}

// ============== 颜色匹配 ==============

export type ColorDistanceMethod = 'rgb' | 'manhattan' | 'cie76' | 'ciede2000'

export const colorDistanceMethods = [
  { id: 'rgb', name: 'RGB 欧氏距离', desc: '快速，简单' },
  { id: 'manhattan', name: 'RGB 曼哈顿距离', desc: '中等精度' },
  { id: 'cie76', name: 'CIE76 Lab', desc: '较好，平衡速度与精度' },
  { id: 'ciede2000', name: 'CIEDE2000', desc: '最准确，视觉一致性好' },
]

/**
 * 找到最接近的颜色
 */
export function findClosestColor(
  hex: string, 
  palette: string[], 
  method: ColorDistanceMethod = 'cie76'
): { index: number; distance: number } {
  let minDistance = Infinity
  let closestIndex = 0

  const distanceFunc = {
    rgb: rgbDistance,
    manhattan: rgbManhattanDistance,
    cie76: cie76Distance,
    ciede2000: ciede2000Distance,
  }[method]

  palette.forEach((paletteHex, index) => {
    const distance = distanceFunc(hex, paletteHex)
    if (distance < minDistance) {
      minDistance = distance
      closestIndex = index
    }
  })

  return { index: closestIndex, distance: minDistance }
}

// ============== 抖动算法 ==============

/**
 * Floyd-Steinberg 抖动
 * 经典误差扩散算法，产生自然平滑的效果
 */
export function floydSteinbergDither(
  imageData: Uint8ClampedArray,
  width: number,
  height: number,
  palette: string[],
  method: ColorDistanceMethod = 'cie76'
): number[][] {
  // 转换为浮点数组进行误差计算
  const pixels: number[][] = Array(height).fill(null).map(() => Array(width).fill(0))
  
  // 复制原始图像数据
  const original = new Float32Array(imageData.length)
  for (let i = 0; i < imageData.length; i++) {
    original[i] = imageData[i]
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const oldR = original[idx]
      const oldG = original[idx + 1]
      const oldB = original[idx + 2]
      const oldHex = rgbToHex(Math.round(oldR), Math.round(oldG), Math.round(oldB))

      // 找到最接近的颜色
      const { index, distance } = findClosestColor(oldHex, palette, method)
      pixels[y][x] = index
      const newHex = palette[index]

      // 计算误差
      const newR = parseInt(newHex.slice(1, 3), 16)
      const newG = parseInt(newHex.slice(3, 5), 16)
      const newB = parseInt(newHex.slice(5, 7), 16)
      
      const errR = oldR - newR
      const errG = oldG - newG
      const errB = oldB - newB

      // 扩散误差到相邻像素
      if (x + 1 < width) {
        const idx2 = idx + 4
        original[idx2] += errR * 7 / 16
        original[idx2 + 1] += errG * 7 / 16
        original[idx2 + 2] += errB * 7 / 16
      }
      if (y + 1 < height) {
        if (x > 0) {
          const idx3 = idx + width * 4 - 4
          original[idx3] += errR * 3 / 16
          original[idx3 + 1] += errG * 3 / 16
          original[idx3 + 2] += errB * 3 / 16
        }
        const idx4 = idx + width * 4
        original[idx4] += errR * 5 / 16
        original[idx4 + 1] += errG * 5 / 16
        original[idx4 + 2] += errB * 5 / 16
        if (x + 1 < width) {
          const idx5 = idx + width * 4 + 4
          original[idx5] += errR * 1 / 16
          original[idx5 + 1] += errG * 1 / 16
          original[idx5 + 2] += errB * 1 / 16
        }
      }
    }
  }

  return pixels
}

/**
 * Floyd-Steinberg 抖动（简化彩色版，针对拼豆优化）
 */
export function floydSteinbergColorDither(
  imageData: Uint8ClampedArray,
  width: number,
  height: number,
  palette: { hex: string; colorIndex: number }[],
  method: ColorDistanceMethod = 'cie76',
  blockSize: number = 1  // 每个像素的拼豆大小
): (number | null)[][] {
  const pixels: (number | null)[][] = Array(height).fill(null).map(() => Array(width).fill(null))
  const original = new Float32Array(imageData.length)
  
  for (let i = 0; i < imageData.length; i++) {
    original[i] = imageData[i]
  }

  const paletteHexes = palette.map(p => p.hex)
  const colorIndexMap = new Map(palette.map(p => [p.hex, p.colorIndex]))

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const oldR = Math.max(0, Math.min(255, original[idx]))
      const oldG = Math.max(0, Math.min(255, original[idx + 1]))
      const oldB = Math.max(0, Math.min(255, original[idx + 2]))
      const oldHex = rgbToHex(Math.round(oldR), Math.round(oldG), Math.round(oldB))

      const { index } = findClosestColor(oldHex, paletteHexes, method)
      const newHex = paletteHexes[index]
      
      pixels[y][x] = colorIndexMap.get(newHex) ?? index

      const newR = parseInt(newHex.slice(1, 3), 16)
      const newG = parseInt(newHex.slice(3, 5), 16)
      const newB = parseInt(newHex.slice(5, 7), 16)
      
      const errR = oldR - newR
      const errG = oldG - newG
      const errB = oldB - newB

      // Floyd-Steinberg 误差扩散模式
      //     * 7/16
      // 3/16 5/16 1/16
      diffuseError(original, width, height, x, y, errR, errG, errB, 1, 0, 7/16)
      diffuseError(original, width, height, x, y, errR, errG, errB, -1, 1, 3/16)
      diffuseError(original, width, height, x, y, errR, errG, errB, 0, 1, 5/16)
      diffuseError(original, width, height, x, y, errR, errG, errB, 1, 1, 1/16)
    }
  }

  return pixels
}

function diffuseError(
  original: Float32Array,
  width: number,
  height: number,
  x: number,
  y: number,
  errR: number,
  errG: number,
  errB: number,
  dx: number,
  dy: number,
  factor: number
) {
  const nx = x + dx
  const ny = y + dy
  if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
    const idx = (ny * width + nx) * 4
    original[idx] = Math.max(0, Math.min(255, original[idx] + errR * factor))
    original[idx + 1] = Math.max(0, Math.min(255, original[idx + 1] + errG * factor))
    original[idx + 2] = Math.max(0, Math.min(255, original[idx + 2] + errB * factor))
  }
}

/**
 * Atkinson 抖动（比 Floyd-Steinberg 更亮，杂色更少）
 */
export function atkinsonDither(
  imageData: Uint8ClampedArray,
  width: number,
  height: number,
  palette: { hex: string; colorIndex: number }[],
  method: ColorDistanceMethod = 'cie76'
): (number | null)[][] {
  const pixels: (number | null)[][] = Array(height).fill(null).map(() => Array(width).fill(null))
  const original = new Float32Array(imageData.length)
  
  for (let i = 0; i < imageData.length; i++) {
    original[i] = imageData[i]
  }

  const paletteHexes = palette.map(p => p.hex)
  const colorIndexMap = new Map(palette.map(p => [p.hex, p.colorIndex]))

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const oldR = Math.max(0, Math.min(255, original[idx]))
      const oldG = Math.max(0, Math.min(255, original[idx + 1]))
      const oldB = Math.max(0, Math.min(255, original[idx + 2]))
      const oldHex = rgbToHex(Math.round(oldR), Math.round(oldG), Math.round(oldB))

      const { index } = findClosestColor(oldHex, paletteHexes, method)
      const newHex = paletteHexes[index]
      
      pixels[y][x] = colorIndexMap.get(newHex) ?? index

      const newR = parseInt(newHex.slice(1, 3), 16)
      const newG = parseInt(newHex.slice(3, 5), 16)
      const newB = parseInt(newHex.slice(5, 7), 16)
      
      // 只扩散 1/8 的误差（Atkinson 特点：更亮）
      const errR = (oldR - newR) / 8
      const errG = (oldG - newG) / 8
      const errB = (oldB - newB) / 8

      // Atkinson 扩散模式
      diffuseError(original, width, height, x, y, errR, errG, errB, 1, 0, 1)
      diffuseError(original, width, height, x, y, errR, errG, errB, 2, 0, 1)
      diffuseError(original, width, height, x, y, errR, errG, errB, -1, 1, 1)
      diffuseError(original, width, height, x, y, errR, errG, errB, 0, 1, 1)
      diffuseError(original, width, height, x, y, errR, errG, errB, 1, 1, 1)
      diffuseError(original, width, height, x, y, errR, errG, errB, 0, 2, 1)
    }
  }

  return pixels
}

/**
 * 简化抖动：扫描线抖动（适合拼豆，效果接近 Floyd-Steinberg 但更快）
 */
export function scanlineDither(
  imageData: Uint8ClampedArray,
  width: number,
  height: number,
  palette: { hex: string; colorIndex: number }[],
  method: ColorDistanceMethod = 'cie76'
): (number | null)[][] {
  const pixels: (number | null)[][] = Array(height).fill(null).map(() => Array(width).fill(null))
  const original = new Float32Array(imageData.length)
  
  for (let i = 0; i < imageData.length; i++) {
    original[i] = imageData[i]
  }

  const paletteHexes = palette.map(p => p.hex)
  const colorIndexMap = new Map(palette.map(p => [p.hex, p.colorIndex]))

  for (let y = 0; y < height; y++) {
    // 奇偶行方向不同
    const leftToRight = y % 2 === 0
    const startX = leftToRight ? 0 : width - 1
    const endX = leftToRight ? width : -1
    const step = leftToRight ? 1 : -1

    for (let x = startX; x !== endX; x += step) {
      const idx = (y * width + x) * 4
      const oldR = Math.max(0, Math.min(255, original[idx]))
      const oldG = Math.max(0, Math.min(255, original[idx + 1]))
      const oldB = Math.max(0, Math.min(255, original[idx + 2]))
      const oldHex = rgbToHex(Math.round(oldR), Math.round(oldG), Math.round(oldB))

      const { index } = findClosestColor(oldHex, paletteHexes, method)
      const newHex = paletteHexes[index]
      
      pixels[y][x] = colorIndexMap.get(newHex) ?? index

      const newR = parseInt(newHex.slice(1, 3), 16)
      const newG = parseInt(newHex.slice(3, 5), 16)
      const newB = parseInt(newHex.slice(5, 7), 16)
      
      const errR = oldR - newR
      const errG = oldG - newG
      const errB = oldB - newB

      // 扫描线抖动：主要向前扩散
      if (leftToRight) {
        if (x + 1 < width) {
          diffuseError(original, width, height, x, y, errR, errG, errB, 1, 0, 7/8)
        }
        if (y + 1 < height) {
          diffuseError(original, width, height, x, y, errR, errG, errB, 0, 1, 1/8)
        }
      } else {
        if (x - 1 >= 0) {
          diffuseError(original, width, height, x, y, errR, errG, errB, -1, 0, 7/8)
        }
        if (y + 1 < height) {
          diffuseError(original, width, height, x, y, errR, errG, errB, 0, 1, 1/8)
        }
      }
    }
  }

  return pixels
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = Math.round(Math.max(0, Math.min(255, x))).toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }).join('')
}

// ============== 辅助函数 ==============

/**
 * 区域颜色合并（BFS）
 * 将相邻的相似颜色合并，减少杂色
 */
export function mergeSimilarColors(
  pixels: number[][],
  width: number,
  height: number,
  palette: string[],
  threshold: number = 20  // 合并阈值
): number[][] {
  const merged = pixels.map(row => [...row])
  const visited = Array(height).fill(null).map(() => Array(width).fill(false))
  const regionMap: Map<string, number> = new Map()

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (visited[y][x]) continue

      const colorIndex = pixels[y][x]
      if (colorIndex === null) continue

      // BFS 查找连通区域
      const region: [number, number][] = []
      const queue: [number, number][] = [[x, y]]
      const regionKey = `${x},${y}`

      while (queue.length > 0) {
        const [cx, cy] = queue.shift()!
        if (cx < 0 || cx >= width || cy < 0 || cy >= height) continue
        if (visited[cy][cx]) continue
        if (pixels[cy][cx] !== colorIndex) continue

        visited[cy][cx] = true
        region.push([cx, cy])
        regionMap.set(`${cx},${cy}`, region.length)

        queue.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1])
      }

      // 如果区域太小（杂色），尝试合并到相邻大区域
      if (region.length < 4) {  // 少于4个像素认为是杂色
        const neighbors = new Map<number, number>()  // colorIndex -> count
        region.forEach(([rx, ry]) => {
          [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx, dy]) => {
            const nx = rx + dx
            const ny = ry + dy
            if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
              const nColor = pixels[ny][nx]
              if (nColor !== null && nColor !== colorIndex) {
                neighbors.set(nColor, (neighbors.get(nColor) || 0) + 1)
              }
            }
          })
        })

        // 找到最大邻居
        let maxNeighbor = null
        let maxCount = 0
        neighbors.forEach((count, nColor) => {
          if (count > maxCount) {
            maxCount = count
            maxNeighbor = nColor
          }
        })

        // 如果邻居够多，合并
        if (maxNeighbor !== null && maxCount >= 2) {
          region.forEach(([rx, ry]) => {
            merged[ry][rx] = maxNeighbor
          })
        }
      }
    }
  }

  return merged
}

/**
 * 主导色提取
 * 对每个网格区域提取主导色，而非简单平均
 */
export function extractDominantColors(
  imageData: Uint8ClampedArray,
  gridX: number,
  gridY: number,
  gridSize: number,
  width: number
): string {
  const colorCounts: Map<string, number> = new Map()

  for (let dy = 0; dy < gridSize; dy++) {
    for (let dx = 0; dx < gridSize; dx++) {
      const px = gridX * gridSize + dx
      const py = gridY * gridSize + dy
      if (px >= width / gridSize || py >= imageData.length / (4 * width)) break

      const idx = (py * width + px) * 4
      const r = imageData[idx]
      const g = imageData[idx + 1]
      const b = imageData[idx + 2]
      
      // 简化：四舍五入到16级
      const key = `${Math.round(r/16)*16},${Math.round(g/16)*16},${Math.round(b/16)*16}`
      colorCounts.set(key, (colorCounts.get(key) || 0) + 1)
    }
  }

  // 找最频繁的颜色
  let maxCount = 0
  let dominant = '128,128,128'
  colorCounts.forEach((count, color) => {
    if (count > maxCount) {
      maxCount = count
      dominant = color
    }
  })

  const [r, g, b] = dominant.split(',').map(Number)
  return rgbToHex(r, g, b)
}
