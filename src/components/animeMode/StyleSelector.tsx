import { Plus } from 'lucide-react'
import { AnimeStyle } from '../../types/anime'

interface StyleSelectorProps {
  styles: AnimeStyle[]
  selectedStyle: string
  onStyleChange: (styleId: string) => void
}

export default function StyleSelector({ styles, selectedStyle, onStyleChange }: StyleSelectorProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
        <span className="text-lg">🎨</span> 选择风格模板
      </h3>
      <div className="flex gap-3 overflow-x-auto pb-2">
        {styles.map((style) => (
          <button
            key={style.id}
            onClick={() => onStyleChange(style.id)}
            className={`
              flex-shrink-0 flex flex-col items-center gap-2 p-4 rounded-2xl transition-all
              ${selectedStyle === style.id 
                ? 'bg-gradient-to-br from-pink-500 to-rose-500 text-white shadow-lg scale-105' 
                : 'bg-white text-gray-700 hover:bg-pink-50 shadow hover:shadow-md'
              }
            `}
          >
            <span className="text-3xl">{style.icon}</span>
            <span className="text-sm font-medium whitespace-nowrap">{style.name}</span>
          </button>
        ))}
        {/* 添加自定义模板入口 */}
        <button
          className="flex-shrink-0 flex flex-col items-center gap-2 p-4 rounded-2xl border-2 border-dashed border-gray-300 text-gray-400 hover:border-pink-400 hover:text-pink-500 transition-all"
        >
          <Plus className="w-6 h-6" />
          <span className="text-sm whitespace-nowrap">添加模板</span>
        </button>
      </div>
    </div>
  )
}
