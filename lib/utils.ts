import { CONFIG, FramePadding } from './config';
import { PolaroidImage } from './types';

export function validateFile(file: File): { valid: boolean; error?: string } {
  if (!CONFIG.allowedFormats.includes(file.type as any)) {
    return {
      valid: false,
      error: '不支持的文件格式，请上传 JPG、PNG 或 WEBP 格式的图片'
    };
  }

  if (file.size > CONFIG.maxFileSize) {
    return {
      valid: false,
      error: `文件大小超过限制（最大 ${CONFIG.maxFileSize / 1024 / 1024}MB）`
    };
  }

  return { valid: true };
}

export function loadImage(file: File): Promise<PolaroidImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const { width, height } = calculateDimensions(img.width, img.height);
        resolve({
          src: e.target?.result as string,
          file,
          width,
          height
        });
      };
      img.onerror = () => reject(new Error('图片加载失败'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsDataURL(file);
  });
}

function calculateDimensions(originalWidth: number, originalHeight: number): { width: number; height: number } {
  const maxWidth = CONFIG.maxImageWidth;
  const maxHeight = CONFIG.maxImageHeight;

  if (originalWidth <= maxWidth && originalHeight <= maxHeight) {
    return { width: originalWidth, height: originalHeight };
  }

  const widthRatio = maxWidth / originalWidth;
  const heightRatio = maxHeight / originalHeight;
  const ratio = Math.min(widthRatio, heightRatio);

  return {
    width: Math.round(originalWidth * ratio),
    height: Math.round(originalHeight * ratio)
  };
}

export function createPolaroidCanvas(
  image: PolaroidImage,
  padding: FramePadding
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('无法创建 Canvas 上下文');
  }

  const frameWidth = image.width + padding.left + padding.right;
  const frameHeight = image.height + padding.top + padding.bottom;

  canvas.width = frameWidth;
  canvas.height = frameHeight;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, frameWidth, frameHeight);

  const img = new Image();
  img.src = image.src;
  ctx.drawImage(img, padding.left, padding.top, image.width, image.height);

  return canvas;
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename: string = 'polaroid-image.png') {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}