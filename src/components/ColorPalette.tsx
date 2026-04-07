import { useState } from 'react'
import { artkalColors, colorSeries, getColorsBySeries } from '../data/artkalColors'
import { ColorEntry } from '../types'

interface ColorPaletteProps {
  selectedIndex: number | null
  onSelect: (index: number) => void
}

export default function ColorPalette({ selectedIndex, onSelect }: ColorPaletteProps) {
  const [activeSeries, setActiveSeries] = useState('A')
  const [searchTerm, setSearchTerm] = useState('')
  
  const colors = getColorsBySeries(activeSeries)
  const selectedColor = selectedIndex !== null ? artkalColors[selectedIndex] : null

  const filteredColors = searchTerm
    ? artkalColors.filter(c => 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.id.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : colors

  return (
    <div className="mb-4">
      <h3 className="text-sm font-medium text-gray-700 mb-2">Artkal 色板库</h3>
      
      {/* 当前选中颜色 */}
      {selectedColor && (
        <div className="flex items-center gap-2 mb-3 p-2 bg-gray-50 rounded-lg">
          <div 
            className="w-8 h-8 rounded border-2 border-gray-300 shadow-inner"
            style={{ backgroundColor: selectedColor.hex }}
          />
          <div>
            <p className="text-sm font-medium">{selectedColor.name}</p>
            <p className="text-xs text-gray-500">{selectedColor.id}</p>
          </div>
        </div>
      )}

      {/* 搜索框 */}
      <input
        type="text"
        placeholder="搜索颜色..."
        value={searchTerm}
        onChange={e => setSearchTerm(e.target.value)}
        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {/* 系列标签 */}
      {!searchTerm && (
        <div className="flex flex-wrap gap-1 mb-3">
          {colorSeries.map(series => (
            <button
              key={series}
              onClick={() => setActiveSeries(series)}
              className={`
                w-8 h-8 rounded text-sm font-bold transition-colors
                ${activeSeries === series
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }
              `}
            >
              {series}
            </button>
          ))}
        </div>
      )}

      {/* 颜色网格 */}
      <div className="grid grid-cols-6 gap-1.5 max-h-64 overflow-y-auto p-1">
        {filteredColors.map(color => {
          const globalIndex = artkalColors.indexOf(color)
          return (
            <button
              key={color.id}
              onClick={() => onSelect(globalIndex)}
              title={`${color.name} (${color.id})`}
              className={`
                w-full aspect-square rounded-md border-2 transition-all hover:scale-110
                ${selectedIndex === globalIndex
                  ? 'border-blue-500 ring-2 ring-blue-300'
                  : 'border-gray-200'
                }
              `}
              style={{ backgroundColor: color.hex }}
            />
          )
        })}
      </div>
    </div>
  )
}
