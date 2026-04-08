import { ColorEntry } from '../types'

// 多品牌色卡配置
export interface ColorPalette {
  id: string
  name: string
  brand: string
  colorCount: number
  colors: ColorEntry[]
}

// Arckal 168色标准色卡 (当前项目使用)
import { artkalColors } from './artkalColors'

export const colorPalettes: ColorPalette[] = [
  {
    id: 'artkal-168',
    name: 'Artkal 168色',
    brand: 'Artkal',
    colorCount: 168,
    colors: artkalColors,
  },
  {
    id: 'mard-168',
    name: 'MARD 168色',
    brand: 'MARD',
    colorCount: 168,
    colors: generateMardColors(),
  },
  {
    id: 'cocodiy-144',
    name: 'COCO 144色',
    brand: 'COCO',
    colorCount: 144,
    colors: generateCOCOColors(),
  },
  {
    id: 'perler-100',
    name: 'Perler 100色',
    brand: 'Perler',
    colorCount: 100,
    colors: generatePerlerColors(),
  },
]

// MARD 色卡 (模拟数据，实际需要根据真实色卡补充)
function generateMardColors(): ColorEntry[] {
  const mardColors: ColorEntry[] = []
  const series = [
    { id: 'M', name: '红橙', colors: ['#FF0000', '#E60012', '#CC0000', '#FF3333', '#FF6666', '#FF9999', '#FFCCCC', '#800000', '#660000', '#4D0000'] },
    { id: 'O', name: '橙黄', colors: ['#FF6600', '#FF9900', '#FFCC00', '#FFE600', '#FFF000', '#FFFF00', '#CCFF00', '#99FF00', '#00FF00', '#00CC66'] },
    { id: 'Y', name: '黄绿', colors: ['#66FF66', '#33FF33', '#00FF00', '#00CC00', '#009900', '#006600', '#99FF66', '#66FF33', '#33CC00', '#339900'] },
    { id: 'G', name: '绿色', colors: ['#00CC33', '#00FF66', '#00CC66', '#009966', '#006633', '#00FF99', '#00CC99', '#009999', '#006666', '#00FFCC'] },
    { id: 'T', name: '蓝绿', colors: ['#00FFFF', '#00CCFF', '#0099FF', '#0066FF', '#0033FF', '#0000FF', '#0000CC', '#000099', '#000066', '#0033CC'] },
    { id: 'U', name: '蓝紫', colors: ['#3333FF', '#6633FF', '#6666FF', '#9999FF', '#CCCCFF', '#6600FF', '#9933FF', '#CC00FF', '#FF00FF', '#FF33CC'] },
    { id: 'V', name: '紫粉', colors: ['#FF00CC', '#FF33CC', '#FF00FF', '#CC00CC', '#9900CC', '#FF66CC', '#FF33FF', '#CC66FF', '#9966FF', '#FF66FF'] },
    { id: 'R', name: '红粉', colors: ['#FF0099', '#FF3399', '#FF6699', '#FF99CC', '#FFB3CC', '#CC0066', '#CC3399', '#CC6699', '#CC99CC', '#FFCCE6'] },
    { id: 'W', name: '黑白', colors: ['#FFFFFF', '#FFFFCC', '#FFFF99', '#FFFF66', '#FFFF33', '#FFFF00', '#FFCC00', '#FFCC33', '#FFCC66', '#FFCC99'] },
    { id: 'N', name: '中性', colors: ['#000000', '#1A1A1A', '#333333', '#4D4D4D', '#666666', '#808080', '#999999', '#B3B3B3', '#CCCCCC', '#E6E6E6'] },
  ]
  
  series.forEach((s) => {
    s.colors.forEach((hex, cIndex) => {
      mardColors.push({
        id: `${s.id}${String(cIndex + 1).padStart(2, '0')}`,
        name: '',
        hex,
        series: s.id,
      })
    })
  })
  
  return mardColors
}

// COCO 色卡 (模拟数据)
function generateCOCOColors(): ColorEntry[] {
  const cocoColors: ColorEntry[] = []
  const colors = [
    '#FF0000', '#FF3333', '#FF6666', '#CC0000', '#990000', '#660000', '#FF6633', '#FF9933', '#FFCC33', '#FFFF00',
    '#CCFF00', '#99FF00', '#66FF00', '#33FF00', '#00FF00', '#00CC66', '#00FF99', '#00FFFF', '#00CCFF', '#0099FF',
    '#0066FF', '#0033FF', '#0000FF', '#3300FF', '#6600FF', '#9900FF', '#CC00FF', '#FF00FF', '#FF33CC', '#FF3399',
    '#FF99CC', '#FFB3D9', '#FFCCFF', '#CC66CC', '#993399', '#660066', '#CC99FF', '#9966FF', '#6633FF', '#3300CC',
    '#FFFFFF', '#FFFFCC', '#FFFF99', '#FFFF66', '#FFFF33', '#FFFF00', '#FFCC00', '#FFCC33', '#FFCC66', '#FFCC99',
    '#CCFFCC', '#CCFF99', '#CCFF66', '#CCFF33', '#CCFF00', '#99FF66', '#66FF33', '#33FF00', '#00FF33', '#00FF66',
    '#00FFCC', '#00FFFF', '#00CCFF', '#0099FF', '#0066FF', '#0033FF', '#0000FF', '#3300FF', '#6600FF', '#9900FF',
    '#000000', '#1A1A1A', '#333333', '#4D4D4D', '#666666', '#808080', '#999999', '#B3B3B3', '#CCCCCC', '#E6E6E6',
    '#330000', '#660000', '#990000', '#CC0000', '#FF0000', '#330033', '#660066', '#990099', '#CC00CC', '#FF00FF',
    '#003300', '#006600', '#009900', '#00CC00', '#00FF00', '#003333', '#006666', '#009999', '#00CCCC', '#00FFFF',
    '#CC6666', '#CC9999', '#DDA0DD', '#EE82EE', '#DA70D6', '#BA55D3', '#9932CC', '#8B008B', '#800080', '#4B0082',
  ]
  
  colors.forEach((hex, i) => {
    cocoColors.push({
      id: `C${String(i + 1).padStart(3, '0')}`,
      name: '',
      hex,
      series: String.fromCharCode(65 + Math.floor(i / 20)),
    })
  })
  
  return cocoColors
}

// Perler 色卡 (模拟数据)
function generatePerlerColors(): ColorEntry[] {
  const perlerColors: ColorEntry[] = []
  const colors = [
    '#FFFFFF', '#F8F8F8', '#DDDDDD', '#AAAAAA', '#888888', '#555555', '#222222', '#000000',
    '#FFEEEE', '#FFCCCC', '#FF9999', '#FF6666', '#FF3333', '#FF0000', '#CC0000', '#990000',
    '#FFCC99', '#FFBB66', '#FFAA33', '#FF8800', '#FF6600', '#FF4400', '#CC4400', '#993300',
    '#FFFFCC', '#FFFF99', '#FFFF33', '#FFFF00', '#FFCC00', '#FF9900', '#FF6600', '#CC6600',
    '#CCFFCC', '#BBFF99', '#99FF66', '#66FF33', '#33FF00', '#00CC00', '#009900', '#006600',
    '#CCFFFF', '#99FFFF', '#66FFFF', '#00FFFF', '#00CCFF', '#0099FF', '#0066FF', '#0033FF',
    '#CCCCFF', '#9999FF', '#6666FF', '#3333FF', '#0000FF', '#0000CC', '#000099', '#000066',
    '#FFCCFF', '#FF99FF', '#FF66FF', '#FF33FF', '#FF00FF', '#CC00CC', '#990099', '#660066',
    '#FFB3D9', '#FF80C0', '#FF69B4', '#FF1493', '#DB7093', '#C71585', '#FF77FF', '#EE82EE',
    '#FFDAB9', '#FFDAB9', '#FFE4C4', '#FFE4B5', '#FFDEAD', '#DEB887', '#D2B48C', '#BC8F8F',
  ]
  
  colors.forEach((hex, i) => {
    perlerColors.push({
      id: `P${String(i + 1).padStart(3, '0')}`,
      name: '',
      hex,
      series: String.fromCharCode(65 + Math.floor(i / 16)),
    })
  })
  
  return perlerColors
}

// 辅助函数：根据 RGB 找最接近的颜色
export function findClosestColor(hex: string, palette: ColorEntry[]): ColorEntry {
  const r1 = parseInt(hex.slice(1, 3), 16)
  const g1 = parseInt(hex.slice(3, 5), 16)
  const b1 = parseInt(hex.slice(5, 7), 16)
  
  let closest = palette[0]
  let minDistance = Infinity
  
  palette.forEach(color => {
    const r2 = parseInt(color.hex.slice(1, 3), 16)
    const g2 = parseInt(color.hex.slice(3, 5), 16)
    const b2 = parseInt(color.hex.slice(5, 7), 16)
    
    const distance = Math.sqrt(
      Math.pow(r1 - r2, 2) +
      Math.pow(g1 - g2, 2) +
      Math.pow(b1 - b2, 2)
    )
    
    if (distance < minDistance) {
      minDistance = distance
      closest = color
    }
  })
  
  return closest
}

// 统计各颜色使用数量
export function countColors(pixels: (number | null)[][]): Map<string, number> {
  const counts = new Map<string, number>()
  
  pixels.forEach(row => {
    row.forEach(colorIndex => {
      if (colorIndex !== null && colorIndex !== undefined) {
        const colorId = artkalColors[colorIndex]?.id
        if (colorId) {
          counts.set(colorId, (counts.get(colorId) || 0) + 1)
        }
      }
    })
  })
  
  return counts
}
