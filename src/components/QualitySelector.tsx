import { QualityLevel } from '../types'

interface QualitySelectorProps {
  levels: QualityLevel[]
  selectedIndex: number
  onSelect: (index: number) => void
  disabled?: boolean
}

export default function QualitySelector({ levels, selectedIndex, onSelect, disabled }: QualitySelectorProps) {
  return (
    <div className="mb-4">
      <h3 className="text-sm font-medium text-gray-700 mb-2">清晰度</h3>
      <div className="grid grid-cols-2 gap-2">
        {levels.map((level, index) => (
          <button
            key={level.label}
            onClick={() => onSelect(index)}
            disabled={disabled}
            className={`
              px-3 py-2 rounded-lg text-sm font-medium transition-colors
              ${selectedIndex === index
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            {level.label}
            <span className="block text-xs opacity-75">{level.size}×{level.size}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
