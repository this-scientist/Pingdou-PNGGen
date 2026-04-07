import QualitySelector from './QualitySelector'
import ToolPalette from './ToolPalette'
import BrushSlider from './BrushSlider'
import ColorPalette from './ColorPalette'
import StatsPanel from './StatsPanel'
import { QualityLevel, ProjectState, Tool } from '../types'

interface SidebarProps {
  qualityLevels: QualityLevel[]
  qualityIndex: number
  onQualityChange: (index: number) => void
  state: ProjectState
  onToolChange: (tool: Tool) => void
  onBrushSizeChange: (size: number) => void
  onColorSelect: (index: number) => void
}

export default function Sidebar({
  qualityLevels,
  qualityIndex,
  onQualityChange,
  state,
  onToolChange,
  onBrushSizeChange,
  onColorSelect,
}: SidebarProps) {
  return (
    <aside className="w-80 bg-white border-l border-gray-200 overflow-y-auto">
      <div className="p-4">
        <QualitySelector
          levels={qualityLevels}
          selectedIndex={qualityIndex}
          onSelect={onQualityChange}
          disabled={state.hasImage}
        />

        <ToolPalette
          selectedTool={state.selectedTool}
          onSelect={onToolChange}
        />

        <BrushSlider
          value={state.brushSize}
          onChange={onBrushSizeChange}
          disabled={!state.hasImage || state.selectedTool === 'picker'}
        />

        <ColorPalette
          selectedIndex={state.selectedColorIndex}
          onSelect={onColorSelect}
        />

        <div className="border-t pt-4">
          <StatsPanel state={state} />
        </div>
      </div>
    </aside>
  )
}
