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
  // 色卡相关
  colorPaletteId: string;        // 当前色卡 ID
  highlightedColorId: string | null;  // 高亮的颜色 ID
  showColorIds: boolean;          // 是否显示色号
}

// 导出状态
export interface ExportOptions {
  includeGrid: boolean;          // 包含网格线
  includeColorIds: boolean;       // 包含色号
  includeLegend: boolean;         // 包含图例
  backgroundColor: string;         // 背景色
}

// 应用模式
export type AppMode = 'perler' | 'anime';
