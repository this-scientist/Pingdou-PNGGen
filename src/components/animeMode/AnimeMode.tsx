import { useState, useCallback } from 'react'
import ImageUploader from './ImageUploader'
import StyleSelector from './StyleSelector'
import SizeSelector from './SizeSelector'
import PreviewPanel from './PreviewPanel'
import GenerateButton from './GenerateButton'
import { animeStyles, sizePresets } from '../../data/animeStyles'

export default function AnimeMode() {
  const [originalImage, setOriginalImage] = useState<string>('')
  const [selectedStyle, setSelectedStyle] = useState('chibi')
  const [outputWidth, setOutputWidth] = useState(1024)
  const [outputHeight, setOutputHeight] = useState(1024)
  const [resultImage, setResultImage] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState('')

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

  return (
    <div className="p-6 space-y-6">
      {/* 标题 */}
      <div className="text-center">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 bg-clip-text text-transparent">
          🐾 萌宠动漫化
        </h2>
        <p className="text-gray-500 text-sm mt-1">上传宠物图片，选择喜欢的风格，生成萌版头像</p>
      </div>

      {/* 预览区域 */}
      <PreviewPanel
        originalImage={originalImage}
        resultImage={resultImage}
        isGenerating={isGenerating}
        onDownload={handleDownload}
      />

      {/* 上传区域 */}
      <ImageUploader
        onImageChange={setOriginalImage}
        imagePreview={originalImage}
      />

      {/* 风格选择 */}
      <StyleSelector
        styles={animeStyles}
        selectedStyle={selectedStyle}
        onStyleChange={setSelectedStyle}
      />

      {/* 尺寸选择 */}
      <SizeSelector
        presets={sizePresets}
        width={outputWidth}
        height={outputHeight}
        onSizeChange={(w, h) => { setOutputWidth(w); setOutputHeight(h) }}
      />

      {/* 生成按钮 */}
      <GenerateButton
        canGenerate={!!canGenerate}
        isGenerating={isGenerating}
        error={error}
        onClick={handleGenerate}
      />
    </div>
  )
}
