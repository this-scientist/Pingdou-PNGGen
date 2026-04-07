# Perler Studio 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个完整的拼豆图片转换工具，支持图片上传、像素转换、编辑调整和导出

**Architecture:** React + TypeScript 单页应用，使用 Canvas API 进行像素渲染和编辑，色板库基于 Artkal 品牌，包含完整的状态管理

**Tech Stack:** React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, jsPDF, html2canvas

---

## 项目结构

```
perler-studio/
├── src/
│   ├── components/
│   │   ├── Toolbar.tsx
│   │   ├── Canvas.tsx
│   │   ├── Sidebar.tsx
│   │   ├── QualitySelector.tsx
│   │   ├── ToolPalette.tsx
│   │   ├── BrushSlider.tsx
│   │   ├── ColorPalette.tsx
│   │   ├── StatsPanel.tsx
│   │   ├── StatusBar.tsx
│   │   └── ExportModal.tsx
│   ├── data/
│   │   └── artkalColors.ts        # Artkal 色板数据
│   ├── hooks/
│   │   ├── useCanvas.ts           # 画布逻辑
│   │   ├── useColorMatch.ts       # 颜色匹配算法
│   │   └── useExport.ts           # 导出功能
│   ├── utils/
│   │   ├── imageProcessor.ts      # 图片处理
│   │   └── colorUtils.ts          # 颜色工具函数
│   ├── types/
│   │   └── index.ts               # 类型定义
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```

---

## Task 1: 项目初始化

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tailwind.config.js`
- Create: `postcss.config.js`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/index.css`
- Create: `src/App.tsx`

- [ ] **Step 1: 创建项目配置文件**

创建 `package.json`:

```json
{
  "name": "perler-studio",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "jspdf": "^2.5.1",
    "html2canvas": "^1.4.1",
    "lucide-react": "^0.294.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.2.0",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32",
    "tailwindcss": "^3.3.6",
    "typescript": "^5.3.0",
    "vite": "^5.0.0"
  }
}
```

创建 `vite.config.ts`:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true
  }
})
```

创建 `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

创建 `tsconfig.node.json`:

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
```

创建 `tailwind.config.js`:

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

创建 `postcss.config.js`:

```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

创建 `index.html`:

```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Perler Studio - 拼豆图片转换工具</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 2: 创建入口文件**

创建 `src/index.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --color-a: #3b82f6;
}

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.canvas-grid {
  image-rendering: pixelated;
}
```

创建 `src/main.tsx`:

```typescript
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

创建 `src/types/index.ts`:

```typescript
export interface ColorEntry {
  id: string;       // 如 "A01"
  name: string;     // 如 "珊瑚红"
  hex: string;      // 如 "#FF6B6B"
  series: string;   // 如 "A"
}

export interface PixelData {
  colorIndex: number | null; // null 表示透明
}

export type Tool = 'pen' | 'eraser' | 'picker' | 'fill';

export interface QualityLevel {
  label: string;
  size: number;
}

export interface ProjectState {
  width: number;
  height: number;
  pixels: (number | null)[][];
  selectedTool: Tool;
  brushSize: number;
  selectedColorIndex: number | null;
  hasImage: boolean;
}
```

创建 `src/App.tsx`:

```typescript
import { useState, useCallback } from 'react'
import Toolbar from './components/Toolbar'
import Canvas from './components/Canvas'
import Sidebar from './components/Sidebar'
import StatusBar from './components/StatusBar'
import { Tool, ProjectState } from './types'

const QUALITY_LEVELS = [
  { label: '低', size: 32 },
  { label: '中', size: 64 },
  { label: '高', size: 96 },
  { label: '超高', size: 128 },
]

function App() {
  const [state, setState] = useState<ProjectState>({
    width: 32,
    height: 32,
    pixels: Array(32).fill(null).map(() => Array(32).fill(null)),
    selectedTool: 'pen',
    brushSize: 1,
    selectedColorIndex: null,
    hasImage: false,
  })

  const [qualityIndex, setQualityIndex] = useState(0)

  const handleImageUpload = useCallback((imageData: ImageData) => {
    const size = QUALITY_LEVELS[qualityIndex].size
    // 转换逻辑将在 useCanvas hook 中实现
    setState(prev => ({
      ...prev,
      width: size,
      height: size,
      pixels: Array(size).fill(null).map(() => Array(size).fill(null)),
      hasImage: true,
    }))
    setQualityIndex(qualityIndex)
  }, [qualityIndex])

  const handlePixelChange = useCallback((x: number, y: number, colorIndex: number | null) => {
    setState(prev => {
      const newPixels = prev.pixels.map(row => [...row])
      newPixels[y][x] = colorIndex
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

  const handleQualityChange = useCallback((index: number) => {
    setQualityIndex(index)
  }, [])

  const handleReset = useCallback(() => {
    const size = QUALITY_LEVELS[qualityIndex].size
    setState(prev => ({
      ...prev,
      width: size,
      height: size,
      pixels: Array(size).fill(null).map(() => Array(size).fill(null)),
      hasImage: false,
    }))
  }, [qualityIndex])

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <Toolbar
        onImageUpload={handleImageUpload}
        onReset={handleReset}
        onExportPNG={() => {}}
        onExportPDF={() => {}}
      />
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
    </div>
  )
}

export default App
```

---

## Task 2: 核心组件 - 工具栏和状态栏

**Files:**
- Create: `src/components/Toolbar.tsx`
- Create: `src/components/StatusBar.tsx`

- [ ] **Step 1: 创建 Toolbar 组件**

创建 `src/components/Toolbar.tsx`:

```typescript
import { Upload, Download, RotateCcw, FileImage, FileText } from 'lucide-react'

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
```

创建 `src/components/StatusBar.tsx`:

```typescript
import { artkalColors } from '../data/artkalColors'
import { ProjectState } from '../types'

interface StatusBarProps {
  state: ProjectState
}

export default function StatusBar({ state }: StatusBarProps) {
  const totalBeads = state.pixels.flat().filter(p => p !== null).length
  const selectedColor = state.selectedColorIndex !== null 
    ? artkalColors[state.selectedColorIndex] 
    : null

  return (
    <footer className="h-8 bg-gray-100 border-t border-gray-200 flex items-center px-4 text-sm text-gray-600 gap-6">
      <div className="flex items-center gap-2">
        <span>工具:</span>
        <span className="font-medium">{state.selectedTool}</span>
      </div>
      
      <div className="flex items-center gap-2">
        <span>画笔:</span>
        <span className="font-medium">{state.brushSize}px</span>
      </div>

      {selectedColor && (
        <div className="flex items-center gap-2">
          <span>颜色:</span>
          <div 
            className="w-4 h-4 rounded border border-gray-300"
            style={{ backgroundColor: selectedColor.hex }}
          />
          <span className="font-medium">{selectedColor.name}</span>
        </div>
      )}

      <div className="flex-1" />

      <div className="flex items-center gap-2">
        <span>尺寸:</span>
        <span className="font-medium">{state.width} × {state.height}</span>
      </div>

      <div className="flex items-center gap-2">
        <span>拼豆数:</span>
        <span className="font-medium text-blue-600">{totalBeads.toLocaleString()}</span>
      </div>
    </footer>
  )
}
```

---

## Task 3: Artkal 色板数据

**Files:**
- Create: `src/data/artkalColors.ts`

- [ ] **Step 1: 创建 Artkal 色板数据**

创建 `src/data/artkalColors.ts`:

```typescript
import { ColorEntry } from '../types'

export const artkalColors: ColorEntry[] = [
  // A系列 - 红色系
  { id: 'A01', name: '正红', hex: '#E53935', series: 'A' },
  { id: 'A02', name: '深红', hex: '#C62828', series: 'A' },
  { id: 'A03', name: '浅红', hex: '#EF5350', series: 'A' },
  { id: 'A04', name: '酒红', hex: '#880E4F', series: 'A' },
  { id: 'A05', name: '玫瑰红', hex: '#F48FB1', series: 'A' },
  { id: 'A06', name: '砖红', hex: '#B71C1C', series: 'A' },
  { id: 'A07', name: '辣椒红', hex: '#FF1744', series: 'A' },
  { id: 'A08', name: '朱红', hex: '#D50000', series: 'A' },
  { id: 'A09', name: '桃红', hex: '#FF8A80', series: 'A' },
  { id: 'A10', name: '橙红', hex: '#FF5722', series: 'A' },
  { id: 'A11', name: '珊瑚红', hex: '#FF6B6B', series: 'A' },
  { id: 'A12', name: '胭脂红', hex: '#AD1457', series: 'A' },
  { id: 'A13', name: '枣红', hex: '#8E0000', series: 'A' },
  { id: 'A14', name: '品红', hex: '#F50057', series: 'A' },
  { id: 'A15', name: '荧光红', hex: '#FF0040', series: 'A' },
  { id: 'A16', name: '复古红', hex: '#9C27B0', series: 'A' },
  { id: 'A17', name: '红棕', hex: '#8D6E63', series: 'A' },
  { id: 'A18', name: '栗棕', hex: '#5D4037', series: 'A' },
  { id: 'A19', name: '深棕', hex: '#3E2723', series: 'A' },
  { id: 'A20', name: '浅棕', hex: '#A1887F', series: 'A' },
  { id: 'A21', name: '可可棕', hex: '#795548', series: 'A' },
  { id: 'A22', name: '摩卡棕', hex: '#6D4C41', series: 'A' },
  { id: 'A23', name: '咖啡棕', hex: '#4E342E', series: 'A' },
  { id: 'A24', name: '焦糖棕', hex: '#BF360C', series: 'A' },
  { id: 'A25', name: '铁锈红', hex: '#B7410E', series: 'A' },

  // B系列 - 橙色系
  { id: 'B01', name: '橙色', hex: '#FF9800', series: 'B' },
  { id: 'B02', name: '深橙', hex: '#F57C00', series: 'B' },
  { id: 'B03', name: '浅橙', hex: '#FFB74D', series: 'B' },
  { id: 'B04', name: '桔红', hex: '#FF6600', series: 'B' },
  { id: 'B05', name: '南瓜橙', hex: '#FF8F00', series: 'B' },
  { id: 'B06', name: '琥珀橙', hex: '#FFB300', series: 'B' },
  { id: 'B07', name: '蜜橙', hex: '#FFAB40', series: 'B' },
  { id: 'B08', name: '杏色', hex: '#FFCC80', series: 'B' },
  { id: 'B09', name: '肉橙', hex: '#FFAB91', series: 'B' },
  { id: 'B10', name: '珊瑚橙', hex: '#FF7F50', series: 'B' },
  { id: 'B11', name: '日光橙', hex: '#FF6D00', series: 'B' },
  { id: 'B12', name: '芒果橙', hex: '#FF9100', series: 'B' },
  { id: 'B13', name: '活力橙', hex: '#FF5722', series: 'B' },
  { id: 'B14', name: '阳光橙', hex: '#FFD180', series: 'B' },
  { id: 'B15', name: '金橙', hex: '#FFA000', series: 'B' },
  { id: 'B16', name: '铜橙', hex: '#CC5500', series: 'B' },
  { id: 'B17', name: '朱橙', hex: '#FF4E00', series: 'B' },
  { id: 'B18', name: '橙黄', hex: '#FFB900', series: 'B' },
  { id: 'B19', name: '番石榴', hex: '#FF3D00', series: 'B' },
  { id: 'B20', name: '火焰橙', hex: '#FF4500', series: 'B' },
  { id: 'B21', name: '橙棕', hex: '#A04000', series: 'B' },
  { id: 'B22', name: '深橙棕', hex: '#8B4513', series: 'B' },
  { id: 'B23', name: '淡橙', hex: '#FFE0B2', series: 'B' },
  { id: 'B24', name: '蜜桃橙', hex: '#FFAB76', series: 'B' },
  { id: 'B25', name: '杏黄', hex: '#FFD59A', series: 'B' },

  // C系列 - 黄色系
  { id: 'C01', name: '黄色', hex: '#FFEB3B', series: 'C' },
  { id: 'C02', name: '深黄', hex: '#FBC02D', series: 'C' },
  { id: 'C03', name: '浅黄', hex: '#FFF176', series: 'C' },
  { id: 'C04', name: '金黄', hex: '#FFC107', series: 'C' },
  { id: 'C05', name: '柠檬黄', hex: '#FFEB3B', series: 'C' },
  { id: 'C06', name: '向日葵黄', hex: '#FFD54F', series: 'C' },
  { id: 'C07', name: '玉米黄', hex: '#FFEE58', series: 'C' },
  { id: 'C08', name: '奶黄', hex: '#FFF9C4', series: 'C' },
  { id: 'C09', name: '蛋黄色', hex: '#FFF59D', series: 'C' },
  { id: 'C10', name: '香蕉黄', hex: '#FFEE58', series: 'C' },
  { id: 'C11', name: '芥末黄', hex: '#AFB42B', series: 'C' },
  { id: 'C12', name: '土黄', hex: '#D4A373', series: 'C' },
  { id: 'C13', name: '卡其黄', hex: '#C8B560', series: 'C' },
  { id: 'C14', name: '荧光黄', hex: '#CCFF00', series: 'C' },
  { id: 'C15', name: '橙黄', hex: '#FFB300', series: 'C' },
  { id: 'C16', name: '菠萝黄', hex: '#FFD54F', series: 'C' },
  { id: 'C17', name: '芒果黄', hex: '#FFCA28', series: 'C' },
  { id: 'C18', name: '黄棕', hex: '#8B7355', series: 'C' },
  { id: 'C19', name: '橄榄黄', hex: '#9E9D24', series: 'C' },
  { id: 'C20', name: '苔藓绿', hex: '#827717', series: 'C' },
  { id: 'C21', name: '明黄', hex: '#FFEA00', series: 'C' },
  { id: 'C22', name: '鹅黄', hex: '#FFF59D', series: 'C' },
  { id: 'C23', name: '淡黄', hex: '#FFFFF0', series: 'C' },
  { id: 'C24', name: '樱草黄', hex: '#FFF176', series: 'C' },
  { id: 'C25', name: '柳黄', hex: '#FFF59D', series: 'C' },

  // D系列 - 绿色系
  { id: 'D01', name: '绿色', hex: '#4CAF50', series: 'D' },
  { id: 'D02', name: '深绿', hex: '#2E7D32', series: 'D' },
  { id: 'D03', name: '浅绿', hex: '#81C784', series: 'D' },
  { id: 'D04', name: '草绿', hex: '#8BC34A', series: 'D' },
  { id: 'D05', name: '翠绿', hex: '#00C853', series: 'D' },
  { id: 'D06', name: '薄荷绿', hex: '#00E676', series: 'D' },
  { id: 'D07', name: '荧光绿', hex: '#76FF03', series: 'D' },
  { id: 'D08', name: '青绿', hex: '#00BFA5', series: 'D' },
  { id: 'D09', name: '松石绿', hex: '#1DE9B6', series: 'D' },
  { id: 'D10', name: '海绿', hex: '#26A69A', series: 'D' },
  { id: 'D11', name: '墨绿', hex: '#1B5E20', series: 'D' },
  { id: 'D12', name: '军绿', hex: '#556B2F', series: 'D' },
  { id: 'D13', name: '橄榄绿', hex: '#6B8E23', series: 'D' },
  { id: 'D14', name: '森林绿', hex: '#228B22', series: 'D' },
  { id: 'D15', name: '苔藓绿', hex: '#8A9A5B', series: 'D' },
  { id: 'D16', name: '黄瓜绿', hex: '#7CB342', series: 'D' },
  { id: 'D17', name: '抹茶绿', hex: '#9CCC65', series: 'D' },
  { id: 'D18', name: '苹果绿', hex: '#AED581', series: 'D' },
  { id: 'D19', name: '荧光绿', hex: '#B2FF59', series: 'D' },
  { id: 'D20', name: '浅薄荷', hex: '#CCFF90', series: 'D' },
  { id: 'D21', name: '深青绿', hex: '#00897B', series: 'D' },
  { id: 'D22', name: '孔雀绿', hex: '#00796B', series: 'D' },
  { id: 'D23', name: '烟绿', hex: '#90A4AE', series: 'D' },
  { id: 'D24', name: '灰绿', hex: '#B0BEC5', series: 'D' },
  { id: 'D25', name: '绿松石', hex: '#40C4FF', series: 'D' },

  // E系列 - 青色系
  { id: 'E01', name: '青色', hex: '#00BCD4', series: 'E' },
  { id: 'E02', name: '深青', hex: '#0097A7', series: 'E' },
  { id: 'E03', name: '浅青', hex: '#4DD0E1', series: 'E' },
  { id: 'E04', name: '天蓝', hex: '#03A9F4', series: 'E' },
  { id: 'E05', name: '湖蓝', hex: '#00B4D8', series: 'E' },
  { id: 'E06', name: '海蓝', hex: '#0288D1', series: 'E' },
  { id: 'E07', name: '钴蓝', hex: '#2979FF', series: 'E' },
  { id: 'E08', name: '品蓝', hex: '#304FFE', series: 'E' },
  { id: 'E09', name: '普蓝', hex: '#1565C0', series: 'E' },
  { id: 'E10', name: '藏蓝', hex: '#0D47A1', series: 'E' },
  { id: 'E11', name: '深蓝', hex: '#1A237E', series: 'E' },
  { id: 'E12', name: '海军蓝', hex: '#002B5B', series: 'E' },
  { id: 'E13', name: '宝蓝', hex: '#1E88E5', series: 'E' },
  { id: 'E14', name: '皇家蓝', hex: '#4169E1', series: 'E' },
  { id: 'E15', name: '浅蓝', hex: '#64B5F6', series: 'E' },
  { id: 'E16', name: '粉蓝', hex: '#90CAF9', series: 'E' },
  { id: 'E17', name: '雾蓝', hex: '#B3E5FC', series: 'E' },
  { id: 'E18', name: '婴儿蓝', hex: '#BBDEFB', series: 'E' },
  { id: 'E19', name: '矢车菊蓝', hex: '#82B1FF', series: 'E' },
  { id: 'E20', name: '长春花蓝', hex: '#8C9EFF', series: 'E' },
  { id: 'E21', name: '浅天蓝', hex: '#80D8FF', series: 'E' },
  { id: 'E22', name: '蔚蓝', hex: '#00B0FF', series: 'E' },
  { id: 'E23', name: '土耳其蓝', hex: '#00ACC1', series: 'E' },
  { id: 'E24', name: '深海蓝', hex: '#006064', series: 'E' },
  { id: 'E25', name: '午夜蓝', hex: '#1A237E', series: 'E' },

  // F系列 - 蓝色系
  { id: 'F01', name: '蓝色', hex: '#2196F3', series: 'F' },
  { id: 'F02', name: '深蓝', hex: '#1976D2', series: 'F' },
  { id: 'F03', name: '浅蓝', hex: '#64B5F6', series: 'F' },
  { id: 'F04', name: '钴蓝', hex: '#2962FF', series: 'F' },
  { id: 'F05', name: '蓝绿', hex: '#00BCD4', series: 'F' },
  { id: 'F06', name: '群青', hex: '#3F51B5', series: 'F' },
  { id: 'F07', name: '靛蓝', hex: '#3F51B5', series: 'F' },
  { id: 'F08', name: '紫蓝', hex: '#5C6BC0', series: 'F' },
  { id: 'F09', name: '灰蓝', hex: '#78909C', series: 'F' },
  { id: 'F10', name: '蓝灰', hex: '#607D8B', series: 'F' },
  { id: 'F11', name: '石板蓝', hex: '#546E7A', series: 'F' },
  { id: 'F12', name: '浅灰蓝', hex: '#90A4AE', series: 'F' },
  { id: 'F13', name: '雾霾蓝', hex: '#B0BEC5', series: 'F' },
  { id: 'F14', name: '航天蓝', hex: '#0277BD', series: 'F' },
  { id: 'F15', name: '电光蓝', hex: '#00E5FF', series: 'F' },
  { id: 'F16', name: '荧光蓝', hex: '#00B8D4', series: 'F' },
  { id: 'F17', name: '宝石蓝', hex: '#0091EA', series: 'F' },
  { id: 'F18', name: '蓝宝石', hex: '#2962FF', series: 'F' },
  { id: 'F19', name: '湖蓝', hex: '#4FC3F7', series: 'F' },
  { id: 'F20', name: '浅湖蓝', hex: '#81D4FA', series: 'F' },
  { id: 'F21', name: '天蓝', hex: '#29B6F6', series: 'F' },
  { id: 'F22', name: '浅天蓝', hex: '#4FC3F7', series: 'F' },
  { id: 'F23', name: '灰白蓝', hex: '#ECEFF1', series: 'F' },
  { id: 'F24', name: '晚蓝', hex: '#37474F', series: 'F' },
  { id: 'F25', name: '晨蓝', hex: '#7986CB', series: 'F' },

  // G系列 - 紫色系
  { id: 'G01', name: '紫色', hex: '#9C27B0', series: 'G' },
  { id: 'G02', name: '深紫', hex: '#7B1FA2', series: 'G' },
  { id: 'G03', name: '浅紫', hex: '#BA68C8', series: 'G' },
  { id: 'G04', name: '品紫', hex: '#E040FB', series: 'G' },
  { id: 'G05', name: '荧光紫', hex: '#D500F9', series: 'G' },
  { id: 'G06', name: '紫罗兰', hex: '#8E24AA', series: 'G' },
  { id: 'G07', name: '兰紫', hex: '#7C4DFF', series: 'G' },
  { id: 'G08', name: '浅紫罗兰', hex: '#B388FF', series: 'G' },
  { id: 'G09', name: '薰衣草', hex: '#CE93D8', series: 'G' },
  { id: 'G10', name: '淡紫', hex: '#E1BEE7', series: 'G' },
  { id: 'G11', name: '灰紫', hex: '#9575CD', series: 'G' },
  { id: 'G12', name: '暗紫', hex: '#6A1B9A', series: 'G' },
  { id: 'G13', name: '亮紫', hex: '#AA00FF', series: 'G' },
  { id: 'G14', name: '深紫红', hex: '#880E4F', series: 'G' },
  { id: 'G15', name: '梅红', hex: '#AD1457', series: 'G' },
  { id: 'G16', name: '藕荷', hex: '#BCAAA4', series: 'G' },
  { id: 'G17', name: '紫藤', hex: '#B39DDB', series: 'G' },
  { id: 'G18', name: '紫檀', hex: '#8E24AA', series: 'G' },
  { id: 'G19', name: '牵牛花', hex: '#7E57C2', series: 'G' },
  { id: 'G20', name: '梦幻紫', hex: '#EA80FC', series: 'G' },
  { id: 'G21', name: '银河紫', hex: '#D500F9', series: 'G' },
  { id: 'G22', name: '彩虹紫', hex: '#AA00FF', series: 'G' },
  { id: 'G23', name: '深紫藤', hex: '#9575CD', series: 'G' },
  { id: 'G24', name: '淡紫藤', hex: '#D1C4E9', series: 'G' },
  { id: 'G25', name: '霜紫', hex: '#EDE7F6', series: 'G' },

  // H系列 - 粉色系
  { id: 'H01', name: '粉色', hex: '#E91E63', series: 'H' },
  { id: 'H02', name: '深粉', hex: '#C2185B', series: 'H' },
  { id: 'H03', name: '浅粉', hex: '#F48FB1', series: 'H' },
  { id: 'H04', name: '桃粉', hex: '#FF8A80', series: 'H' },
  { id: 'H05', name: '樱粉', hex: '#F8BBD9', series: 'H' },
  { id: 'H06', name: '玫瑰粉', hex: '#F48FB1', series: 'H' },
  { id: 'H07', name: '荧光粉', hex: '#FF1493', series: 'H' },
  { id: 'H08', name: '珊瑚粉', hex: '#FF7F7F', series: 'H' },
  { id: 'H09', name: '藕粉', hex: '#F8BBD9', series: 'H' },
  { id: 'H10', name: '淡粉', hex: '#FCE4EC', series: 'H' },
  { id: 'H11', name: '暖粉', hex: '#F06292', series: 'H' },
  { id: 'H12', name: '冰粉', hex: '#F8BBD9', series: 'H' },
  { id: 'H13', name: '亮粉', hex: '#FF4081', series: 'H' },
  { id: 'H14', name: '暗粉', hex: '#E91E63', series: 'H' },
  { id: 'H15', name: '复古粉', hex: '#EC407A', series: 'H' },
  { id: 'H16', name: '现代粉', hex: '#F50057', series: 'H' },
  { id: 'H17', name: '优雅粉', hex: '#FF80AB', series: 'H' },
  { id: 'H18', name: '浪漫粉', hex: '#FF6090', series: 'H' },
  { id: 'H19', name: '可爱粉', hex: '#FFB2D9', series: 'H' },
  { id: 'H20', name: '糖果粉', hex: '#FF69B4', series: 'H' },
  { id: 'H21', name: '草莓粉', hex: '#FF6B9D', series: 'H' },
  { id: 'H22', name: '蜜桃粉', hex: '#FFAB91', series: 'H' },
  { id: 'H23', name: '肉粉', hex: '#FFCCBC', series: 'H' },
  { id: 'H24', name: '淡粉', hex: '#FFCDD2', series: 'H' },
  { id: 'H25', name: '婴儿粉', hex: '#F8BBD9', series: 'H' },

  // I系列 - 白色/灰色系
  { id: 'I01', name: '白色', hex: '#FFFFFF', series: 'I' },
  { id: 'I02', name: '象牙白', hex: '#FFFFF0', series: 'I' },
  { id: 'I03', name: '米白', hex: '#FAF9F6', series: 'I' },
  { id: 'I04', name: '珍珠白', hex: '#F7F7F7', series: 'I' },
  { id: 'I05', name: '雪白', hex: '#FFFAFA', series: 'I' },
  { id: 'I06', name: '淡灰', hex: '#ECEFF1', series: 'I' },
  { id: 'I07', name: '浅灰', hex: '#CFD8DC', series: 'I' },
  { id: 'I08', name: '灰色', hex: '#9E9E9E', series: 'I' },
  { id: 'I09', name: '中灰', hex: '#757575', series: 'I' },
  { id: 'I10', name: '深灰', hex: '#616161', series: 'I' },
  { id: 'I11', name: '炭灰', hex: '#424242', series: 'I' },
  { id: 'I12', name: '黑色', hex: '#212121', series: 'I' },
  { id: 'I13', name: '纯黑', hex: '#000000', series: 'I' },
  { id: 'I14', name: '银灰', hex: '#B0BEC5', series: 'I' },
  { id: 'I15', name: '蓝灰', hex: '#90A4AE', series: 'I' },
  { id: 'I16', name: '绿灰', hex: '#78909C', series: 'I' },
  { id: 'I17', name: '粉灰', hex: '#BCAAA4', series: 'I' },
  { id: 'I18', name: '暖灰', hex: '#A1887F', series: 'I' },
  { id: 'I19', name: '冷灰', hex: '#78909C', series: 'I' },
  { id: 'I20', name: '石板灰', hex: '#546E7A', series: 'I' },
  { id: 'I21', name: '雾灰', hex: '#B0BEC5', series: 'I' },
  { id: 'I22', name: '烟灰', hex: '#90A4AE', series: 'I' },
  { id: 'I23', name: '暗灰', hex: '#37474F', series: 'I' },
  { id: 'I24', name: '浅炭灰', hex: '#455A64', series: 'I' },
  { id: 'I25', name: '深炭灰', hex: '#263238', series: 'I' },
]

export const colorSeries = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I']

export function getColorsBySeries(series: string): ColorEntry[] {
  return artkalColors.filter(c => c.series === series)
}
```

---

## Task 4: 画布组件

**Files:**
- Create: `src/components/Canvas.tsx`
- Create: `src/utils/colorUtils.ts`

- [ ] **Step 1: 创建颜色工具函数**

创建 `src/utils/colorUtils.ts`:

```typescript
// 将 hex 颜色转换为 RGB
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 0, g: 0, b: 0 }
}

// RGB 转 HEX
export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('')
}

// 计算 CIE Delta E 2000 色差
export function deltaE2000(
  rgb1: { r: number; g: number; b: number },
  rgb2: { r: number; g: number; b: number }
): number {
  // RGB 转 Lab
  const lab1 = rgbToLab(rgb1)
  const lab2 = rgbToLab(rgb2)

  // 计算 Delta E 2000
  const L1 = lab1.L, a1 = lab1.a, b1 = lab1.b
  const L2 = lab2.L, a2 = lab2.a, b2 = lab2.b

  const kL = 1, kC = 1, kH = 1

  const C1 = Math.sqrt(a1 * a1 + b1 * b1)
  const C2 = Math.sqrt(a2 * a2 + b2 * b2)
  const Cb = (C1 + C2) / 2

  const G = 0.5 * (1 - Math.sqrt(Math.pow(Cb, 7) / (Math.pow(Cb, 7) + Math.pow(25, 7))))

  const a1p = a1 * (1 + G)
  const a2p = a2 * (1 + G)

  const C1p = Math.sqrt(a1p * a1p + b1 * b1)
  const C2p = Math.sqrt(a2p * a2p + b2 * b2)

  const h1p = Math.atan2(b1, a1p) * (180 / Math.PI)
  const h2p = Math.atan2(b2, a2p) * (180 / Math.PI)

  const HLp = Math.abs(h1p - h2p) > 180 
    ? 360 - Math.abs(h1p - h2p) 
    : Math.abs(h1p - h2p)

  const Lpdelta = L2 - L1
  const Cpdelta = C2p - C1p
  const Hpd = Math.sqrt(Math.pow(L2 - L1, 2) + Math.pow(C2p - C1p, 2))
  const HpdValue = h1p + h2p > 360 ? 2 * 360 - (h1p + h2p) : h1p + h2p
  const Hlp = h2p - h1p
  const Hcp = Math.abs(Hlp) > 180 ? 360 - Math.abs(Hlp) : Math.abs(Hlp)

  const Lpbar = (L1 + L2) / 2
  const Cpbar = (C1p + C2p) / 2
  const Hpbar = HpdValue < 180 ? (h1p + h2p) / 2 : HpdValue / 2

  const T = (
    1 -
    0.17 * Math.cos((Hpbar - 30) * (Math.PI / 180)) +
    0.24 * Math.cos((2 * Hpbar) * (Math.PI / 180)) +
    0.32 * Math.cos((3 * Hpbar + 6) * (Math.PI / 180)) -
    0.2 * Math.cos((4 * Hpbar - 63) * (Math.PI / 180))
  )

  const SL = 1 + (0.015 * Math.pow(Lpbar - 50, 2)) / Math.sqrt(20 + Math.pow(Lpbar - 50, 2))
  const SC = 1 + 0.045 * Cpbar
  const SH = 1 + 0.015 * Cpbar * T

  const dTheta = 30 * Math.exp(-Math.pow((Hpbar - 275) / 25, 2))
  const RC = 2 * Math.sqrt(Math.pow(Cpbar, 7) / (Math.pow(Cpbar, 7) + Math.pow(25, 7)))
  const RT = -RC * Math.sin((2 * dTheta) * (Math.PI / 180))

  return Math.sqrt(
    Math.pow(Lpdelta / (kL * SL), 2) +
    Math.pow(Cpdelta / (kC * SC), 2) +
    Math.pow(Hcp / (kH * SH), 2) +
    RT * (Cpdelta / (kC * SC)) * (Hcp / (kH * SH))
  )
}

// RGB 转 Lab
function rgbToLab(rgb: { r: number; g: number; b: number }): { L: number; a: number; b: number } {
  // RGB 转 XYZ
  let r = rgb.r / 255
  let g = rgb.g / 255
  let b = rgb.b / 255

  r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92
  g = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92
  b = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92

  const x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047
  const y = (r * 0.2126729 + g * 0.7151522 + b * 0.0721750) / 1.00000
  const z = (r * 0.0193339 + g * 0.1191920 + b * 0.9503041) / 1.08883

  const fx = x > 0.008856 ? Math.pow(x, 1 / 3) : 7.787 * x + 16 / 116
  const fy = y > 0.008856 ? Math.pow(y, 1 / 3) : 7.787 * y + 16 / 116
  const fz = z > 0.008856 ? Math.pow(z, 1 / 3) : 7.787 * z + 16 / 116

  return {
    L: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  }
}

// 找到最近的 Artkal 颜色
export function findClosestColor(
  rgb: { r: number; g: number; b: number },
  colorList: { hex: string }[]
): number {
  let minDelta = Infinity
  let closestIndex = 0

  for (let i = 0; i < colorList.length; i++) {
    const targetRgb = hexToRgb(colorList[i].hex)
    const delta = deltaE2000(rgb, targetRgb)
    if (delta < minDelta) {
      minDelta = delta
      closestIndex = i
    }
  }

  return closestIndex
}
```

- [ ] **Step 2: 创建 Canvas 组件**

创建 `src/components/Canvas.tsx`:

```typescript
import { useRef, useEffect, useState, useCallback } from 'react'
import { artkalColors } from '../data/artkalColors'
import { ProjectState } from '../types'

interface CanvasProps {
  state: ProjectState
  onPixelChange: (x: number, y: number, colorIndex: number | null) => void
}

export default function Canvas({ state, onPixelChange }: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null)

  const CELL_SIZE = 12 // 每个像素格的大小

  // 绘制画布
  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')!
    canvas.width = state.width * CELL_SIZE
    canvas.height = state.height * CELL_SIZE

    // 绘制背景（棋盘格表示透明）
    for (let y = 0; y < state.height; y++) {
      for (let x = 0; x < state.width; x++) {
        const isLight = (x + y) % 2 === 0
        ctx.fillStyle = isLight ? '#f0f0f0' : '#e0e0e0'
        ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE)
      }
    }

    // 绘制像素
    for (let y = 0; y < state.height; y++) {
      for (let x = 0; x < state.width; x++) {
        const colorIndex = state.pixels[y]?.[x]
        if (colorIndex !== null && colorIndex !== undefined) {
          ctx.fillStyle = artkalColors[colorIndex]?.hex || '#ff00ff'
          ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE)
        }
      }
    }

    // 绘制网格线
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)'
    ctx.lineWidth = 0.5
    for (let x = 0; x <= state.width; x++) {
      ctx.beginPath()
      ctx.moveTo(x * CELL_SIZE, 0)
      ctx.lineTo(x * CELL_SIZE, canvas.height)
      ctx.stroke()
    }
    for (let y = 0; y <= state.height; y++) {
      ctx.beginPath()
      ctx.moveTo(0, y * CELL_SIZE)
      ctx.lineTo(canvas.width, y * CELL_SIZE)
      ctx.stroke()
    }

    // 绘制悬停高亮
    if (hoverPos && hoverPos.x >= 0 && hoverPos.x < state.width && 
        hoverPos.y >= 0 && hoverPos.y < state.height) {
      ctx.strokeStyle = '#3B82F6'
      ctx.lineWidth = 2
      ctx.strokeRect(
        hoverPos.x * CELL_SIZE + 1,
        hoverPos.y * CELL_SIZE + 1,
        CELL_SIZE - 2,
        CELL_SIZE - 2
      )
    }
  }, [state, hoverPos])

  useEffect(() => {
    draw()
  }, [draw])

  // 获取鼠标位置对应的格子
  const getGridPos = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    const x = Math.floor((e.clientX - rect.left) / CELL_SIZE)
    const y = Math.floor((e.clientY - rect.top) / CELL_SIZE)
    return { x, y }
  }, [])

  // 填充连通区域
  const floodFill = useCallback((startX: number, startY: number, newColor: number | null) => {
    const targetColor = state.pixels[startY]?.[startX]
    if (targetColor === newColor) return

    const stack: [number, number][] = [[startX, startY]]
    const visited = new Set<string>()
    const newPixels = state.pixels.map(row => [...row])

    while (stack.length > 0) {
      const [x, y] = stack.pop()!
      const key = `${x},${y}`
      
      if (visited.has(key)) continue
      if (x < 0 || x >= state.width || y < 0 || y >= state.height) continue
      if (newPixels[y][x] !== targetColor) continue

      visited.add(key)
      newPixels[y][x] = newColor

      stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1])
    }

    // 更新状态
    newPixels.forEach((row, y) => {
      row.forEach((color, x) => {
        if (color !== state.pixels[y][x]) {
          onPixelChange(x, y, color)
        }
      })
    })
  }, [state.pixels, state.width, state.height, onPixelChange])

  // 绘制笔画
  const paint = useCallback((x: number, y: number) => {
    if (!state.hasImage) return

    const { selectedTool, selectedColorIndex, brushSize } = state

    if (selectedTool === 'fill') {
      floodFill(x, y, selectedColorIndex)
      return
    }

    if (selectedTool === 'picker') {
      const colorIndex = state.pixels[y]?.[x]
      if (colorIndex !== null && colorIndex !== undefined) {
        onPixelChange(x, y, colorIndex) // 这个会触发 picker 的特殊处理
      }
      return
    }

    const newColor = selectedTool === 'eraser' ? null : selectedColorIndex
    const halfBrush = Math.floor(brushSize / 2)

    for (let dy = -halfBrush; dy <= halfBrush; dy++) {
      for (let dx = -halfBrush; dx <= halfBrush; dx++) {
        const nx = x + dx
        const ny = y + dy
        if (nx >= 0 && nx < state.width && ny >= 0 && ny < state.height) {
          onPixelChange(nx, ny, newColor)
        }
      }
    }
  }, [state, onPixelChange, floodFill])

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const pos = getGridPos(e)
    if (!pos) return

    if (state.selectedTool === 'picker') {
      const colorIndex = state.pixels[pos.y]?.[pos.x]
      if (colorIndex !== null && colorIndex !== undefined) {
        // 取色器选中颜色后切换到画笔
        onPixelChange(-1, -1, colorIndex) // 特殊信号表示取色
      }
      return
    }

    setIsDrawing(true)
    paint(pos.x, pos.y)
  }, [getGridPos, state, paint, onPixelChange])

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const pos = getGridPos(e)
    if (!pos) return

    setHoverPos(pos)

    if (isDrawing) {
      paint(pos.x, pos.y)
    }
  }, [getGridPos, isDrawing, paint])

  const handleMouseUp = useCallback(() => {
    setIsDrawing(false)
  }, [])

  const handleMouseLeave = useCallback(() => {
    setHoverPos(null)
    setIsDrawing(false)
  }, [])

  if (!state.hasImage) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-100">
        <div className="text-center text-gray-400">
          <svg className="w-24 h-24 mx-auto mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="text-lg">上传图片开始转换</p>
          <p className="text-sm mt-1">支持 JPG、PNG、WebP 格式</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-auto p-4 bg-gray-100 flex items-center justify-center">
      <div 
        ref={containerRef}
        className="bg-white shadow-lg rounded-lg overflow-hidden"
        style={{ padding: '8px' }}
      >
        <canvas
          ref={canvasRef}
          className="cursor-crosshair"
          style={{ 
            imageRendering: 'pixelated',
            maxWidth: '100%',
            height: 'auto'
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
        />
      </div>
    </div>
  )
}
```

---

## Task 5: 右侧调整栏组件

**Files:**
- Create: `src/components/Sidebar.tsx`
- Create: `src/components/QualitySelector.tsx`
- Create: `src/components/ToolPalette.tsx`
- Create: `src/components/BrushSlider.tsx`
- Create: `src/components/ColorPalette.tsx`
- Create: `src/components/StatsPanel.tsx`

- [ ] **Step 1: 创建 QualitySelector 组件**

创建 `src/components/QualitySelector.tsx`:

```typescript
import { QualityLevel } from '../types'

interface QualitySelectorProps {
  levels: QualityLevel[]
  selectedIndex: number
  onSelect: (index: number) => void
  disabled?: boolean
}

export default function QualitySelector({ levels, selectedIndex, onSelect, disabled }: QualitySelectorProps) {
  return (
    <div className="mb-4">
      <h3 className="text-sm font-medium text-gray-700 mb-2">清晰度</h3>
      <div className="grid grid-cols-2 gap-2">
        {levels.map((level, index) => (
          <button
            key={level.label}
            onClick={() => onSelect(index)}
            disabled={disabled}
            className={`
              px-3 py-2 rounded-lg text-sm font-medium transition-colors
              ${selectedIndex === index
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            {level.label}
            <span className="block text-xs opacity-75">{level.size}×{level.size}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: 创建 ToolPalette 组件**

创建 `src/components/ToolPalette.tsx`:

```typescript
import { Pencil, Eraser, Pipette, PaintBucket } from 'lucide-react'
import { Tool } from '../types'

interface ToolPaletteProps {
  selectedTool: Tool
  onSelect: (tool: Tool) => void
}

const tools: { id: Tool; icon: React.ReactNode; label: string }[] = [
  { id: 'pen', icon: <Pencil className="w-5 h-5" />, label: '画笔' },
  { id: 'eraser', icon: <Eraser className="w-5 h-5" />, label: '橡皮' },
  { id: 'picker', icon: <Pipette className="w-5 h-5" />, label: '取色' },
  { id: 'fill', icon: <PaintBucket className="w-5 h-5" />, label: '填充' },
]

export default function ToolPalette({ selectedTool, onSelect }: ToolPaletteProps) {
  return (
    <div className="mb-4">
      <h3 className="text-sm font-medium text-gray-700 mb-2">工具</h3>
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
        {tools.map(tool => (
          <button
            key={tool.id}
            onClick={() => onSelect(tool.id)}
            title={tool.label}
            className={`
              flex-1 flex items-center justify-center py-2 rounded-md transition-colors
              ${selectedTool === tool.id
                ? 'bg-white text-blue-500 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
              }
            `}
          >
            {tool.icon}
          </button>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: 创建 BrushSlider 组件**

创建 `src/components/BrushSlider.tsx`:

```typescript
interface BrushSliderProps {
  value: number
  onChange: (size: number) => void
  disabled?: boolean
}

export default function BrushSlider({ value, onChange, disabled }: BrushSliderProps) {
  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-gray-700">画笔粗细</h3>
        <span className="text-sm text-gray-500">{value}px</span>
      </div>
      <input
        type="range"
        min={1}
        max={5}
        value={value}
        onChange={e => onChange(parseInt(e.target.value))}
        disabled={disabled}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
      />
      <div className="flex justify-between text-xs text-gray-400 mt-1">
        <span>1</span>
        <span>2</span>
        <span>3</span>
        <span>4</span>
        <span>5</span>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: 创建 ColorPalette 组件**

创建 `src/components/ColorPalette.tsx`:

```typescript
import { useState } from 'react'
import { artkalColors, colorSeries, getColorsBySeries } from '../data/artkalColors'
import { ColorEntry } from '../types'

interface ColorPaletteProps {
  selectedIndex: number | null
  onSelect: (index: number) => void
}

export default function ColorPalette({ selectedIndex, onSelect }: ColorPaletteProps) {
  const [activeSeries, setActiveSeries] = useState('A')
  const [searchTerm, setSearchTerm] = useState('')
  
  const colors = getColorsBySeries(activeSeries)
  const selectedColor = selectedIndex !== null ? artkalColors[selectedIndex] : null

  const filteredColors = searchTerm
    ? artkalColors.filter(c => 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.id.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : colors

  const getGlobalIndex = (color: ColorEntry) => {
    return artkalColors.findIndex(c => c.id === color.id)
  }

  return (
    <div className="mb-4">
      <h3 className="text-sm font-medium text-gray-700 mb-2">Artkal 色板库</h3>
      
      {/* 当前选中颜色 */}
      {selectedColor && (
        <div className="flex items-center gap-2 mb-3 p-2 bg-gray-50 rounded-lg">
          <div 
            className="w-8 h-8 rounded border-2 border-gray-300 shadow-inner"
            style={{ backgroundColor: selectedColor.hex }}
          />
          <div>
            <p className="text-sm font-medium">{selectedColor.name}</p>
            <p className="text-xs text-gray-500">{selectedColor.id}</p>
          </div>
        </div>
      )}

      {/* 搜索框 */}
      <input
        type="text"
        placeholder="搜索颜色..."
        value={searchTerm}
        onChange={e => setSearchTerm(e.target.value)}
        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {/* 系列标签 */}
      {!searchTerm && (
        <div className="flex flex-wrap gap-1 mb-3">
          {colorSeries.map(series => (
            <button
              key={series}
              onClick={() => setActiveSeries(series)}
              className={`
                w-8 h-8 rounded text-sm font-bold transition-colors
                ${activeSeries === series
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }
              `}
            >
              {series}
            </button>
          ))}
        </div>
      )}

      {/* 颜色网格 */}
      <div className="grid grid-cols-6 gap-1.5 max-h-64 overflow-y-auto p-1">
        {filteredColors.map(color => {
          const globalIndex = searchTerm 
            ? artkalColors.indexOf(color)
            : getGlobalIndex(color)
          return (
            <button
              key={color.id}
              onClick={() => onSelect(globalIndex)}
              title={`${color.name} (${color.id})`}
              className={`
                w-full aspect-square rounded-md border-2 transition-all hover:scale-110
                ${selectedIndex === globalIndex
                  ? 'border-blue-500 ring-2 ring-blue-300'
                  : 'border-gray-200'
                }
              `}
              style={{ backgroundColor: color.hex }}
            />
          )
        })}
      </div>
    </div>
  )
}
```

- [ ] **Step 5: 创建 StatsPanel 组件**

创建 `src/components/StatsPanel.tsx`:

```typescript
import { useMemo } from 'react'
import { artkalColors } from '../data/artkalColors'
import { ProjectState } from '../types'

interface StatsPanelProps {
  state: ProjectState
}

export default function StatsPanel({ state }: StatsPanelProps) {
  const stats = useMemo(() => {
    const counts: Record<number, number> = {}
    let total = 0

    state.pixels.forEach(row => {
      row.forEach(colorIndex => {
        if (colorIndex !== null) {
          counts[colorIndex] = (counts[colorIndex] || 0) + 1
          total++
        }
      })
    })

    const sorted = Object.entries(counts)
      .map(([index, count]) => ({
        color: artkalColors[parseInt(index)],
        count,
      }))
      .filter(item => item.color)
      .sort((a, b) => b.count - a.count)

    return { total, colorCount: sorted.length, breakdown: sorted }
  }, [state.pixels])

  if (!state.hasImage) {
    return (
      <div className="text-center text-gray-400 py-4">
        上传图片后显示统计
      </div>
    )
  }

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-700 mb-2">统计信息</h3>
      
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-blue-50 rounded-lg p-3 text-center">
          <p className="text-2xl font-bold text-blue-600">{stats.total.toLocaleString()}</p>
          <p className="text-xs text-gray-500">总拼豆数</p>
        </div>
        <div className="bg-green-50 rounded-lg p-3 text-center">
          <p className="text-2xl font-bold text-green-600">{stats.colorCount}</p>
          <p className="text-xs text-gray-500">使用颜色数</p>
        </div>
      </div>

      {stats.breakdown.length > 0 && (
        <div className="max-h-48 overflow-y-auto">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-white">
              <tr className="text-gray-500 border-b">
                <th className="text-left py-1">颜色</th>
                <th className="text-right py-1">数量</th>
              </tr>
            </thead>
            <tbody>
              {stats.breakdown.map(({ color, count }) => (
                <tr key={color.id} className="border-b border-gray-50">
                  <td className="py-1">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-4 h-4 rounded border border-gray-200"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span className="truncate">{color.name}</span>
                    </div>
                  </td>
                  <td className="text-right py-1 font-medium">{count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 6: 创建 Sidebar 组件**

创建 `src/components/Sidebar.tsx`:

```typescript
import QualitySelector from './QualitySelector'
import ToolPalette from './ToolPalette'
import BrushSlider from './BrushSlider'
import ColorPalette from './ColorPalette'
import StatsPanel from './StatsPanel'
import { QualityLevel, ProjectState, Tool } from '../types'

interface SidebarProps {
  qualityLevels: QualityLevel[]
  qualityIndex: number
  onQualityChange: (index: number) => void
  state: ProjectState
  onToolChange: (tool: Tool) => void
  onBrushSizeChange: (size: number) => void
  onColorSelect: (index: number) => void
}

export default function Sidebar({
  qualityLevels,
  qualityIndex,
  onQualityChange,
  state,
  onToolChange,
  onBrushSizeChange,
  onColorSelect,
}: SidebarProps) {
  return (
    <aside className="w-80 bg-white border-l border-gray-200 overflow-y-auto">
      <div className="p-4">
        <QualitySelector
          levels={qualityLevels}
          selectedIndex={qualityIndex}
          onSelect={onQualityChange}
          disabled={state.hasImage}
        />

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
```

---

## Task 6: 导出功能

**Files:**
- Create: `src/hooks/useExport.ts`
- Modify: `src/components/Toolbar.tsx`
- Create: `src/components/ExportModal.tsx`

- [ ] **Step 1: 创建导出 Hook**

创建 `src/hooks/useExport.ts`:

```typescript
import { useCallback } from 'react'
import { jsPDF } from 'jspdf'
import { artkalColors } from '../data/artkalColors'
import { ProjectState } from '../types'

const CELL_SIZE = 10
const MAX_PAGE_SIZE = 280 // A4 可用区域

export function useExport() {
  const exportPNG = useCallback((
    canvasRef: React.RefObject<HTMLCanvasElement>,
    state: ProjectState
  ) => {
    const canvas = canvasRef.current
    if (!canvas) return

    // 创建导出用的临时 canvas
    const exportCanvas = document.createElement('canvas')
    exportCanvas.width = state.width * CELL_SIZE
    exportCanvas.height = state.height * CELL_SIZE
    const ctx = exportCanvas.getContext('2d')!
    
    // 绘制背景
    for (let y = 0; y < state.height; y++) {
      for (let x = 0; x < state.width; x++) {
        const isLight = (x + y) % 2 === 0
        ctx.fillStyle = isLight ? '#ffffff' : '#f5f5f5'
        ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE)
      }
    }
    
    // 绘制像素
    for (let y = 0; y < state.height; y++) {
      for (let x = 0; x < state.width; x++) {
        const colorIndex = state.pixels[y]?.[x]
        if (colorIndex !== null && colorIndex !== undefined) {
          ctx.fillStyle = artkalColors[colorIndex]?.hex || '#ff00ff'
          ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE)
        }
      }
    }

    // 下载
    const link = document.createElement('a')
    link.download = `perler-${state.width}x${state.height}.png`
    link.href = exportCanvas.toDataURL('image/png')
    link.click()
  }, [])

  const exportPDF = useCallback((
    pixels: (number | null)[][],
    width: number,
    height: number
  ) => {
    const pdf = new jsPDF('p', 'mm', 'a4')
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const margin = 15
    const contentWidth = pageWidth - margin * 2
    const contentHeight = pageHeight - margin * 2 - 30 // 留出图例空间

    // 计算每页网格尺寸
    const cellsPerRow = Math.floor(contentWidth / CELL_SIZE)
    const cellsPerCol = Math.floor(contentHeight / CELL_SIZE)
    const pagesX = Math.ceil(width / cellsPerRow)
    const pagesY = Math.ceil(height / cellsPerCol)

    // 统计颜色
    const counts: Record<number, number> = {}
    let total = 0
    pixels.forEach(row => {
      row.forEach(colorIndex => {
        if (colorIndex !== null) {
          counts[colorIndex] = (counts[colorIndex] || 0) + 1
          total++
        }
      })
    })

    // 添加首页 - 统计信息
    pdf.setFontSize(20)
    pdf.text('Perler Studio - 拼豆图', pageWidth / 2, 25, { align: 'center' })
    
    pdf.setFontSize(12)
    pdf.text(`尺寸: ${width} × ${height}`, margin, 40)
    pdf.text(`总拼豆数: ${total.toLocaleString()}`, margin, 48)
    pdf.text(`使用颜色数: ${Object.keys(counts).length}`, margin, 56)

    // 添加图例页
    pdf.addPage()
    pdf.setFontSize(16)
    pdf.text('颜色对照表', margin, 20)

    let yPos = 30
    const colWidth = contentWidth / 2
    let col = 0

    const sortedColors = Object.entries(counts)
      .map(([index, count]) => ({
        color: artkalColors[parseInt(index)],
        count,
      }))
      .filter(item => item.color)
      .sort((a, b) => b.count - a.count)

    sortedColors.forEach(({ color, count }) => {
      if (yPos > pageHeight - 30) {
        yPos = 20
        col = 1
      }

      const xPos = margin + col * colWidth

      // 颜色方块
      pdf.setFillColor(color!.hex)
      pdf.rect(xPos, yPos, 5, 5, 'F')

      // 边框
      pdf.setDrawColor(0)
      pdf.rect(xPos, yPos, 5, 5, 'S')

      // 文字
      pdf.setFontSize(8)
      pdf.text(`${color!.name} (${color!.id}): ${count}`, xPos + 7, yPos + 4)

      yPos += 8
      if (yPos > 28 && col === 0) {
        yPos = 30
        col = 1
      }
    })

    // 添加网格图页面
    for (let py = 0; py < pagesY; py++) {
      for (let px = 0; px < pagesX; px++) {
        pdf.addPage()
        
        const startX = px * cellsPerRow
        const startY = py * cellsPerCol
        const endX = Math.min(startX + cellsPerRow, width)
        const endY = Math.min(startY + cellsPerCol, height)
        const gridWidth = endX - startX
        const gridHeight = endY - startY

        // 标题
        pdf.setFontSize(10)
        pdf.text(
          `网格图 (第 ${py * pagesX + px + 1}/${pagesX * pagesY} 页)`,
          pageWidth / 2, 12, { align: 'center' }
        )
        pdf.text(
          `行列: ${startX}-${endX - 1} × ${startY}-${endY - 1}`,
          pageWidth / 2, 18, { align: 'center' }
        )

        // 绘制网格
        const gridStartY = 25
        const gridStartX = margin

        for (let y = startY; y < endY; y++) {
          for (let x = startX; x < endX; x++) {
            const colorIndex = pixels[y]?.[x]
            const cellX = gridStartX + (x - startX) * CELL_SIZE
            const cellY = gridStartY + (y - startY) * CELL_SIZE

            if (colorIndex !== null && colorIndex !== undefined) {
              pdf.setFillColor(artkalColors[colorIndex]?.hex || '#ff00ff')
              pdf.rect(cellX, cellY, CELL_SIZE, CELL_SIZE, 'F')
            }

            pdf.setDrawColor(200)
            pdf.rect(cellX, cellY, CELL_SIZE, CELL_SIZE, 'S')
          }
        }

        // 行号
        pdf.setFontSize(6)
        for (let x = startX; x < endX; x++) {
          if (x % 5 === 0) {
            const cellX = gridStartX + (x - startX) * CELL_SIZE + CELL_SIZE / 2
            pdf.text(String(x), cellX, gridStartY - 2, { align: 'center' })
          }
        }

        // 列号
        for (let y = startY; y < endY; y++) {
          if (y % 5 === 0) {
            const cellY = gridStartY + (y - startY) * CELL_SIZE + CELL_SIZE / 2
            pdf.text(String(y), gridStartX - 2, cellY, { align: 'right' })
          }
        }
      }
    }

    pdf.save(`perler-${width}x${height}.pdf`)
  }, [])

  return { exportPNG, exportPDF }
}
```

- [ ] **Step 2: 创建 ExportModal 组件**

创建 `src/components/ExportModal.tsx`:

```typescript
import { X } from 'lucide-react'

interface ExportModalProps {
  isOpen: boolean
  onClose: () => void
  onExportPNG: () => void
  onExportPDF: () => void
}

export default function ExportModal({ isOpen, onClose, onExportPNG, onExportPDF }: ExportModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-80 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold">导出</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => {
              onExportPNG()
              onClose()
            }}
            className="w-full py-3 px-4 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
          >
            <span>导出 PNG</span>
          </button>
          
          <button
            onClick={() => {
              onExportPDF()
              onClose()
            }}
            className="w-full py-3 px-4 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors flex items-center justify-center gap-2"
          >
            <span>导出 PDF</span>
          </button>
        </div>
      </div>
    </div>
  )
}
```

---

## Task 7: 图片转换逻辑

**Files:**
- Create: `src/hooks/useImageProcessor.ts`

- [ ] **Step 1: 创建图片处理 Hook**

创建 `src/hooks/useImageProcessor.ts`:

```typescript
import { useCallback } from 'react'
import { artkalColors } from '../data/artkalColors'
import { findClosestColor } from '../utils/colorUtils'
import { QualityLevel } from '../types'

export function useImageProcessor() {
  const processImage = useCallback((
    imageData: ImageData,
    size: number
  ): (number | null)[][] => {
    const { data, width, height } = imageData
    
    // 计算缩放后的尺寸（保持宽高比）
    const aspectRatio = width / height
    let targetWidth = size
    let targetHeight = size
    
    if (aspectRatio > 1) {
      targetHeight = Math.round(size / aspectRatio)
    } else {
      targetWidth = Math.round(size * aspectRatio)
    }

    // 缩放图片
    const scaledData = scaleImageData(data, width, height, targetWidth, targetHeight)
    
    // 转换像素
    const pixels: (number | null)[][] = []
    
    for (let y = 0; y < targetHeight; y++) {
      const row: (number | null)[] = []
      for (let x = 0; x < targetWidth; x++) {
        const idx = (y * targetWidth + x) * 4
        const r = scaledData[idx]
        const g = scaledData[idx + 1]
        const b = scaledData[idx + 2]
        const a = scaledData[idx + 3]

        // 跳过透明像素
        if (a < 128) {
          row.push(null)
          continue
        }

        // 找到最接近的 Artkal 颜色
        const colorIndex = findClosestColor({ r, g, b }, artkalColors)
        row.push(colorIndex)
      }
      pixels.push(row)
    }

    return pixels
  }, [])

  return { processImage }
}

// 简单的双线性插值缩放
function scaleImageData(
  data: Uint8ClampedArray,
  srcWidth: number,
  srcHeight: number,
  targetWidth: number,
  targetHeight: number
): Uint8ClampedArray {
  const result = new Uint8ClampedArray(targetWidth * targetHeight * 4)
  
  const xRatio = srcWidth / targetWidth
  const yRatio = srcHeight / targetHeight

  for (let y = 0; y < targetHeight; y++) {
    for (let x = 0; x < targetWidth; x++) {
      const srcX = Math.floor(x * xRatio)
      const srcY = Math.floor(y * yRatio)
      const srcIdx = (srcY * srcWidth + srcX) * 4
      
      const dstIdx = (y * targetWidth + x) * 4
      
      result[dstIdx] = data[srcIdx]
      result[dstIdx + 1] = data[srcIdx + 1]
      result[dstIdx + 2] = data[srcIdx + 2]
      result[dstIdx + 3] = data[srcIdx + 3]
    }
  }

  return result
}
```

---

## Task 8: 集成与测试

- [ ] **Step 1: 更新 App.tsx 集成所有功能**

更新 `src/App.tsx`:

```typescript
import { useState, useCallback, useRef } from 'react'
import Toolbar from './components/Toolbar'
import Canvas from './components/Canvas'
import Sidebar from './components/Sidebar'
import StatusBar from './components/StatusBar'
import ExportModal from './components/ExportModal'
import { useImageProcessor } from './hooks/useImageProcessor'
import { useExport } from './hooks/useExport'
import { Tool, ProjectState } from './types'

const QUALITY_LEVELS = [
  { label: '低', size: 32 },
  { label: '中', size: 64 },
  { label: '高', size: 96 },
  { label: '超高', size: 128 },
]

function App() {
  const [state, setState] = useState<ProjectState>({
    width: 32,
    height: 32,
    pixels: Array(32).fill(null).map(() => Array(32).fill(null)),
    selectedTool: 'pen',
    brushSize: 1,
    selectedColorIndex: null,
    hasImage: false,
  })

  const [qualityIndex, setQualityIndex] = useState(0)
  const [showExportModal, setShowExportModal] = useState(false)
  
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { processImage } = useImageProcessor()
  const { exportPNG, exportPDF } = useExport()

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
    // 特殊处理：取色器
    if (x === -1 && y === -1 && colorIndex !== null) {
      setState(prev => ({
        ...prev,
        selectedColorIndex: colorIndex,
        selectedTool: 'pen', // 切换回画笔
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

  const handleQualityChange = useCallback((index: number) => {
    setQualityIndex(index)
  }, [])

  const handleReset = useCallback(() => {
    setState(prev => ({
      ...prev,
      pixels: Array(prev.height).fill(null).map(() => Array(prev.width).fill(null)),
      hasImage: false,
    }))
  }, [])

  const handleExportPNG = useCallback(() => {
    if (canvasRef.current) {
      // 临时绘制到 canvasRef 然后导出
      const tempCanvas = document.createElement('canvas')
      tempCanvas.width = state.width * 12
      tempCanvas.height = state.height * 12
      const ctx = tempCanvas.getContext('2d')!
      
      // 绘制
      for (let y = 0; y < state.height; y++) {
        for (let x = 0; x < state.width; x++) {
          const colorIndex = state.pixels[y]?.[x]
          if (colorIndex !== null) {
            ctx.fillStyle = artkalColors[colorIndex]?.hex || '#ff00ff'
            ctx.fillRect(x * 12, y * 12, 12, 12)
          }
        }
      }
      
      const link = document.createElement('a')
      link.download = `perler-${state.width}x${state.height}.png`
      link.href = tempCanvas.toDataURL('image/png')
      link.click()
    }
  }, [state])

  const handleExportPDF = useCallback(() => {
    exportPDF(state.pixels, state.width, state.height)
  }, [state, exportPDF])

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <Toolbar
        onImageUpload={handleImageUpload}
        onReset={handleReset}
        onExportPNG={() => setShowExportModal(true)}
        onExportPDF={() => setShowExportModal(true)}
      />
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
      
      <ExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        onExportPNG={handleExportPNG}
        onExportPDF={handleExportPDF}
      />
    </div>
  )
}

import { artkalColors } from './data/artkalColors'

export default App
```

- [ ] **Step 2: 创建 README.md**

创建 `README.md`:

```markdown
# Perler Studio - 拼豆图片转换工具

一个将图片转换为拼豆（Percraft/Perler Beads）风格像素图的在线工具。

## 功能特性

- 📤 **图片上传**: 支持 JPG、PNG、WebP 格式
- 🎨 **智能转换**: 基于 CIE Delta E 2000 色差算法，自动匹配 Artkal 色板
- ✏️ **编辑工具**: 画笔、橡皮擦、取色器、填充工具
- 📊 **清晰度调节**: 32×32 到 128×128 多档可选
- 🎯 **Artkal 色板库**: 200+ 官方颜色，按字母系列分类
- 📈 **统计面板**: 实时显示总拼豆数和每种颜色数量
- 📥 **导出功能**: PNG 图片和 PDF 图纸

## 使用说明

### 上传图片
1. 点击顶部「上传图片」按钮
2. 选择 JPG、PNG 或 WebP 格式的图片
3. 等待自动转换完成

### 选择清晰度
- **低**: 32×32 像素，约 1,000 颗拼豆
- **中**: 64×64 像素，约 4,000 颗拼豆
- **高**: 96×96 像素，约 9,000 颗拼豆
- **超高**: 128×128 像素，约 16,000 颗拼豆

### 编辑图片
- **画笔**: 选择颜色后在画布上绘制
- **橡皮擦**: 擦除单个像素
- **取色器**: 从画布吸取颜色
- **填充**: 填充连通区域

### 画笔粗细
调节画笔大小（1-5 像素），粗细大于 1 时可一次涂抹多个像素

### 导出
- **PNG**: 保存为像素效果图
- **PDF**: 包含网格图、颜色对照表，适合打印制作

## 技术栈

- React 18
- TypeScript
- Vite
- Tailwind CSS
- jsPDF
- CIE Delta E 2000 色差算法

## 本地运行

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## Artkal 色板库

本工具使用 Artkal（国产）品牌色板，包含 9 个系列：

- **A 系列**: 红色系
- **B 系列**: 橙色系
- **C 系列**: 黄色系
- **D 系列**: 绿色系
- **E 系列**: 青色/蓝色系
- **F 系列**: 蓝色系
- **G 系列**: 紫色系
- **H 系列**: 粉色系
- **I 系列**: 白/灰/黑色系

## License

MIT
```

---

## 实施检查清单

- [ ] Task 1: 项目初始化
- [ ] Task 2: 工具栏和状态栏
- [ ] Task 3: Artkal 色板数据
- [ ] Task 4: 画布组件
- [ ] Task 5: 右侧调整栏
- [ ] Task 6: 导出功能
- [ ] Task 7: 图片转换逻辑
- [ ] Task 8: 集成与测试
