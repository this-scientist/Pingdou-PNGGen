import { useMemo } from 'react'
import { artkalColors } from '../data/artkalColors'
import { ProjectState } from '../types'

interface StatsPanelProps {
  state: ProjectState
}

export default function StatsPanel({ state }: StatsPanelProps) {
  const stats = useMemo(() => {
    const counts: Record<number, number> = {}
    let total = 0

    state.pixels.forEach(row => {
      row.forEach(colorIndex => {
        if (colorIndex !== null) {
          counts[colorIndex] = (counts[colorIndex] || 0) + 1
          total++
        }
      })
    })

    const sorted = Object.entries(counts)
      .map(([index, count]) => ({
        color: artkalColors[parseInt(index)],
        count,
      }))
      .filter(item => item.color)
      .sort((a, b) => b.count - a.count)

    return { total, colorCount: sorted.length, breakdown: sorted }
  }, [state.pixels])

  if (!state.hasImage) {
    return (
      <div className="text-center text-gray-400 py-4">
        上传图片后显示统计
      </div>
    )
  }

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-700 mb-2">统计信息</h3>
      
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-blue-50 rounded-lg p-3 text-center">
          <p className="text-2xl font-bold text-blue-600">{stats.total.toLocaleString()}</p>
          <p className="text-xs text-gray-500">总拼豆数</p>
        </div>
        <div className="bg-green-50 rounded-lg p-3 text-center">
          <p className="text-2xl font-bold text-green-600">{stats.colorCount}</p>
          <p className="text-xs text-gray-500">使用颜色数</p>
        </div>
      </div>

      {stats.breakdown.length > 0 && (
        <div className="max-h-48 overflow-y-auto">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-white">
              <tr className="text-gray-500 border-b">
                <th className="text-left py-1">颜色</th>
                <th className="text-right py-1">数量</th>
              </tr>
            </thead>
            <tbody>
              {stats.breakdown.map(({ color, count }) => (
                <tr key={color.id} className="border-b border-gray-50">
                  <td className="py-1">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-4 h-4 rounded border border-gray-200"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span className="truncate">{color.name}</span>
                    </div>
                  </td>
                  <td className="text-right py-1 font-medium">{count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
