import { useCallback, useState } from 'react'
import { Upload } from 'lucide-react'

interface ImageUploaderProps {
  onImageChange: (imageData: string) => void
  imagePreview?: string
}

export default function ImageUploader({ onImageChange, imagePreview }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false)

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return
    
    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      onImageChange(result)
    }
    reader.readAsDataURL(file)
  }, [onImageChange])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [handleFile])

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }, [handleFile])

  if (imagePreview) {
    return (
      <div className="relative bg-white rounded-2xl p-4 shadow-md">
        <img 
          src={imagePreview} 
          alt="Preview" 
          className="w-full h-48 object-contain rounded-xl"
        />
        <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 hover:opacity-100 transition-opacity cursor-pointer rounded-xl">
          <span className="text-white font-medium">点击更换图片</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleInputChange}
            className="hidden"
          />
        </label>
      </div>
    )
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`
        relative bg-gradient-to-br from-pink-50 to-purple-50 rounded-2xl p-8 
        border-2 border-dashed transition-all cursor-pointer
        ${isDragging ? 'border-pink-400 bg-pink-100' : 'border-pink-200 hover:border-pink-300'}
      `}
    >
      <label className="flex flex-col items-center gap-4 cursor-pointer">
        <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-rose-500 rounded-full flex items-center justify-center shadow-lg">
          <Upload className="w-8 h-8 text-white" />
        </div>
        <div className="text-center">
          <p className="text-lg font-semibold text-gray-700">拖拽上传宠物图片</p>
          <p className="text-sm text-gray-500 mt-1">或点击选择文件</p>
          <p className="text-xs text-gray-400 mt-2">支持 JPG, PNG, WebP</p>
        </div>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleInputChange}
          className="hidden"
        />
      </label>
    </div>
  )
}
