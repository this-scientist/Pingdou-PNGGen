import { Settings, Palette, Sparkles, Layers } from 'lucide-react'
import { colorDistanceMethods, ColorDistanceMethod } from '../utils/colorUtils'
import { ditherMethods, DitherMethod } from '../hooks/useImageProcessor'

interface ImageSettingsProps {
  colorMethod: ColorDistanceMethod
  ditherMethod: DitherMethod
  mergeColors: boolean
  onColorMethodChange: (method: ColorDistanceMethod) => void
  onDitherMethodChange: (method: DitherMethod) => void
  onMergeColorsChange: (enabled: boolean) => void
}

export default function ImageSettings({
  colorMethod,
  ditherMethod,
  mergeColors,
  onColorMethodChange,
  onDitherMethodChange,
  onMergeColorsChange,
}: ImageSettingsProps) {
  return (
    <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-4 mb-4">
      <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-3">
        <Settings className="w-4 h-4" />
        图像处理设置
      </h3>

      {/* 颜色距离算法 */}
      <div className="mb-4">
        <label className="text-xs text-gray-500 flex items-center gap-1 mb-2">
          <Palette className="w-3 h-3" />
          颜色匹配算法
        </label>
        <select
          value={colorMethod}
          onChange={(e) => onColorMethodChange(e.target.value as ColorDistanceMethod)}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm focus:ring-2 focus:ring-blue-200 outline-none"
        >
          {colorDistanceMethods.map((method) => (
            <option key={method.id} value={method.id}>
              {method.name} - {method.desc}
            </option>
          ))}
        </select>
      </div>

      {/* 抖动算法 */}
      <div className="mb-4">
        <label className="text-xs text-gray-500 flex items-center gap-1 mb-2">
          <Sparkles className="w-3 h-3" />
          抖动效果
        </label>
        <div className="grid grid-cols-2 gap-2">
          {ditherMethods.map((method) => (
            <button
              key={method.id}
              onClick={() => onDitherMethodChange(method.id as DitherMethod)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                ditherMethod === method.id
                  ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md'
                  : 'bg-white text-gray-600 hover:bg-pink-50 border border-gray-200'
              }`}
            >
              <div className="font-medium">{method.name}</div>
              <div className={`text-[10px] mt-0.5 ${
                ditherMethod === method.id ? 'text-white/80' : 'text-gray-400'
              }`}>
                {method.desc}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 杂色合并 */}
      <div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={mergeColors}
            onChange={(e) => onMergeColorsChange(e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-pink-500 focus:ring-pink-200"
          />
          <span className="text-xs text-gray-600 flex items-center gap-1">
            <Layers className="w-3 h-3" />
            智能合并杂色
          </span>
        </label>
        <p className="text-[10px] text-gray-400 mt-1 ml-6">
          自动将分散的小色块合并到相邻主色
        </p>
      </div>
    </div>
  )
}
