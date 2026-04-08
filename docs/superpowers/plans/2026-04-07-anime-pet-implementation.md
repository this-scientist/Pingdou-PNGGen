# 萌宠动漫化功能实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 在拼豆工具基础上新增「萌宠动漫化」Tab 模式，支持上传图片、选择动漫风格模板、自定义尺寸，通过 AI API 生成萌版图片

**Architecture:** 采用 Tab 切换双模式架构，动漫化模式独立封装组件，预留可配置 API 接口，支持模板扩展

**Tech Stack:** React 18, TypeScript, Tailwind CSS, Lucide Icons

---

## 文件结构

```
src/
├── components/
│   └── tabs/                          # 新增
│       └── ModeTabs.tsx               # Tab 切换组件
│   └── animeMode/                     # 新增
│       ├── AnimeMode.tsx              # 主容器
│       ├── ImageUploader.tsx          # 图片上传
│       ├── StyleSelector.tsx          # 风格选择
│       ├── SizeSelector.tsx           # 尺寸选择
│       ├── PreviewPanel.tsx            # 预览面板
│       └── GenerateButton.tsx         # 生成按钮
├── config/                            # 新增
│   └── api.config.ts                  # API 配置
├── data/                              # 新增
│   └── animeStyles.ts                 # 模板数据
├── hooks/                             # 新增
│   └── useAnimeGenerator.ts           # 生成逻辑
├── types/                             # 新增
│   └── anime.ts                       # 类型定义
└── App.tsx                            # 修改：添加 Tab 切换
```

---

## Task 1: 创建类型定义和配置文件

**Files:**
- Create: `src/types/anime.ts`
- Create: `src/config/api.config.ts`
- Create: `src/data/animeStyles.ts`
- Create: `src/.env.example`

- [ ] **Step 1: 创建类型定义 `src/types/anime.ts`**

```typescript
export interface AnimeStyle {
  id: string
  name: string
  icon: string
  prompt: string
  thumbnail?: string
}

export interface SizePreset {
  id: string
  name: string
  width: number
  height: number
}

export interface GenerateRequest {
  image: string        // Base64
  style: string        // 模板 ID
  width: number
  height: number
  prompt?: string
}

export interface GenerateResponse {
  success: boolean
  image?: string       // Base64 或 URL
  error?: string
}

export type AppMode = 'perler' | 'anime'
```

- [ ] **Step 2: 创建 API 配置 `src/config/api.config.ts`**

```typescript
export const apiConfig = {
  endpoint: import.meta.env.VITE_API_ENDPOINT || '',
  apiKey: import.meta.env.VITE_API_KEY || '',
  timeout: 60000,
  retryCount: 3,
}
```

- [ ] **Step 3: 创建环境变量示例 `.env.example`**

```
# AI 图像生成 API 配置
VITE_API_ENDPOINT=https://your-api-endpoint.com
VITE_API_KEY=your-api-key-here
```

- [ ] **Step 4: 创建模板数据 `src/data/animeStyles.ts`**

```typescript
import { AnimeStyle, SizePreset } from '../types/anime'

export const animeStyles: AnimeStyle[] = [
  { id: 'clay', name: '黏土风', icon: '🪴', prompt: 'clay style, 3D render, plasticine texture, cute' },
  { id: 'sketch', name: '简笔画', icon: '✏️', prompt: 'hand-drawn sketch, line art, simple, charming' },
  { id: 'watercolor', name: '水彩风', icon: '🎨', prompt: 'watercolor painting, soft edges, artistic, dreamy' },
  { id: 'cel', name: '赛璐璐', icon: '🌟', prompt: 'cel-shading, anime style, flat colors, clean lines' },
  { id: 'pixar', name: '皮克斯风', icon: '🎬', prompt: 'Pixar 3D animation style, cartoon, vibrant colors' },
  { id: 'chibi', name: 'Q版', icon: '💖', prompt: 'chibi style, cute anime, big eyes, small body, kawaii' },
]

export const sizePresets: SizePreset[] = [
  { id: 'avatar', name: '头像', width: 512, height: 512 },
  { id: 'wallpaper', name: '壁纸', width: 1080, height: 1920 },
  { id: 'square', name: '正方形', width: 1024, height: 1024 },
]
```

- [ ] **Step 5: Commit**

```bash
git add src/types/anime.ts src/config/api.config.ts src/data/animeStyles.ts .env.example
git commit -m "feat: add anime types, config and style data"
```

---

## Task 2: 创建 ModeTabs 组件

**Files:**
- Create: `src/components/tabs/ModeTabs.tsx`

- [ ] **Step 1: 创建 ModeTabs.tsx**

```tsx
import { AppMode } from '../../types/anime'
import { Grid3X3, Sparkles } from 'lucide-react'

interface ModeTabsProps {
  activeMode: AppMode
  onModeChange: (mode: AppMode) => void
}

export default function ModeTabs({ activeMode, onModeChange }: ModeTabsProps) {
  const tabs = [
    { id: 'perler' as AppMode, label: '拼豆模式', icon: Grid3X3 },
    { id: 'anime' as AppMode, label: '萌宠动漫化', icon: Sparkles },
  ]

  return (
    <div className="flex gap-2 p-1 bg-pink-100 rounded-full">
      {tabs.map((tab) => {
        const Icon = tab.icon
        const isActive = activeMode === tab.id
        return (
          <button
            key={tab.id}
            onClick={() => onModeChange(tab.id)}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all
              ${isActive 
                ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md' 
                : 'text-gray-600 hover:text-pink-600 hover:bg-white/50'
              }
            `}
          >
            <Icon className="w-4 h-4" />
            <span>{tab.label}</span>
          </button>
        )
      })}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/tabs/ModeTabs.tsx
git commit -m "feat: add ModeTabs component"
```

---

## Task 3: 创建动漫模式组件

**Files:**
- Create: `src/components/animeMode/ImageUploader.tsx`
- Create: `src/components/animeMode/StyleSelector.tsx`
- Create: `src/components/animeMode/SizeSelector.tsx`
- Create: `src/components/animeMode/PreviewPanel.tsx`
- Create: `src/components/animeMode/GenerateButton.tsx`
- Create: `src/components/animeMode/AnimeMode.tsx`

- [ ] **Step 1: 创建 ImageUploader.tsx**

```tsx
import { useCallback, useState } from 'react'
import { Upload, Image as ImageIcon, X } from 'lucide-react'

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
```

- [ ] **Step 2: 创建 StyleSelector.tsx**

```tsx
import { Plus } from 'lucide-react'
import { AnimeStyle } from '../../types/anime'

interface StyleSelectorProps {
  styles: AnimeStyle[]
  selectedStyle: string
  onStyleChange: (styleId: string) => void
}

export default function StyleSelector({ styles, selectedStyle, onStyleChange }: StyleSelectorProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
        <span className="text-lg">🎨</span> 选择风格模板
      </h3>
      <div className="flex gap-3 overflow-x-auto pb-2">
        {styles.map((style) => (
          <button
            key={style.id}
            onClick={() => onStyleChange(style.id)}
            className={`
              flex-shrink-0 flex flex-col items-center gap-2 p-4 rounded-2xl transition-all
              ${selectedStyle === style.id 
                ? 'bg-gradient-to-br from-pink-500 to-rose-500 text-white shadow-lg scale-105' 
                : 'bg-white text-gray-700 hover:bg-pink-50 shadow hover:shadow-md'
              }
            `}
          >
            <span className="text-3xl">{style.icon}</span>
            <span className="text-sm font-medium whitespace-nowrap">{style.name}</span>
          </button>
        ))}
        {/* 添加自定义模板入口 */}
        <button
          className="flex-shrink-0 flex flex-col items-center gap-2 p-4 rounded-2xl border-2 border-dashed border-gray-300 text-gray-400 hover:border-pink-400 hover:text-pink-500 transition-all"
        >
          <Plus className="w-6 h-6" />
          <span className="text-sm whitespace-nowrap">添加模板</span>
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: 创建 SizeSelector.tsx**

```tsx
import { useState } from 'react'
import { SizePreset } from '../../types/anime'

interface SizeSelectorProps {
  presets: SizePreset[]
  width: number
  height: number
  onSizeChange: (width: number, height: number) => void
}

export default function SizeSelector({ presets, width, height, onSizeChange }: SizeSelectorProps) {
  const [keepRatio, setKeepRatio] = useState(true)
  const originalRatio = width / height

  const handleWidthChange = (newWidth: number) => {
    if (keepRatio) {
      onSizeChange(newWidth, Math.round(newWidth / originalRatio))
    } else {
      onSizeChange(newWidth, height)
    }
  }

  const handleHeightChange = (newHeight: number) => {
    if (keepRatio) {
      onSizeChange(Math.round(newHeight * originalRatio), newHeight)
    } else {
      onSizeChange(width, newHeight)
    }
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
        <span className="text-lg">📐</span> 输出尺寸
      </h3>
      
      {/* 预设按钮 */}
      <div className="flex gap-2">
        {presets.map((preset) => (
          <button
            key={preset.id}
            onClick={() => onSizeChange(preset.width, preset.height)}
            className={`
              px-4 py-2 rounded-xl text-sm font-medium transition-all
              ${width === preset.width && height === preset.height
                ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow'
                : 'bg-white text-gray-600 hover:bg-purple-50 shadow-sm'
              }
            `}
          >
            {preset.name}
          </button>
        ))}
      </div>

      {/* 自定义输入 */}
      <div className="flex items-center gap-4 bg-white rounded-xl p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">宽</span>
          <input
            type="number"
            value={width}
            onChange={(e) => handleWidthChange(Number(e.target.value))}
            className="w-20 px-3 py-2 border border-gray-200 rounded-lg text-center focus:outline-none focus:ring-2 focus:ring-pink-400"
            min={64}
            max={4096}
          />
          <span className="text-sm text-gray-600">px</span>
        </div>
        
        <span className="text-gray-400">×</span>
        
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">高</span>
          <input
            type="number"
            value={height}
            onChange={(e) => handleHeightChange(Number(e.target.value))}
            className="w-20 px-3 py-2 border border-gray-200 rounded-lg text-center focus:outline-none focus:ring-2 focus:ring-pink-400"
            min={64}
            max={4096}
          />
          <span className="text-sm text-gray-600">px</span>
        </div>

        <label className="flex items-center gap-2 ml-auto text-sm text-gray-600 cursor-pointer">
          <input
            type="checkbox"
            checked={keepRatio}
            onChange={(e) => setKeepRatio(e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-pink-500 focus:ring-pink-400"
          />
          保持比例
        </label>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: 创建 PreviewPanel.tsx**

```tsx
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
```

- [ ] **Step 5: 创建 GenerateButton.tsx**

```tsx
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
```

- [ ] **Step 6: 创建 AnimeMode.tsx 主容器**

```tsx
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
```

- [ ] **Step 7: Commit**

```bash
git add src/components/animeMode/
git commit -m "feat: add anime mode components"
```

---

## Task 4: 修改 App.tsx 集成 Tab 切换

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: 更新 App.tsx 添加模式切换**

```tsx
import { useState, useCallback, useRef } from 'react'
import Toolbar from './components/Toolbar'
import Canvas from './components/Canvas'
import Sidebar from './components/Sidebar'
import StatusBar from './components/StatusBar'
import ExportModal from './components/ExportModal'
import ModeTabs from './components/tabs/ModeTabs'
import AnimeMode from './components/animeMode/AnimeMode'
import { useImageProcessor } from './hooks/useImageProcessor'
import { useExport } from './hooks/useExport'
import { Tool, ProjectState, AppMode } from './types'
import { artkalColors } from './data/artkalColors'

// ... 保持原有代码不变 ...

function App() {
  const [appMode, setAppMode] = useState<AppMode>('perler')
  // ... 其他 state 保持不变 ...

  // ... 其他 handler 保持不变 ...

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
```

- [ ] **Step 2: 更新 Toolbar.tsx 添加 mode 相关 props**

```tsx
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
    // ... 保持原有代码不变 ...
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
```

- [ ] **Step 3: Commit**

```bash
git add src/App.tsx src/components/Toolbar.tsx
git commit -m "feat: integrate mode tabs and anime mode into app"
```

---

## Task 5: 创建 AI 生成 Hook

**Files:**
- Create: `src/hooks/useAnimeGenerator.ts`

- [ ] **Step 1: 创建生成 Hook**

```typescript
import { useCallback, useState } from 'react'
import { apiConfig } from '../config/api.config'
import { GenerateRequest, GenerateResponse } from '../types/anime'

export function useAnimeGenerator() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string>('')

  const generate = useCallback(async (request: GenerateRequest): Promise<GenerateResponse> => {
    setIsGenerating(true)
    setError('')

    try {
      // 检查配置
      if (!apiConfig.endpoint || !apiConfig.apiKey) {
        throw new Error('API 未配置。请在 .env 文件中配置 VITE_API_ENDPOINT 和 VITE_API_KEY')
      }

      const response = await fetch(apiConfig.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiConfig.apiKey}`,
        },
        body: JSON.stringify(request),
        signal: AbortSignal.timeout(apiConfig.timeout),
      })

      if (!response.ok) {
        throw new Error(`API 请求失败: ${response.status}`)
      }

      const data = await response.json()
      
      return {
        success: true,
        image: data.image || data.url,
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '生成失败'
      setError(errorMessage)
      return {
        success: false,
        error: errorMessage,
      }
    } finally {
      setIsGenerating(false)
    }
  }, [])

  return {
    generate,
    isGenerating,
    error,
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add src/hooks/useAnimeGenerator.ts
git commit -m "feat: add useAnimeGenerator hook with API integration"
```

---

## Task 6: 更新 README 文档

**Files:**
- Modify: `README.md`

- [ ] **Step 1: 添加萌宠动漫化使用说明**

在 README.md 中添加：

```markdown
## 萌宠动漫化功能

### 功能特点
- 🐾 支持上传宠物/人物图片
- 🎨 6种动漫风格模板可选
- 📐 自定义输出尺寸
- ✨ AI 一键生成萌版图片

### 风格模板
| 模板 | 说明 |
|------|------|
| 黏土风 | 3D 立体圆润感 |
| 简笔画 | 手绘线条感 |
| 水彩风 | 柔和晕染效果 |
| 赛璐璐 | 二次元平涂风格 |
| 皮克斯风 | 3D卡通风格 |
| Q版 | 大头萌系风格 |

### API 配置
1. 复制 `.env.example` 为 `.env`
2. 填写你的 AI 图像生成 API 地址和密钥：
```
VITE_API_ENDPOINT=https://your-api-endpoint.com
VITE_API_KEY=your-api-key-here
```

### 添加自定义模板
在 `src/data/animeStyles.ts` 中的 `animeStyles` 数组末尾添加新模板：
```typescript
{ id: 'custom', name: '自定义风格', icon: '🎭', prompt: 'your prompt here' }
```
```

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: add anime mode usage to README"
```

---

## Task 7: 推送分支到 GitHub

- [ ] **Step 1: 推送到远程**

```bash
git push -u origin ai-cute
```

---

## 总结

完成以上任务后，将实现：
1. ✅ Tab 切换双模式架构
2. ✅ 可爱的动漫化界面 UI
3. ✅ 图片上传/预览功能
4. ✅ 6 种风格模板 + 可扩展入口
5. ✅ 自定义尺寸选择器
6. ✅ 预留 AI API 接口（配置化）
7. ✅ 完整类型定义和文档

预计代码量：约 800 行
预计任务数：7 个
