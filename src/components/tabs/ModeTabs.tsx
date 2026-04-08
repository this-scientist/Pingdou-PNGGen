import { AppMode } from '../../types/anime'
import { Grid3X3, Sparkles } from 'lucide-react'

interface ModeTabsProps {
  activeMode: AppMode
  onModeChange: (mode: AppMode) => void
}

export default function ModeTabs({ activeMode, onModeChange }: ModeTabsProps) {
  const tabs = [
    { id: 'perler' as AppMode, label: '拼豆模式', icon: Grid3X3 },
    { id: 'anime' as AppMode, label: '萌宠动漫化', icon: Sparkles },
  ]

  return (
    <div className="flex gap-2 p-1 bg-pink-100 rounded-full">
      {tabs.map((tab) => {
        const Icon = tab.icon
        const isActive = activeMode === tab.id
        return (
          <button
            key={tab.id}
            onClick={() => onModeChange(tab.id)}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all
              ${isActive 
                ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md' 
                : 'text-gray-600 hover:text-pink-600 hover:bg-white/50'
              }
            `}
          >
            <Icon className="w-4 h-4" />
            <span>{tab.label}</span>
          </button>
        )
      })}
    </div>
  )
}
