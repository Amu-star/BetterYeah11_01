export interface FramePadding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export const CONFIG = {
  slideDuration: 1000,
  developDuration: 4000,
  framePadding: {
    top: 25,
    right: 20,
    bottom: 80,
    left: 20
  },
  acceleratePercent: 0.25,
  shakeThreshold: 15,
  maxFileSize: 10 * 1024 * 1024,
  allowedFormats: ['image/jpeg', 'image/png', 'image/webp'] as const,
  shakeAnimationDuration: 300,
  maxImageWidth: 800,
  maxImageHeight: 800
} as const;