import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { AnimeStyle } from '../../types/anime'

interface StyleSelectorProps {
  styles: AnimeStyle[]
  selectedStyle: string
  onStyleChange: (styleId: string) => void
  onAddStyle?: (style: AnimeStyle) => void
}

export default function StyleSelector({ styles, selectedStyle, onStyleChange, onAddStyle }: StyleSelectorProps) {
  const [showModal, setShowModal] = useState(false)
  const [newStyle, setNewStyle] = useState({ name: '', icon: '🎭', prompt: '' })

  const handleAdd = () => {
    if (newStyle.name.trim() && newStyle.prompt.trim()) {
      const style: AnimeStyle = {
        id: `custom-${Date.now()}`,
        name: newStyle.name.trim(),
        icon: newStyle.icon,
        prompt: newStyle.prompt.trim(),
      }
      onAddStyle?.(style)
      setNewStyle({ name: '', icon: '🎭', prompt: '' })
      setShowModal(false)
    }
  }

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
          onClick={() => setShowModal(true)}
          className="flex-shrink-0 flex flex-col items-center gap-2 p-4 rounded-2xl border-2 border-dashed border-gray-300 text-gray-400 hover:border-pink-400 hover:text-pink-500 transition-all"
        >
          <Plus className="w-6 h-6" />
          <span className="text-sm whitespace-nowrap">添加模板</span>
        </button>
      </div>

      {/* 添加模板弹窗 */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-3xl p-6 w-[90%] max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-800">✨ 添加自定义模板</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">模板名称</label>
                <input
                  type="text"
                  value={newStyle.name}
                  onChange={e => setNewStyle({ ...newStyle, name: e.target.value })}
                  placeholder="例如：油画风"
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:border-pink-400 focus:ring-2 focus:ring-pink-100 outline-none"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">图标</label>
                <input
                  type="text"
                  value={newStyle.icon}
                  onChange={e => setNewStyle({ ...newStyle, icon: e.target.value })}
                  placeholder="选择一个 emoji"
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:border-pink-400 focus:ring-2 focus:ring-pink-100 outline-none"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">AI 提示词</label>
                <textarea
                  value={newStyle.prompt}
                  onChange={e => setNewStyle({ ...newStyle, prompt: e.target.value })}
                  placeholder="描述这个风格的特征..."
                  rows={3}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:border-pink-400 focus:ring-2 focus:ring-pink-100 outline-none resize-none"
                />
              </div>
              
              <button
                onClick={handleAdd}
                disabled={!newStyle.name.trim() || !newStyle.prompt.trim()}
                className="w-full py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                添加模板
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
