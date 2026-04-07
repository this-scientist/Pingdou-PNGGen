import { Pencil, Eraser, Pipette, PaintBucket } from 'lucide-react'
import { Tool } from '../types'

interface ToolPaletteProps {
  selectedTool: Tool
  onSelect: (tool: Tool) => void
}

const tools: { id: Tool; icon: React.ReactNode; label: string }[] = [
  { id: 'pen', icon: <Pencil className="w-5 h-5" />, label: '画笔' },
  { id: 'eraser', icon: <Eraser className="w-5 h-5" />, label: '橡皮' },
  { id: 'picker', icon: <Pipette className="w-5 h-5" />, label: '取色' },
  { id: 'fill', icon: <PaintBucket className="w-5 h-5" />, label: '填充' },
]

export default function ToolPalette({ selectedTool, onSelect }: ToolPaletteProps) {
  return (
    <div className="mb-4">
      <h3 className="text-sm font-medium text-gray-700 mb-2">工具</h3>
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
        {tools.map(tool => (
          <button
            key={tool.id}
            onClick={() => onSelect(tool.id)}
            title={tool.label}
            className={`
              flex-1 flex items-center justify-center py-2 rounded-md transition-colors
              ${selectedTool === tool.id
                ? 'bg-white text-blue-500 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
              }
            `}
          >
            {tool.icon}
          </button>
        ))}
      </div>
    </div>
  )
}
