import { Type } from "@google/genai";

export interface Photo {
  id: string;
  url: string;
}

export interface LayoutElement {
  id: string;
  type: 'photo' | 'text' | 'sticker';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  content?: string; // For text or sticker ID
  photoId?: string;
  isFixed?: boolean;
  fontSize?: number;
  color?: string;
  fontFamily?: string;
  textAlign?: 'left' | 'center' | 'right';
  verticalAlign?: 'top' | 'middle' | 'bottom';
}

export interface Frame {
  id: string;
  name: string;
  url: string;
}

export interface Template {
  id: string;
  name: string;
  width: number;
  height: number;
  elements: LayoutElement[];
  backgroundColor: string;
  backgroundImage?: string;
  frameUrl?: string;
}
