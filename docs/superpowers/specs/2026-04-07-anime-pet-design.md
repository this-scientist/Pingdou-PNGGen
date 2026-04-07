# 萌宠动漫化功能设计

## 1. 概述

在现有「拼豆图片转换工具」基础上，新增「萌宠动漫化」Tab 模式，允许用户上传宠物/人物图片，选择动漫风格模板，自定义输出尺寸，通过 AI API 生成萌版图片。

## 2. 架构设计

### 2.1 模式切换
- 主界面新增 Tab 导航：`[拼豆模式 | 萌宠动漫化]`
- 两个模式共享基础框架（Header、Footer），内容区独立
- 使用 React 状态管理切换模式

### 2.2 项目结构
```
src/
├── components/
│   ├── tabs/              # 新增 Tab 组件
│   │   └── ModeTabs.tsx
│   ├── animeMode/         # 新增 动漫化模式组件
│   │   ├── AnimeMode.tsx  # 主容器
│   │   ├── ImageUploader.tsx
│   │   ├── StyleSelector.tsx
│   │   ├── SizeSelector.tsx
│   │   ├── PreviewPanel.tsx
│   │   └── GenerateButton.tsx
│   └── ...
├── config/
│   └── api.config.ts      # API 配置（用户自定义）
├── data/
│   └── animeStyles.ts     # 动漫模板数据
├── hooks/
│   └── useAnimeGenerator.ts # 图像生成逻辑
├── types/
│   └── anime.ts           # 类型定义
└── App.tsx
```

## 3. 组件设计

### 3.1 ModeTabs 组件
- 两个 Tab 选项：拼豆模式、萌宠动漫化
- 圆角胶囊样式，选中态有高亮背景
- 点击切换显示对应模式内容

### 3.2 ImageUploader 组件
- 拖拽上传区域，支持点击上传
- 支持 JPG、PNG、WebP
- 上传后显示缩略图预览
- 可重新上传替换

### 3.3 StyleSelector 组件
- 横向滚动的模板卡片列表
- 每个卡片包含：图标、名称、缩略预览
- 支持添加自定义模板（入口按钮）
- 默认 6 个模板：
  | ID | 名称 | 图标 | 提示词 |
  |----|------|------|--------|
  | clay | 黏土风 | 🪴 | clay style, 3D render |
  | sketch | 简笔画 | ✏️ | hand-drawn sketch style |
  | watercolor | 水彩风 | 🎨 | watercolor painting style |
  | cel | 赛璐璐 | 🌟 | cel-shading, anime style |
  | pixar | 皮克斯风 | 🎬 | Pixar 3D cartoon style |
  | chibi | Q版 | 💖 | chibi, cute anime style |

### 3.4 SizeSelector 组件
- 宽度、高度输入框（支持自定义数值）
- 预设快捷按钮：头像(512×512)、壁纸(1080×1920)、正方形(1024×1024)
- 保持纵横比选项（可选）

### 3.5 PreviewPanel 组件
- 显示原图与生成结果的对比
- 生成中显示 Loading 动画（可爱的加载指示器）
- 支持下载结果图片

### 3.6 GenerateButton 组件
- 主按钮：✨ 生成萌版图片
- 状态：默认、加载中、完成、错误
- 加载中显示进度或可爱动画

## 4. 配置设计

### 4.1 API 配置文件
```typescript
// src/config/api.config.ts
export const apiConfig = {
  endpoint: import.meta.env.VITE_API_ENDPOINT || '',
  apiKey: import.meta.env.VITE_API_KEY || '',
  timeout: 60000,
  retryCount: 3,
}

export const envTemplate = `# API Configuration
VITE_API_ENDPOINT=https://your-api-endpoint.com
VITE_API_KEY=your-api-key-here
```

### 4.2 模板扩展数据
```typescript
// src/data/animeStyles.ts
export interface AnimeStyle {
  id: string
  name: string
  icon: string
  prompt: string
  thumbnail?: string
}

export const animeStyles: AnimeStyle[] = [
  { id: 'clay', name: '黏土风', icon: '🪴', prompt: 'clay style, 3D render, plasticine texture' },
  { id: 'sketch', name: '简笔画', icon: '✏️', prompt: 'hand-drawn sketch, line art, black and white' },
  { id: 'watercolor', name: '水彩风', icon: '🎨', prompt: 'watercolor painting, soft edges, artistic' },
  { id: 'cel', name: '赛璐璐', icon: '🌟', prompt: 'cel-shading, anime, flat colors, clean lines' },
  { id: 'pixar', name: '皮克斯风', icon: '🎬', prompt: 'Pixar 3D animation style, cartoon, vibrant' },
  { id: 'chibi', name: 'Q版', icon: '💖', prompt: 'chibi style, cute anime, big eyes, small body' },
]

// 用户可在此处添加自定义模板
export const customStyles: AnimeStyle[] = []
```

## 5. 接口设计

### 5.1 生成接口
```typescript
interface GenerateRequest {
  image: string        // Base64 或 URL
  style: string        // 模板 ID
  width: number         // 输出宽度
  height: number        // 输出高度
  prompt?: string       // 可选额外提示
}

interface GenerateResponse {
  success: boolean
  image?: string        // Base64 或 URL
  error?: string
}
```

### 5.2 预留接口位置
```typescript
// src/hooks/useAnimeGenerator.ts
export const generateAnimeImage = async (
  request: GenerateRequest,
  config: typeof apiConfig
): Promise<GenerateResponse> => {
  // TODO: 实现 API 调用逻辑
  // 用户可通过配置文件配置 endpoint 和 apiKey
  throw new Error('API not configured')
}
```

## 6. UI 设计

### 6.1 视觉风格
- 圆角设计（border-radius: 16px）
- 柔和渐变背景
- 粉色系/马卡龙色系配色
- 可爱的图标和微动效
- 卡片式布局，阴影柔和

### 6.2 配色方案
```css
--primary: #FF6B9D;      /* 粉红 */
--secondary: #C44569;    /* 深粉 */
--accent: #FFD93D;       /* 亮黄 */
--bg-gradient: linear-gradient(135deg, #FFF5F8 0%, #F0F4FF 100%);
--card-bg: #FFFFFF;
--text-primary: #333333;
--text-secondary: #666666;
```

### 6.3 响应式设计
- 移动端：垂直堆叠布局
- 平板/桌面：左右分栏布局

## 7. 错误处理

| 场景 | 处理方式 |
|------|----------|
| 未上传图片 | 提示"请先上传图片" |
| 未选择风格 | 提示"请选择一种风格" |
| API 未配置 | 提示配置引导 |
| API 调用失败 | 显示错误信息，支持重试 |
| 图片尺寸过大 | 压缩或提示调整 |

## 8. 后续扩展

- 用户可添加自定义模板（通过配置文件或 UI 入口）
- 历史记录存储
- 多图批量处理
- 更多输出尺寸预设
