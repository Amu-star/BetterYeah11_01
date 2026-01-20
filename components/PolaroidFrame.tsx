'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { PolaroidImage, AppState, DevelopProgress } from '@/lib/types';
import { CONFIG } from '@/lib/config';
import { createPolaroidCanvas, downloadCanvas } from '@/lib/utils';

interface PolaroidFrameProps {
  image: PolaroidImage;
  onComplete: () => void;
}

export default function PolaroidFrame({ image, onComplete }: PolaroidFrameProps) {
  const [appState, setAppState] = useState<AppState>('sliding');
  const [developProgress, setDevelopProgress] = useState<DevelopProgress>({
    current: 0,
    target: 100,
    isAccelerating: false
  });
  const [isShaking, setIsShaking] = useState(false);
  const [showDownload, setShowDownload] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const developIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const shakeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (appState === 'sliding') {
      const timer = setTimeout(() => {
        setAppState('developing');
        startDeveloping();
      }, CONFIG.slideDuration);

      return () => clearTimeout(timer);
    }
  }, [appState]);

  const startDeveloping = useCallback(() => {
    if (developIntervalRef.current) {
      clearInterval(developIntervalRef.current);
    }

    developIntervalRef.current = setInterval(() => {
      setDevelopProgress(prev => {
        if (prev.current >= prev.target) {
          if (developIntervalRef.current) {
            clearInterval(developIntervalRef.current);
          }
          setAppState('completed');
          setShowDownload(true);
          onComplete();
          return prev;
        }

        const increment = (100 / CONFIG.developDuration) * 50;
        return {
          ...prev,
          current: Math.min(prev.current + increment, prev.target)
        };
      });
    }, 50);
  }, [onComplete]);

  const handleAccelerate = useCallback(() => {
    if (appState !== 'developing') return;

    setDevelopProgress(prev => {
      const newProgress = Math.min(prev.current + CONFIG.acceleratePercent * 100, 100);
      if (newProgress >= 100) {
        setAppState('completed');
        setShowDownload(true);
        onComplete();
        return { ...prev, current: 100, target: 100 };
      }
      return { ...prev, current: newProgress };
    });

    setIsShaking(true);

    if (shakeTimeoutRef.current) {
      clearTimeout(shakeTimeoutRef.current);
    }

    shakeTimeoutRef.current = setTimeout(() => {
      setIsShaking(false);
    }, CONFIG.shakeAnimationDuration);
  }, [appState, onComplete]);

  useEffect(() => {
    if (canvasRef.current && image) {
      const canvas = createPolaroidCanvas(image, CONFIG.framePadding);
      canvasRef.current.width = canvas.width;
      canvasRef.current.height = canvas.height;
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.drawImage(canvas, 0, 0);
      }
    }
  }, [image]);

  const handleDownload = useCallback(() => {
    if (canvasRef.current) {
      downloadCanvas(canvasRef.current, `polaroid-${Date.now()}.png`);
    }
  }, []);

  useEffect(() => {
    const handleMotion = (event: DeviceMotionEvent) => {
      if (appState !== 'developing') return;

      const acceleration = event.accelerationIncludingGravity;
      if (acceleration && Math.abs(acceleration.x || 0) > CONFIG.shakeThreshold) {
        handleAccelerate();
      }
    };

    if (typeof window !== 'undefined' && 'DeviceMotionEvent' in window) {
      window.addEventListener('devicemotion', handleMotion);
      return () => window.removeEventListener('devicemotion', handleMotion);
    }
  }, [appState, handleAccelerate]);

  const opacity = developProgress.current / 100;
  const brightness = 3 - (opacity * 2);

  const frameWidth = image.width + CONFIG.framePadding.left + CONFIG.framePadding.right;
  const frameHeight = image.height + CONFIG.framePadding.top + CONFIG.framePadding.bottom;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-8 px-4">
      <div
        className={`
          relative bg-white rounded shadow-2xl cursor-pointer select-none
          transition-all duration-300 ease-out
          ${appState === 'sliding' ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'}
          ${isShaking ? 'animate-shake' : ''}
        `}
        style={{
          width: `${frameWidth}px`,
          height: `${frameHeight}px`,
          maxWidth: '100%',
          maxHeight: '70vh'
        }}
        onClick={handleAccelerate}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full rounded"
          style={{
            opacity,
            filter: `brightness(${brightness}) blur(${(1 - opacity) * 5}px)`
          }}
        />

        {appState === 'developing' && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <p className="text-gray-400 text-sm bg-white/80 px-4 py-2 rounded-full">
              点击加速显影
            </p>
          </div>
        )}
      </div>

      {showDownload && (
        <button
          onClick={handleDownload}
          className="mt-8 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors shadow-lg hover:shadow-xl"
        >
          下载图片
        </button>
      )}

      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0) rotate(0deg); }
          25% { transform: translateX(-10px) rotate(-5deg); }
          75% { transform: translateX(10px) rotate(5deg); }
        }

        .animate-shake {
          animation: shake 0.3s ease-in-out;
        }
      `}</style>
    </div>
  );
}