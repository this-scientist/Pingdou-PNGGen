import { Upload, FileImage, FileText, RotateCcw } from 'lucide-react'

interface ToolbarProps {
  onImageUpload: (imageData: ImageData) => void
  onReset: () => void
  onExportPNG: () => void
  onExportPDF: () => void
}

export default function Toolbar({ onImageUpload, onReset, onExportPNG, onExportPDF }: ToolbarProps) {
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
    <header className="h-14 bg-white border-b border-gray-200 flex items-center px-4 gap-2 shadow-sm">
      <h1 className="text-lg font-semibold text-gray-800 mr-4">Perler Studio</h1>
      
      <label className="flex items-center gap-2 px-3 py-2 bg-blue-500 text-white rounded-lg cursor-pointer hover:bg-blue-600 transition-colors">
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
        className="flex items-center gap-2 px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
      >
        <FileImage className="w-4 h-4" />
        <span>导出 PNG</span>
      </button>

      <button
        onClick={onExportPDF}
        className="flex items-center gap-2 px-3 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
      >
        <FileText className="w-4 h-4" />
        <span>导出 PDF</span>
      </button>

      <div className="flex-1" />

      <button
        onClick={onReset}
        className="flex items-center gap-2 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
      >
        <RotateCcw className="w-4 h-4" />
        <span>重置</span>
      </button>
    </header>
  )
}
