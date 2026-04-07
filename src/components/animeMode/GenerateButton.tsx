import { Sparkles, Loader2, AlertCircle } from 'lucide-react'

interface GenerateButtonProps {
  canGenerate: boolean
  isGenerating: boolean
  error?: string
  onClick: () => void
}

export default function GenerateButton({ canGenerate, isGenerating, error, onClick }: GenerateButtonProps) {
  return (
    <div className="space-y-2">
      <button
        onClick={onClick}
        disabled={!canGenerate || isGenerating}
        className={`
          w-full py-4 rounded-2xl font-semibold text-lg flex items-center justify-center gap-3 transition-all
          ${!canGenerate 
            ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
            : isGenerating 
              ? 'bg-gradient-to-r from-purple-400 to-pink-400 text-white cursor-wait'
              : 'bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 text-white shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]'
          }
        `}
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>生成中...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            <span>✨ 生成萌版图片</span>
          </>
        )}
      </button>
      
      {error && (
        <div className="flex items-center gap-2 text-red-500 text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {!canGenerate && !isGenerating && (
        <p className="text-center text-sm text-gray-500">
          请上传图片并选择风格模板
        </p>
      )}
    </div>
  )
}
