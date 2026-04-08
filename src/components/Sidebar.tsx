import { ReactNode } from 'react'
import QualitySelector from './QualitySelector'
import ToolPalette from './ToolPalette'
import BrushSlider from './BrushSlider'
import ColorPalette from './ColorPalette'
import PaletteSelector from './PaletteSelector'
import StatsPanel from './StatsPanel'
import { QualityLevel, ProjectState, Tool } from '../types'
import { ChevronDown, ChevronUp } from 'lucide-react'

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
  showSettings?: boolean
  onShowSettingsChange?: (show: boolean) => void
  imageSettings?: ReactNode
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
  showSettings = true,
  onShowSettingsChange,
  imageSettings,
}: SidebarProps) {
  return (
    <aside className="w-80 bg-white border-l border-gray-200 overflow-y-auto">
      <div className="p-4">
        {/* 图像处理设置 */}
        {onShowSettingsChange && imageSettings && (
          <div className="mb-4">
            <button
              onClick={() => onShowSettingsChange(!showSettings)}
              className="w-full flex items-center justify-between text-sm font-medium text-gray-700 mb-2 hover:text-gray-900"
            >
              <span>⚙️ 高级设置</span>
              {showSettings ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showSettings && imageSettings}
          </div>
        )}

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
