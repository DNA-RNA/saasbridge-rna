import React from 'react';
import { Video, Image, Loader } from 'lucide-react';

export default function VideoSection({ videoStatus, generatedImageUrl, hasVideoJob }) {
  if (!hasVideoJob && !generatedImageUrl) return null;

  return (
    <div className="card">
      <h3 className="section-title">fal.ai ile Üretilen Medya</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Generated image */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Image size={16} className="text-brand-muted" />
            <span className="text-sm font-medium text-brand-muted">AI Ürün Görseli</span>
          </div>
          {generatedImageUrl ? (
            <img
              src={generatedImageUrl}
              alt="AI üretilen ürün görseli"
              className="w-full rounded-xl object-cover"
            />
          ) : (
            <div className="w-full h-48 bg-brand-border rounded-xl flex items-center justify-center">
              <div className="text-center text-brand-muted">
                <Loader size={24} className="animate-spin mx-auto mb-2" />
                <p className="text-xs">Görsel üretiliyor...</p>
              </div>
            </div>
          )}
        </div>

        {/* Generated video */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Video size={16} className="text-brand-muted" />
            <span className="text-sm font-medium text-brand-muted">AI Ürün Videosu</span>
          </div>

          {videoStatus?.status === 'completed' && videoStatus.videoUrl ? (
            <video
              src={videoStatus.videoUrl}
              controls
              autoPlay
              loop
              muted
              className="w-full rounded-xl"
            />
          ) : videoStatus?.status === 'failed' ? (
            <div className="w-full h-48 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center justify-center">
              <p className="text-red-400 text-sm">Video üretilemedi</p>
            </div>
          ) : (
            <div className="w-full h-48 bg-brand-border rounded-xl flex items-center justify-center">
              <div className="text-center text-brand-muted">
                <div className="relative mx-auto w-12 h-12 mb-3">
                  <div className="absolute inset-0 rounded-full border-2 border-brand-orange/30 animate-ping" />
                  <div className="relative w-12 h-12 rounded-full bg-brand-orange/20 flex items-center justify-center">
                    <Video size={20} className="text-brand-orange" />
                  </div>
                </div>
                <p className="text-xs font-medium">Video üretiliyor</p>
                <p className="text-xs mt-1 opacity-60">~2-3 dakika</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
