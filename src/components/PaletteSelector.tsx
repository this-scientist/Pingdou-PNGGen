import { useState, useMemo } from 'react'
import { ChevronDown, Check, Palette, Sparkles } from 'lucide-react'
import { colorPalettes } from '../data/colorPalettes'
import { artkalColors } from '../data/artkalColors'
import { ProjectState } from '../types'

interface PaletteSelectorProps {
  state: ProjectState
  onPaletteChange: (paletteId: string) => void
  onRemoveScatteredColors: (colorIndices: number[]) => void
  pixels: (number | null)[][]
}

const SCATTER_THRESHOLDS = [4, 8, 12, 16, 20]

export default function PaletteSelector({
  state,
  onPaletteChange,
  onRemoveScatteredColors,
  pixels,
}: PaletteSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedColorIndices, setSelectedColorIndices] = useState<Set<number>>(new Set())
  const [threshold, setThreshold] = useState<number | null>(null)
  
  const currentPalette = colorPalettes.find(p => p.id === state.colorPaletteId) || colorPalettes[0]
  
  // 统计颜色使用情况（按数量降序）
  const colorStats = useMemo(() => {
    const counts: Record<number, number> = {}
    pixels.forEach(row => {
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
  }, [pixels])

  // 根据阈值筛选颜色
  const filteredStats = threshold !== null 
    ? colorStats.filter(item => item.count <= threshold)
    : colorStats

  // 全选状态
  const allSelected = filteredStats.length > 0 && filteredStats.every(item => selectedColorIndices.has(item.colorIndex))
  const someSelected = filteredStats.some(item => selectedColorIndices.has(item.colorIndex))

  // 切换杂色选中状态
  const handleToggleSelect = (colorIndex: number) => {
    const newSet = new Set(selectedColorIndices)
    if (newSet.has(colorIndex)) {
      newSet.delete(colorIndex)
    } else {
      newSet.add(colorIndex)
    }
    setSelectedColorIndices(newSet)
  }

  // 全选/取消全选
  const handleSelectAll = () => {
    if (allSelected) {
      const newSet = new Set(selectedColorIndices)
      filteredStats.forEach(item => newSet.delete(item.colorIndex))
      setSelectedColorIndices(newSet)
    } else {
      const newSet = new Set(selectedColorIndices)
      filteredStats.forEach(item => newSet.add(item.colorIndex))
      setSelectedColorIndices(newSet)
    }
  }

  // 快速筛选阈值
  const handleSetThreshold = (t: number | null) => {
    setThreshold(t)
    // 自动选中符合阈值的所有颜色
    const newSet = new Set<number>()
    colorStats.forEach(item => {
      if (t === null || item.count <= t) {
        newSet.add(item.colorIndex)
      }
    })
    setSelectedColorIndices(newSet)
  }

  return (
    <div className="mb-4">
      {/* 色卡选择器 */}
      <div className="relative mb-3">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between px-4 py-3 bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl border border-pink-200 hover:border-pink-400 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Palette className="w-5 h-5 text-pink-500" />
            <div className="text-left">
              <div className="font-medium text-gray-800">{currentPalette.name}</div>
              <div className="text-xs text-gray-500">{currentPalette.colorCount} 色</div>
            </div>
          </div>
          <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
        
        {isOpen && (
          <div className="absolute z-10 top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            {colorPalettes.map(palette => (
              <button
                key={palette.id}
                onClick={() => {
                  onPaletteChange(palette.id)
                  setIsOpen(false)
                }}
                className={`w-full flex items-center justify-between px-4 py-3 hover:bg-pink-50 transition-colors ${
                  palette.id === state.colorPaletteId ? 'bg-pink-50' : ''
                }`}
              >
                <div>
                  <div className="font-medium text-gray-800">{palette.name}</div>
                  <div className="text-xs text-gray-500">{palette.brand}</div>
                </div>
                {palette.id === state.colorPaletteId && (
                  <Check className="w-5 h-5 text-pink-500" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 杂色删除 - 多选 */}
      {colorStats.length > 0 && (
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-3">
          <div className="flex justify-between items-center mb-2">
            <h4 className="text-sm font-medium text-gray-700">杂色删除</h4>
            <span className="text-xs text-pink-500">{selectedColorIndices.size} 已选</span>
          </div>

          {/* 快速筛选按钮 */}
          <div className="flex flex-wrap gap-1 mb-2">
            <button
              onClick={() => handleSetThreshold(null)}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                threshold === null ? 'bg-pink-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              全部
            </button>
            {SCATTER_THRESHOLDS.map(t => (
              <button
                key={t}
                onClick={() => handleSetThreshold(t)}
                className={`px-2 py-1 text-xs rounded transition-colors ${
                  threshold === t ? 'bg-pink-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                ≤{t}
              </button>
            ))}
          </div>
          
          <div className="max-h-32 overflow-y-auto">
            <table className="w-full text-xs">
              <tbody>
                {/* 全选行 */}
                <tr 
                  onClick={handleSelectAll}
                  className={`cursor-pointer border-b border-gray-200 bg-gray-100 transition-colors`}
                >
                  <td className="py-1.5 pl-1">
                    <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                      allSelected ? 'bg-pink-500 border-pink-500' : 'border-gray-400'
                    }`}>
                      {allSelected && <Check className="w-3 h-3 text-white" />}
                      {someSelected && !allSelected && <div className="w-2 h-2 bg-white rounded-sm" />}
                    </div>
                  </td>
                  <td className="py-1.5 font-medium text-gray-700">全选</td>
                  <td className="py-1.5 text-right pr-1 text-gray-500">
                    {filteredStats.length} / {colorStats.length}
                  </td>
                </tr>
                {filteredStats.map(({ color, count, colorIndex }) => {
                  const isSelected = selectedColorIndices.has(colorIndex)
                  return (
                    <tr 
                      key={color.id}
                      onClick={() => handleToggleSelect(colorIndex)}
                      className={`cursor-pointer border-b border-gray-100 transition-colors ${
                        isSelected ? 'bg-pink-100' : 'hover:bg-gray-50'
                      }`}
                    >
                      <td className="py-1 pl-1">
                        <div className={`w-4 h-4 rounded border ${isSelected ? 'ring-2 ring-pink-500' : 'border-gray-200'}`}
                             style={{ backgroundColor: color.hex }} />
                      </td>
                      <td className="py-1">
                        <span className="text-gray-700">{color.id}</span>
                      </td>
                      <td className="py-1 text-right pr-1">
                        <span className={`font-medium ${isSelected ? 'text-pink-600' : 'text-gray-600'}`}>
                          {count}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* 一键去除杂色按钮 */}
          {selectedColorIndices.size > 0 && (
            <button
              onClick={() => {
                onRemoveScatteredColors(Array.from(selectedColorIndices))
                setSelectedColorIndices(new Set())
                setThreshold(null)
              }}
              className="w-full mt-2 flex items-center justify-center gap-2 px-3 py-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-lg hover:from-pink-600 hover:to-purple-600 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium">一键去除 ({selectedColorIndices.size}色)</span>
            </button>
          )}
        </div>
      )}

      {colorStats.length === 0 && (
        <div className="text-center text-gray-400 py-4 bg-gray-50 rounded-xl">
          上传图片后显示颜色
        </div>
      )}
    </div>
  )
}
