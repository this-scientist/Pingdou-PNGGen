import { useState, useCallback, useRef } from 'react'
import Toolbar from './components/Toolbar'
import Canvas from './components/Canvas'
import Sidebar from './components/Sidebar'
import StatusBar from './components/StatusBar'
import ExportModal from './components/ExportModal'
import ImageSettings from './components/ImageSettings'
import AnimeMode from './components/animeMode/AnimeMode'
import { useImageProcessor, DitherMethod, ColorDistanceMethod } from './hooks/useImageProcessor'
import { useExport } from './hooks/useExport'
import { Tool, ProjectState, AppMode } from './types'
import { artkalColors } from './data/artkalColors'

const QUALITY_LEVELS = [
  { label: '低', size: 32 },
  { label: '中', size: 64 },
  { label: '高', size: 96 },
  { label: '超高', size: 128 },
]

function App() {
  const [appMode, setAppMode] = useState<AppMode>('perler')
  const [state, setState] = useState<ProjectState>({
    width: 32,
    height: 32,
    pixels: Array(32).fill(null).map(() => Array(32).fill(null)),
    selectedTool: 'pen',
    brushSize: 1,
    selectedColorIndex: null,
    hasImage: false,
    colorPaletteId: 'artkal-168',
    highlightedColorId: null,
    showColorIds: false,
  })

  const [qualityIndex, setQualityIndex] = useState(0)
  const [showExportModal, setShowExportModal] = useState(false)
  const [showSettings, setShowSettings] = useState(true)
  
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { processImage, options, updateOptions } = useImageProcessor()
  const { exportPDF } = useExport()

  const handleImageUpload = useCallback((imageData: ImageData) => {
    const size = QUALITY_LEVELS[qualityIndex].size
    const pixels = processImage(imageData, size)
    
    setState(prev => ({
      ...prev,
      width: size,
      height: size,
      pixels,
      hasImage: true,
    }))
  }, [qualityIndex, processImage])

  const handlePixelChange = useCallback((x: number, y: number, colorIndex: number | null) => {
    if (x === -1 && y === -1 && colorIndex !== null) {
      setState(prev => ({
        ...prev,
        selectedColorIndex: colorIndex,
        selectedTool: 'pen',
      }))
      return
    }

    setState(prev => {
      const newPixels = prev.pixels.map(row => [...row])
      if (y >= 0 && y < prev.height && x >= 0 && x < prev.width) {
        newPixels[y][x] = colorIndex
      }
      return { ...prev, pixels: newPixels }
    })
  }, [])

  const handleToolChange = useCallback((tool: Tool) => {
    setState(prev => ({ ...prev, selectedTool: tool }))
  }, [])

  const handleBrushSizeChange = useCallback((size: number) => {
    setState(prev => ({ ...prev, brushSize: size }))
  }, [])

  const handleColorSelect = useCallback((colorIndex: number) => {
    setState(prev => ({ ...prev, selectedColorIndex: colorIndex }))
  }, [])

  const handlePaletteChange = useCallback((paletteId: string) => {
    setState(prev => ({ ...prev, colorPaletteId: paletteId }))
  }, [])

  const handleHighlightChange = useCallback((colorId: string | null) => {
    setState(prev => ({ ...prev, highlightedColorId: colorId }))
  }, [])

  const handleToggleShowIds = useCallback(() => {
    setState(prev => ({ ...prev, showColorIds: !prev.showColorIds }))
  }, [])

  const handleQualityChange = useCallback((index: number) => {
    setQualityIndex(index)
  }, [])

  const handleReset = useCallback(() => {
    setState(prev => ({
      ...prev,
      pixels: Array(prev.height).fill(null).map(() => Array(prev.width).fill(null)),
      hasImage: false,
      highlightedColorId: null,
    }))
  }, [])

  const handleExportPNG = useCallback(() => {
    const tempCanvas = document.createElement('canvas')
    const cellSize = 12
    tempCanvas.width = state.width * cellSize
    tempCanvas.height = state.height * cellSize
    const ctx = tempCanvas.getContext('2d')!
    
    for (let y = 0; y < state.height; y++) {
      for (let x = 0; x < state.width; x++) {
        const colorIndex = state.pixels[y]?.[x]
        if (colorIndex !== null) {
          ctx.fillStyle = artkalColors[colorIndex]?.hex || '#ff00ff'
          ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize)
        }
      }
    }
    
    const link = document.createElement('a')
    link.download = `perler-${state.width}x${state.height}.png`
    link.href = tempCanvas.toDataURL('image/png')
    link.click()
  }, [state])

  const handleExportPDF = useCallback(() => {
    exportPDF(state.pixels, state.width, state.height)
  }, [state, exportPDF])

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-pink-50 via-white to-purple-50">
      <Toolbar
        onImageUpload={handleImageUpload}
        onReset={handleReset}
        onExportPNG={() => setShowExportModal(true)}
        onExportPDF={() => setShowExportModal(true)}
        activeMode={appMode}
        onModeChange={setAppMode}
      />
      
      {appMode === 'anime' ? (
        <AnimeMode />
      ) : (
        <>
          <div className="flex-1 flex overflow-hidden">
            <Canvas
              state={state}
              onPixelChange={handlePixelChange}
            />
            <Sidebar
              qualityLevels={QUALITY_LEVELS}
              qualityIndex={qualityIndex}
              onQualityChange={handleQualityChange}
              state={state}
              onToolChange={handleToolChange}
              onBrushSizeChange={handleBrushSizeChange}
              onColorSelect={handleColorSelect}
              onPaletteChange={handlePaletteChange}
              onHighlightChange={handleHighlightChange}
              onToggleShowIds={handleToggleShowIds}
              onShowSettingsChange={setShowSettings}
              showSettings={showSettings}
              imageSettings={
                <ImageSettings
                  colorMethod={options.colorMethod}
                  ditherMethod={options.ditherMethod}
                  mergeColors={options.mergeColors ?? true}
                  onColorMethodChange={(method) => updateOptions({ colorMethod: method })}
                  onDitherMethodChange={(method) => updateOptions({ ditherMethod: method })}
                  onMergeColorsChange={(enabled) => updateOptions({ mergeColors: enabled })}
                />
              }
            />
          </div>
          <StatusBar state={state} />
        </>
      )}
      
      <ExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        onExportPNG={handleExportPNG}
        onExportPDF={handleExportPDF}
      />
    </div>
  )
}

export default App
