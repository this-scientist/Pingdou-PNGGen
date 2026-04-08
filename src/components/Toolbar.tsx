import { Upload, FileImage, FileText, RotateCcw, Sparkles, Grid3X3 } from 'lucide-react'
import { AppMode } from '../types/anime'

interface ToolbarProps {
  onImageUpload: (imageData: ImageData) => void
  onReset: () => void
  onExportPNG: () => void
  onExportPDF: () => void
  activeMode?: AppMode
  onModeChange?: (mode: AppMode) => void
}

export default function Toolbar({ onImageUpload, onReset, onExportPNG, onExportPDF, activeMode, onModeChange }: ToolbarProps) {
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0)
      const imageData = ctx.getImageData(0, 0, img.width, img.height)
      onImageUpload(imageData)
    }
    img.src = URL.createObjectURL(file)
  }

  return (
    <header className="h-16 bg-white/80 backdrop-blur-sm border-b border-pink-100 flex items-center px-6 gap-4 shadow-sm">
      <h1 className="text-xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">
        🐾 Perler Studio
      </h1>
      
      {/* Tab 切换 */}
      {onModeChange && (
        <div className="flex gap-1 p-1 bg-pink-100 rounded-full ml-4">
          <button
            onClick={() => onModeChange('perler')}
            className={`
              flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-all
              ${activeMode === 'perler' 
                ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow' 
                : 'text-gray-600 hover:text-pink-600'
              }
            `}
          >
            <Grid3X3 className="w-4 h-4" />
            拼豆模式
          </button>
          <button
            onClick={() => onModeChange('anime')}
            className={`
              flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-all
              ${activeMode === 'anime' 
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow' 
                : 'text-gray-600 hover:text-pink-600'
              }
            `}
          >
            <Sparkles className="w-4 h-4" />
            萌宠动漫化
          </button>
        </div>
      )}

      {activeMode === 'perler' && (
        <>
          <label className="flex items-center gap-2 px-3 py-2 bg-blue-500 text-white rounded-lg cursor-pointer hover:bg-blue-600 transition-colors shadow">
            <Upload className="w-4 h-4" />
            <span>上传图片</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <button
            onClick={onExportPNG}
            className="flex items-center gap-2 px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors shadow"
          >
            <FileImage className="w-4 h-4" />
            <span>导出 PNG</span>
          </button>

          <button
            onClick={onExportPDF}
            className="flex items-center gap-2 px-3 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors shadow"
          >
            <FileText className="w-4 h-4" />
            <span>导出 PDF</span>
          </button>

          <div className="flex-1" />

          <button
            onClick={onReset}
            className="flex items-center gap-2 px-3 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重置</span>
          </button>
        </>
      )}
    </header>
  )
}
