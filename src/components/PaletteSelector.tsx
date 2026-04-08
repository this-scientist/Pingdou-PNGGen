import { useState } from 'react'
import { ChevronDown, Check, Palette, Eye, EyeOff, Filter } from 'lucide-react'
import { colorPalettes, countColors } from '../data/colorPalettes'
import { ProjectState } from '../types'

interface PaletteSelectorProps {
  state: ProjectState
  onPaletteChange: (paletteId: string) => void
  onHighlightChange: (colorId: string | null) => void
  onToggleShowIds: () => void
  pixels: (number | null)[][]
}

export default function PaletteSelector({
  state,
  onPaletteChange,
  onHighlightChange,
  onToggleShowIds,
  pixels,
}: PaletteSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [showFilter, setShowFilter] = useState(false)
  
  const currentPalette = colorPalettes.find(p => p.id === state.colorPaletteId) || colorPalettes[0]
  const colorCounts = countColors(pixels)
  
  // 获取当前图中使用的颜色
  const usedColors = Array.from(colorCounts.entries())
    .map(([colorId, count]) => {
      const color = currentPalette.colors.find(c => c.id === colorId)
      return color ? { ...color, count } : null
    })
    .filter(Boolean)
    .sort((a, b) => b!.count - a!.count)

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

      {/* 显示选项 */}
      <div className="flex gap-2 mb-3">
        <button
          onClick={onToggleShowIds}
          className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-colors ${
            state.showColorIds 
              ? 'bg-pink-500 text-white' 
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {state.showColorIds ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          <span className="text-sm">{state.showColorIds ? '隐藏色号' : '显示色号'}</span>
        </button>
        
        <button
          onClick={() => {
            if (state.highlightedColorId) {
              // 取消筛选
              onHighlightChange(null)
            }
            setShowFilter(!showFilter)
          }}
          className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-colors ${
            state.highlightedColorId 
              ? 'bg-purple-500 text-white' 
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <Filter className="w-4 h-4" />
          <span className="text-sm">{state.highlightedColorId ? '取消筛选' : '颜色筛选'}</span>
        </button>
      </div>

      {/* 颜色筛选面板 */}
      {showFilter && (
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 mb-3">
          <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
            <span>🎯</span> 选择颜色高亮筛选
          </h4>
          <p className="text-xs text-gray-500 mb-3">点击颜色块，其他使用该颜色的位置将被置灰</p>
          
          <div className="grid grid-cols-6 gap-2 max-h-48 overflow-y-auto">
            {usedColors.map(color => color && (
              <button
                key={color.id}
                onClick={() => {
                  onHighlightChange(state.highlightedColorId === color.id ? null : color.id)
                }}
                className={`relative group rounded-lg overflow-hidden transition-transform hover:scale-110 ${
                  state.highlightedColorId === color.id ? 'ring-2 ring-purple-500 ring-offset-2' : ''
                }`}
              >
                <div 
                  className="w-full aspect-square"
                  style={{ backgroundColor: color.hex }}
                />
                <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[8px] text-center py-0.5">
                  {color.id}
                </div>
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-[10px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  {color.count}个
                </div>
              </button>
            ))}
          </div>
          
          {usedColors.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-4">
              上传图片后显示使用颜色
            </p>
          )}
        </div>
      )}

      {/* 颜色统计 */}
      {usedColors.length > 0 && (
        <div className="bg-gray-50 rounded-xl p-3">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">使用颜色</span>
            <span className="text-sm font-medium text-pink-600">{usedColors.length} 种</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {usedColors.slice(0, 12).map(color => color && (
              <div 
                key={color.id}
                className="w-6 h-6 rounded border border-gray-200"
                style={{ backgroundColor: color.hex }}
                title={`${color.id}: ${color.count}个`}
              />
            ))}
            {usedColors.length > 12 && (
              <div className="w-6 h-6 rounded border border-gray-200 bg-gray-200 flex items-center justify-center text-[10px] text-gray-500">
                +{usedColors.length - 12}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
