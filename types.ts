export type ResizeMode = 'multiplier' | 'dimensions';

export interface ImageState {
  src: string;
  originalWidth: number;
  originalHeight: number;
  name: string;
}

export interface ResizeSettings {
  mode: ResizeMode;
  multiplier: number;
  width: number;
  height: number;
  maintainAspectRatio: boolean;
}
