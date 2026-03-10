import { Template } from "./types";

export const TEMPLATES: Template[] = [
  {
    id: 'classic-strip-4',
    name: 'Classic Strip 4',
    width: 400,
    height: 1200,
    backgroundColor: '#ffffff',
    elements: [
      { id: 'p1', type: 'photo', x: 25, y: 25, width: 350, height: 250, rotation: 0, isFixed: true },
      { id: 'p2', type: 'photo', x: 25, y: 300, width: 350, height: 250, rotation: 0, isFixed: true },
      { id: 'p3', type: 'photo', x: 25, y: 575, width: 350, height: 250, rotation: 0, isFixed: true },
      { id: 'p4', type: 'photo', x: 25, y: 850, width: 350, height: 250, rotation: 0, isFixed: true },
      { id: 't1', type: 'text', x: 25, y: 1110, width: 350, height: 80, rotation: 0, content: 'FALL STUDIO', fontSize: 24, color: '#000000', fontFamily: 'Libre Baskerville', textAlign: 'center', verticalAlign: 'middle' }
    ]
  },
  {
    id: 'classic-strip-3',
    name: 'Classic Strip 3',
    width: 400,
    height: 1200,
    backgroundColor: '#ffffff',
    elements: [
      { id: 'p1', type: 'photo', x: 25, y: 50, width: 350, height: 330, rotation: 0, isFixed: true },
      { id: 'p2', type: 'photo', x: 25, y: 430, width: 350, height: 330, rotation: 0, isFixed: true },
      { id: 'p3', type: 'photo', x: 25, y: 810, width: 350, height: 330, rotation: 0, isFixed: true },
      { id: 't1', type: 'text', x: 25, y: 1145, width: 350, height: 50, rotation: 0, content: 'FALL STUDIO', fontSize: 24, color: '#000000', fontFamily: 'Libre Baskerville', textAlign: 'center', verticalAlign: 'middle' }
    ]
  }
];

export const STICKERS = [
  { id: 'heart', url: '❤️' },
  { id: 'star', url: '⭐' },
  { id: 'smile', url: '😊' },
  { id: 'camera', url: '📸' },
  { id: 'cool', url: '😎' },
  { id: 'party', url: '🥳' },
  { id: 'sparkles', url: '✨' },
  { id: 'crown', url: '👑' },
];

export const FRAMES = [
  { id: 'none', name: 'No Frame', url: '' },
  { id: 'classic-white', name: 'Classic White', url: 'https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?q=80&w=1000&auto=format&fit=crop' }, // This is not a transparent frame, but I'll use it as a placeholder
  { id: 'vintage-gold', name: 'Vintage Gold', url: 'https://images.unsplash.com/photo-1513519245088-0e12902e35ca?q=80&w=1000&auto=format&fit=crop' },
  { id: 'modern-black', name: 'Modern Black', url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=1000&auto=format&fit=crop' },
];
