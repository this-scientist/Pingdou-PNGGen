import { useState } from 'react'
import { SizePreset } from '../../types/anime'

interface SizeSelectorProps {
  presets: SizePreset[]
  width: number
  height: number
  onSizeChange: (width: number, height: number) => void
}

export default function SizeSelector({ presets, width, height, onSizeChange }: SizeSelectorProps) {
  const [keepRatio, setKeepRatio] = useState(true)
  const originalRatio = width / height

  const handleWidthChange = (newWidth: number) => {
    if (keepRatio) {
      onSizeChange(newWidth, Math.round(newWidth / originalRatio))
    } else {
      onSizeChange(newWidth, height)
    }
  }

  const handleHeightChange = (newHeight: number) => {
    if (keepRatio) {
      onSizeChange(Math.round(newHeight * originalRatio), newHeight)
    } else {
      onSizeChange(width, newHeight)
    }
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
        <span className="text-lg">📐</span> 输出尺寸
      </h3>
      
      {/* 预设按钮 */}
      <div className="flex gap-2">
        {presets.map((preset) => (
          <button
            key={preset.id}
            onClick={() => onSizeChange(preset.width, preset.height)}
            className={`
              px-4 py-2 rounded-xl text-sm font-medium transition-all
              ${width === preset.width && height === preset.height
                ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow'
                : 'bg-white text-gray-600 hover:bg-purple-50 shadow-sm'
              }
            `}
          >
            {preset.name}
          </button>
        ))}
      </div>

      {/* 自定义输入 */}
      <div className="flex items-center gap-4 bg-white rounded-xl p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">宽</span>
          <input
            type="number"
            value={width}
            onChange={(e) => handleWidthChange(Number(e.target.value))}
            className="w-20 px-3 py-2 border border-gray-200 rounded-lg text-center focus:outline-none focus:ring-2 focus:ring-pink-400"
            min={64}
            max={4096}
          />
          <span className="text-sm text-gray-600">px</span>
        </div>
        
        <span className="text-gray-400">×</span>
        
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">高</span>
          <input
            type="number"
            value={height}
            onChange={(e) => handleHeightChange(Number(e.target.value))}
            className="w-20 px-3 py-2 border border-gray-200 rounded-lg text-center focus:outline-none focus:ring-2 focus:ring-pink-400"
            min={64}
            max={4096}
          />
          <span className="text-sm text-gray-600">px</span>
        </div>

        <label className="flex items-center gap-2 ml-auto text-sm text-gray-600 cursor-pointer">
          <input
            type="checkbox"
            checked={keepRatio}
            onChange={(e) => setKeepRatio(e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-pink-500 focus:ring-pink-400"
          />
          保持比例
        </label>
      </div>
    </div>
  )
}
