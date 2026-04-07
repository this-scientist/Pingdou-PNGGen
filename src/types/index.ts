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
