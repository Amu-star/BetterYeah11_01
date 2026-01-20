'use client';

import { useState } from 'react';
import ImageUpload from '@/components/ImageUpload';
import PolaroidFrame from '@/components/PolaroidFrame';
import { PolaroidImage } from '@/lib/types';

export default function Home() {
  const [selectedImage, setSelectedImage] = useState<PolaroidImage | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = (image: PolaroidImage) => {
    setSelectedImage(image);
    setError(null);
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
    setTimeout(() => setError(null), 5000);
  };

  const handleReset = () => {
    setSelectedImage(null);
    setError(null);
  };

  const handleComplete = () => {
    console.log('Polaroid development completed!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            宝利来即时成像
          </h1>
          <p className="text-lg text-gray-600">
            上传图片，体验复古的即时成像效果
          </p>
        </header>

        {error && (
          <div className="max-w-md mx-auto mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-center">{error}</p>
          </div>
        )}

        {!selectedImage ? (
          <div className="flex flex-col items-center justify-center">
            <ImageUpload
              onImageSelect={handleImageSelect}
              onError={handleError}
            />
          </div>
        ) : (
          <div>
            <PolaroidFrame
              image={selectedImage}
              onComplete={handleComplete}
            />
            <div className="text-center mt-4">
              <button
                onClick={handleReset}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                上传新图片
              </button>
            </div>
          </div>
        )}

        <footer className="text-center mt-16 text-gray-500 text-sm">
          <p>支持 JPG、PNG、WEBP 格式 | 最大 10MB</p>
        </footer>
      </div>
    </div>
  );
}