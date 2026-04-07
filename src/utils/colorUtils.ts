// 将 hex 颜色转换为 RGB
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 0, g: 0, b: 0 }
}

// RGB 转 HEX
export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('')
}

// 计算欧几里得距离色差（简化版 CIE Delta E）
export function colorDistance(
  rgb1: { r: number; g: number; b: number },
  rgb2: { r: number; g: number; b: number }
): number {
  // 加权欧几里得距离（考虑人眼对不同颜色的敏感度）
  const rMean = (rgb1.r + rgb2.r) / 2
  const deltaR = rgb1.r - rgb2.r
  const deltaG = rgb1.g - rgb2.g
  const deltaB = rgb1.b - rgb2.b
  
  const weightR = 2 + rMean / 256
  const weightG = 4.0
  const weightB = 2 + (255 - rMean) / 256
  
  return Math.sqrt(weightR * deltaR * deltaR + weightG * deltaG * deltaG + weightB * deltaB * deltaB)
}

// 找到最近的 Artkal 颜色
export function findClosestColor(
  rgb: { r: number; g: number; b: number },
  colorList: { hex: string }[]
): number {
  let minDelta = Infinity
  let closestIndex = 0

  for (let i = 0; i < colorList.length; i++) {
    const targetRgb = hexToRgb(colorList[i].hex)
    const delta = colorDistance(rgb, targetRgb)
    if (delta < minDelta) {
      minDelta = delta
      closestIndex = i
    }
  }

  return closestIndex
}
