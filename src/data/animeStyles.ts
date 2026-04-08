import { AnimeStyle, SizePreset } from '../types/anime'

export const animeStyles: AnimeStyle[] = [
  { 
    id: 'clay', 
    name: '黏土风', 
    icon: '🪴', 
    prompt: 'clay style, 3D render, plasticine texture, cute',
    thumbnail: '/img/styles/clay.png'
  },
  { 
    id: 'sketch', 
    name: '简笔画', 
    icon: '✏️', 
    prompt: 'hand-drawn sketch, line art, simple, charming',
    thumbnail: '/img/styles/sketch.png'
  },
  { 
    id: 'watercolor', 
    name: '水彩风', 
    icon: '🎨', 
    prompt: 'watercolor painting, soft edges, artistic, dreamy',
    thumbnail: '/img/styles/watercolor.png'
  },
  { 
    id: 'cel', 
    name: '赛璐璐', 
    icon: '🌟', 
    prompt: 'cel-shading, anime style, flat colors, clean lines',
    thumbnail: '/img/styles/cel.png'
  },
  { 
    id: 'pixar', 
    name: '皮克斯风', 
    icon: '🎬', 
    prompt: 'Pixar 3D animation style, cartoon, vibrant colors',
    thumbnail: '/img/styles/pixar.png'
  },
  { 
    id: 'chibi', 
    name: 'Q版', 
    icon: '💖', 
    prompt: 'chibi style, cute anime, big eyes, small body, kawaii',
    thumbnail: '/img/styles/chibi.png'
  },
]

export const sizePresets: SizePreset[] = [
  { id: 'avatar', name: '头像', width: 512, height: 512 },
  { id: 'wallpaper', name: '壁纸', width: 1080, height: 1920 },
  { id: 'square', name: '正方形', width: 1024, height: 1024 },
]
