import { useRef, useEffect, useState, useCallback, useMemo } from 'react'
import { artkalColors } from '../data/artkalColors'
import { ProjectState } from '../types'

interface CanvasProps {
  state: ProjectState
  onPixelChange: (x: number, y: number, colorIndex: number | null) => void
  onHighlightChange: (colorId: string | null) => void
}

const CELL_SIZE = 14
const ID_FONT_SIZE = 7

export default function Canvas({ state, onPixelChange, onHighlightChange }: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null)

  // 统计画布中的颜色（按数量降序）
  const colorStats = useMemo(() => {
    const counts: Record<number, number> = {}
    state.pixels.forEach(row => {
      row.forEach(colorIndex => {
        if (colorIndex !== null) {
          counts[colorIndex] = (counts[colorIndex] || 0) + 1
        }
      })
    })
    return Object.entries(counts)
      .map(([index, count]) => ({
        color: artkalColors[parseInt(index)],
        count,
        colorIndex: parseInt(index),
      }))
      .filter(item => item.color)
      .sort((a, b) => b.count - a.count)
  }, [state.pixels])

  // 获取对比色（用于文字）
  const getContrastColor = (hex: string): string => {
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
    return luminance > 0.5 ? '#000000' : '#FFFFFF'
  }

  // 检查是否应该置灰
  const shouldGrayOut = useCallback((colorIndex: number | null): boolean => {
    if (!state.highlightedColorId) return false
    if (colorIndex === null || colorIndex === undefined) return true
    const color = artkalColors[colorIndex]
    return color?.id !== state.highlightedColorId
  }, [state.highlightedColorId])

  // 绘制画布
  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')!
    const { width, height, pixels, showColorIds, highlightedColorId } = state

    canvas.width = width * CELL_SIZE
    canvas.height = height * CELL_SIZE

    // 绘制背景（棋盘格表示透明）
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const isLight = (x + y) % 2 === 0
        ctx.fillStyle = isLight ? '#f0f0f0' : '#e0e0e0'
        ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE)
      }
    }

    // 绘制像素
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const colorIndex = pixels[y]?.[x]
        if (colorIndex !== null && colorIndex !== undefined) {
          const color = artkalColors[colorIndex]
          if (color) {
            // 判断是否应该置灰
            const isGrayed = shouldGrayOut(colorIndex)
            
            if (isGrayed) {
              // 置灰效果
              ctx.fillStyle = '#D1D5DB'
            } else if (highlightedColorId) {
              // 高亮模式：正常颜色 + 边框
              ctx.fillStyle = color.hex
              ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE)
              
              // 白色边框增强对比
              ctx.strokeStyle = 'rgba(255,255,255,0.5)'
              ctx.lineWidth = 1
              ctx.strokeRect(x * CELL_SIZE + 0.5, y * CELL_SIZE + 0.5, CELL_SIZE - 1, CELL_SIZE - 1)
              
              // 继续绘制色号（如果启用）
              if (showColorIds) {
                ctx.fillStyle = getContrastColor(color.hex)
                ctx.font = `${ID_FONT_SIZE}px Arial`
                ctx.textAlign = 'center'
                ctx.textBaseline = 'middle'
                ctx.fillText(color.id, x * CELL_SIZE + CELL_SIZE / 2, y * CELL_SIZE + CELL_SIZE / 2)
              }
              continue
            } else {
              ctx.fillStyle = color.hex
            }
            
            ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE)
            
            // 显示色号
            if (showColorIds) {
              ctx.fillStyle = getContrastColor(color.hex)
              ctx.font = `${ID_FONT_SIZE}px Arial`
              ctx.textAlign = 'center'
              ctx.textBaseline = 'middle'
              ctx.fillText(color.id, x * CELL_SIZE + CELL_SIZE / 2, y * CELL_SIZE + CELL_SIZE / 2)
            }
          }
        }
      }
    }

    // 绘制网格线
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)'
    ctx.lineWidth = 0.5
    for (let x = 0; x <= width; x++) {
      ctx.beginPath()
      ctx.moveTo(x * CELL_SIZE, 0)
      ctx.lineTo(x * CELL_SIZE, canvas.height)
      ctx.stroke()
    }
    for (let y = 0; y <= height; y++) {
      ctx.beginPath()
      ctx.moveTo(0, y * CELL_SIZE)
      ctx.lineTo(canvas.width, y * CELL_SIZE)
      ctx.stroke()
    }

    // 绘制悬停高亮
    if (hoverPos && hoverPos.x >= 0 && hoverPos.x < width && 
        hoverPos.y >= 0 && hoverPos.y < height) {
      ctx.strokeStyle = '#3B82F6'
      ctx.lineWidth = 2
      ctx.strokeRect(
        hoverPos.x * CELL_SIZE + 1,
        hoverPos.y * CELL_SIZE + 1,
        CELL_SIZE - 2,
        CELL_SIZE - 2
      )
      
      // 显示悬停位置的色号
      const hColorIndex = pixels[hoverPos.y]?.[hoverPos.x]
      if (hColorIndex !== null && hColorIndex !== undefined) {
        const hColor = artkalColors[hColorIndex]
        if (hColor) {
          ctx.fillStyle = 'rgba(0,0,0,0.8)'
          ctx.fillRect(hoverPos.x * CELL_SIZE + 2, hoverPos.y * CELL_SIZE - 18, 50, 16)
          ctx.fillStyle = '#fff'
          ctx.font = '11px Arial'
          ctx.textAlign = 'left'
          ctx.textBaseline = 'middle'
          ctx.fillText(`${hColor.id} ${hColor.name}`, hoverPos.x * CELL_SIZE + 6, hoverPos.y * CELL_SIZE - 10)
        }
      }
    }
  }, [state, hoverPos, shouldGrayOut])

  useEffect(() => {
    draw()
  }, [draw])

  // 获取鼠标位置对应的格子
  const getGridPos = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    const x = Math.floor((e.clientX - rect.left) * scaleX / CELL_SIZE)
    const y = Math.floor((e.clientY - rect.top) * scaleY / CELL_SIZE)
    return { x, y }
  }, [])

  // 填充连通区域
  const floodFill = useCallback((startX: number, startY: number, newColor: number | null) => {
    const targetColor = state.pixels[startY]?.[startX]
    if (targetColor === newColor) return

    const stack: [number, number][] = [[startX, startY]]
    const visited = new Set<string>()

    while (stack.length > 0) {
      const [x, y] = stack.pop()!
      const key = `${x},${y}`
      
      if (visited.has(key)) continue
      if (x < 0 || x >= state.width || y < 0 || y >= state.height) continue
      if (state.pixels[y][x] !== targetColor) continue

      visited.add(key)
      onPixelChange(x, y, newColor)

      stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1])
    }
  }, [state.pixels, state.width, state.height, onPixelChange])

  // 绘制笔画
  const paint = useCallback((x: number, y: number) => {
    if (!state.hasImage) return

    const { selectedTool, selectedColorIndex, brushSize } = state

    if (selectedTool === 'fill') {
      floodFill(x, y, selectedColorIndex)
      return
    }

    if (selectedTool === 'picker') {
      const colorIndex = state.pixels[y]?.[x]
      if (colorIndex !== null && colorIndex !== undefined) {
        onPixelChange(-1, -1, colorIndex)
      }
      return
    }

    const newColor = selectedTool === 'eraser' ? null : selectedColorIndex
    const halfBrush = Math.floor(brushSize / 2)

    for (let dy = -halfBrush; dy <= halfBrush; dy++) {
      for (let dx = -halfBrush; dx <= halfBrush; dx++) {
        const nx = x + dx
        const ny = y + dy
        if (nx >= 0 && nx < state.width && ny >= 0 && ny < state.height) {
          onPixelChange(nx, ny, newColor)
        }
      }
    }
  }, [state, onPixelChange, floodFill])

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const pos = getGridPos(e)
    if (!pos) return

    if (state.selectedTool === 'picker') {
      const colorIndex = state.pixels[pos.y]?.[pos.x]
      if (colorIndex !== null && colorIndex !== undefined) {
        onPixelChange(-1, -1, colorIndex)
      }
      return
    }

    setIsDrawing(true)
    paint(pos.x, pos.y)
  }, [getGridPos, state, paint, onPixelChange])

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const pos = getGridPos(e)
    if (!pos) return

    setHoverPos(pos)

    if (isDrawing) {
      paint(pos.x, pos.y)
    }
  }, [getGridPos, isDrawing, paint])

  const handleMouseUp = useCallback(() => {
    setIsDrawing(false)
  }, [])

  const handleMouseLeave = useCallback(() => {
    setHoverPos(null)
    setIsDrawing(false)
  }, [])

  if (!state.hasImage) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-100 px-4">
        <div className="bg-white rounded-2xl shadow-lg p-10 max-w-md w-full">
          <div className="text-center">
            <div className="w-20 h-20 mx-auto mb-4 bg-blue-50 rounded-full flex items-center justify-center">
              <svg className="w-10 h-10 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-medium text-gray-700 mb-2">上传图片开始转换</h3>
            <p className="text-gray-400 text-sm">支持 JPG、PNG、WebP 格式</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-gray-100">
      {/* 画布区域 */}
      <div className="flex-1 overflow-auto p-6 flex items-start justify-center">
        <div 
          className="bg-white shadow-xl rounded-xl overflow-hidden mt-4"
          style={{ padding: '12px' }}
        >
          <canvas
            ref={canvasRef}
            className="cursor-crosshair block"
            style={{ 
              imageRendering: 'pixelated',
              maxWidth: '100%',
              height: 'auto'
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseLeave}
          />
        </div>
      </div>

      {/* 颜色筛选横向滚动栏 */}
      {colorStats.length > 0 && (
        <div className="bg-white border-t border-gray-200 px-4 py-3">
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500 whitespace-nowrap">颜色筛选</span>
            <div className="flex-1 overflow-x-auto">
              <div className="flex gap-2 pb-1">
                {colorStats.map(({ color, count, colorIndex }) => {
                  const isHighlighted = state.highlightedColorId === color.id
                  return (
                    <button
                      key={color.id}
                      onClick={() => onHighlightChange(isHighlighted ? null : color.id)}
                      className={`flex-shrink-0 relative group rounded overflow-hidden transition-all hover:scale-110 ${
                        isHighlighted ? 'ring-2 ring-purple-500 ring-offset-2' : ''
                      }`}
                      title={`${color.name}: ${count}个`}
                    >
                      <div 
                        className="w-10 h-10"
                        style={{ backgroundColor: color.hex }}
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-[9px] text-center py-0.5">
                        {count}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
            {/* 清除筛选按钮 */}
            {state.highlightedColorId && (
              <button
                onClick={() => onHighlightChange(null)}
                className="flex-shrink-0 px-2 py-1 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
              >
                清除
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
