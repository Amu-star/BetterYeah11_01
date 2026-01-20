export type AppState = 'idle' | 'uploading' | 'sliding' | 'developing' | 'completed' | 'error';

export interface PolaroidImage {
  src: string;
  file: File;
  width: number;
  height: number;
}

export interface FramePadding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface DevelopProgress {
  current: number;
  target: number;
  isAccelerating: boolean;
}