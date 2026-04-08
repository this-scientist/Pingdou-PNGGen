import QualitySelector from './QualitySelector'
import ToolPalette from './ToolPalette'
import BrushSlider from './BrushSlider'
import ColorPalette from './ColorPalette'
import PaletteSelector from './PaletteSelector'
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
  onPaletteChange: (paletteId: string) => void
  onHighlightChange: (colorId: string | null) => void
  onToggleShowIds: () => void
}

export default function Sidebar({
  qualityLevels,
  qualityIndex,
  onQualityChange,
  state,
  onToolChange,
  onBrushSizeChange,
  onColorSelect,
  onPaletteChange,
  onHighlightChange,
  onToggleShowIds,
}: SidebarProps) {
  return (
    <aside className="w-80 bg-white border-l border-gray-200 overflow-y-auto">
      <div className="p-4">
        {/* 色卡选择器 */}
        <PaletteSelector
          state={state}
          onPaletteChange={onPaletteChange}
          onHighlightChange={onHighlightChange}
          onToggleShowIds={onToggleShowIds}
          pixels={state.pixels}
        />

        <div className="border-t pt-4 mb-4">
          <QualitySelector
            levels={qualityLevels}
            selectedIndex={qualityIndex}
            onSelect={onQualityChange}
            disabled={state.hasImage}
          />
        </div>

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
