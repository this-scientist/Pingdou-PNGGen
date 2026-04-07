import { Loader2, Download } from 'lucide-react'

interface PreviewPanelProps {
  originalImage?: string
  resultImage?: string
  isGenerating: boolean
  onDownload: () => void
}

export default function PreviewPanel({ originalImage, resultImage, isGenerating, onDownload }: PreviewPanelProps) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-md">
      <div className="grid grid-cols-2 gap-4">
        {/* 原图 */}
        <div>
          <p className="text-sm font-medium text-gray-600 mb-2">原图</p>
          <div className="aspect-square bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden">
            {originalImage ? (
              <img src={originalImage} alt="Original" className="w-full h-full object-contain" />
            ) : (
              <p className="text-gray-400 text-sm">请上传图片</p>
            )}
          </div>
        </div>

        {/* 结果图 */}
        <div>
          <p className="text-sm font-medium text-gray-600 mb-2">萌版效果</p>
          <div className="aspect-square bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden relative">
            {isGenerating ? (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="w-8 h-8 text-pink-500 animate-spin" />
                <p className="text-sm text-gray-500">生成中...</p>
              </div>
            ) : resultImage ? (
              <img src={resultImage} alt="Result" className="w-full h-full object-contain" />
            ) : (
              <p className="text-gray-400 text-sm">选择风格后生成</p>
            )}
          </div>
          {resultImage && !isGenerating && (
            <button
              onClick={onDownload}
              className="mt-2 w-full flex items-center justify-center gap-2 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:shadow transition-all"
            >
              <Download className="w-4 h-4" />
              <span className="text-sm font-medium">下载图片</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
