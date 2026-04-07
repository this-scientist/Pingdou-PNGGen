import { artkalColors } from '../data/artkalColors'
import { ProjectState } from '../types'

interface StatusBarProps {
  state: ProjectState
}

export default function StatusBar({ state }: StatusBarProps) {
  const totalBeads = state.pixels.flat().filter(p => p !== null).length
  const selectedColor = state.selectedColorIndex !== null 
    ? artkalColors[state.selectedColorIndex] 
    : null

  return (
    <footer className="h-8 bg-gray-100 border-t border-gray-200 flex items-center px-4 text-sm text-gray-600 gap-6">
      <div className="flex items-center gap-2">
        <span>工具:</span>
        <span className="font-medium">{state.selectedTool}</span>
      </div>
      
      <div className="flex items-center gap-2">
        <span>画笔:</span>
        <span className="font-medium">{state.brushSize}px</span>
      </div>

      {selectedColor && (
        <div className="flex items-center gap-2">
          <span>颜色:</span>
          <div 
            className="w-4 h-4 rounded border border-gray-300"
            style={{ backgroundColor: selectedColor.hex }}
          />
          <span className="font-medium">{selectedColor.name}</span>
        </div>
      )}

      <div className="flex-1" />

      <div className="flex items-center gap-2">
        <span>尺寸:</span>
        <span className="font-medium">{state.width} × {state.height}</span>
      </div>

      <div className="flex items-center gap-2">
        <span>拼豆数:</span>
        <span className="font-medium text-blue-600">{totalBeads.toLocaleString()}</span>
      </div>
    </footer>
  )
}
