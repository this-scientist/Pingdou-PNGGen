import { useState, useCallback } from 'react'
import ImageUploader from './ImageUploader'
import StyleSelector from './StyleSelector'
import SizeSelector from './SizeSelector'
import PreviewPanel from './PreviewPanel'
import GenerateButton from './GenerateButton'
import { animeStyles as defaultStyles, sizePresets } from '../../data/animeStyles'
import { AnimeStyle } from '../../types/anime'

export default function AnimeMode() {
  const [originalImage, setOriginalImage] = useState<string>('')
  const [selectedStyle, setSelectedStyle] = useState('chibi')
  const [outputWidth, setOutputWidth] = useState(1024)
  const [outputHeight, setOutputHeight] = useState(1024)
  const [resultImage, setResultImage] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState('')
  const [hasGenerated, setHasGenerated] = useState(false)
  const [customStyles, setCustomStyles] = useState<AnimeStyle[]>([])

  // 合并默认模板和自定义模板
  const allStyles = [...defaultStyles, ...customStyles]

  const handleAddStyle = useCallback((style: AnimeStyle) => {
    setCustomStyles(prev => [...prev, style])
    setSelectedStyle(style.id)
  }, [])

  const canGenerate = originalImage && selectedStyle

  const handleGenerate = useCallback(async () => {
    if (!canGenerate) return
    
    setIsGenerating(true)
    setError('')
    
    try {
      // TODO: 调用实际的 AI API
      // 目前模拟生成，实际需要接入用户配置的 API
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // 临时：返回原图作为占位
      setResultImage(originalImage)
      setHasGenerated(true)
    } catch (err) {
      setError('生成失败，请稍后重试')
    } finally {
      setIsGenerating(false)
    }
  }, [canGenerate, originalImage])

  const handleDownload = useCallback(() => {
    if (!resultImage) return
    const link = document.createElement('a')
    link.download = `anime-${selectedStyle}-${outputWidth}x${outputHeight}.png`
    link.href = resultImage
    link.click()
  }, [resultImage, selectedStyle, outputWidth, outputHeight])

  const handleReset = useCallback(() => {
    setOriginalImage('')
    setResultImage('')
    setHasGenerated(false)
    setError('')
  }, [])

  // 生成后的展示模式
  if (hasGenerated) {
    return (
      <div className="flex-1 overflow-auto">
        {/* 顶部标题 */}
        <div className="text-center py-6 bg-gradient-to-b from-pink-50 to-white">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 bg-clip-text text-transparent">
            ✨ 生成完成！
          </h2>
          <p className="text-gray-500 text-sm mt-1">你的萌宠照片已准备就绪</p>
        </div>

        {/* 前后对比 */}
        <div className="p-6">
          <PreviewPanel
            originalImage={originalImage}
            resultImage={resultImage}
            isGenerating={isGenerating}
            onDownload={handleDownload}
          />
        </div>

        {/* 操作按钮 */}
        <div className="px-6 pb-6 space-y-3">
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full py-3 rounded-xl font-medium text-pink-600 bg-pink-50 hover:bg-pink-100 transition-colors flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <>
                <span className="animate-spin">⏳</span>
                生成中...
              </>
            ) : (
              <>🔄 重新生成</>
            )}
          </button>
          
          <button
            onClick={handleReset}
            className="w-full py-3 rounded-xl font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
          >
            📤 重新上传图片
          </button>
        </div>
      </div>
    )
  }

  // 初始状态：左右分栏布局
  return (
    <div className="flex-1 overflow-auto">
      {/* 顶部标题 */}
      <div className="text-center py-8 bg-gradient-to-b from-pink-50 to-white">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 bg-clip-text text-transparent flex items-center justify-center gap-3">
          <span className="text-4xl">🐾</span>
          <span>PetMorph AI</span>
        </h1>
        <p className="text-gray-500 text-lg mt-2">让你的宠物跨越二次元</p>
      </div>

      {/* 主内容区：左右分栏 */}
      <div className="px-6 pb-6">
        <div className="flex gap-6">
          {/* 左侧：上传区域 */}
          <div className="flex-1">
            <ImageUploader
              onImageChange={setOriginalImage}
              imagePreview={originalImage}
            />
          </div>

          {/* 右侧：风格模板 */}
          <div className="flex-1 space-y-4">
            <StyleSelector
              styles={allStyles}
              selectedStyle={selectedStyle}
              onStyleChange={setSelectedStyle}
              onAddStyle={handleAddStyle}
            />

            <SizeSelector
              presets={sizePresets}
              width={outputWidth}
              height={outputHeight}
              onSizeChange={(w, h) => { setOutputWidth(w); setOutputHeight(h) }}
            />
          </div>
        </div>
      </div>

      {/* 底部：生成按钮 */}
      <div className="px-6 pb-6">
        <GenerateButton
          canGenerate={!!canGenerate}
          isGenerating={isGenerating}
          error={error}
          onClick={handleGenerate}
        />
      </div>
    </div>
  )
}
