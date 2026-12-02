import React from 'react';
import { Video, Image, Loader, ExternalLink, Play } from 'lucide-react';

export default function VideoSection({ videoStatus, generatedImageUrl, hasVideoJob }) {
  if (!hasVideoJob && !generatedImageUrl) return null;

  const videoReady = videoStatus?.status === 'completed' && videoStatus.videoUrl;
  const videoFailed = videoStatus?.status === 'failed';

  return (
    <div className="card">
      <h3 className="section-title">fal.ai ile Üretilen Medya</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* AI-generated product image */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Image size={16} className="text-brand-muted" />
            <span className="text-sm font-medium text-brand-muted">AI Kullanım Sahnesi</span>
          </div>
          {generatedImageUrl ? (
            <img
              src={generatedImageUrl}
              alt="AI üretilen kullanım sahnesi"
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

        {/* Video — PDF-safe: kapak görseli + link */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Video size={16} className="text-brand-muted" />
            <span className="text-sm font-medium text-brand-muted">AI Ürün Videosu</span>
          </div>

          {videoReady ? (
            <div className="relative rounded-xl overflow-hidden">
              {/* Cover image — PDF'te bu görünür */}
              {generatedImageUrl && (
                <img
                  src={generatedImageUrl}
                  alt="Video kapak görseli"
                  className="w-full object-cover"
                />
              )}
              {/* Play overlay — browser'da tıklanabilir, PDF'te link olarak görünür */}
              <a
                href={videoStatus.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 hover:bg-black/40 transition-colors group"
              >
                <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur flex items-center justify-center group-hover:bg-white/30 transition-colors mb-3">
                  <Play size={24} className="text-white ml-1" fill="white" />
                </div>
                <div className="flex items-center gap-1.5 text-white text-sm font-medium bg-black/40 px-3 py-1.5 rounded-full">
                  <ExternalLink size={12} />
                  Videoyu İzle
                </div>
              </a>
              {/* PDF için görünür link */}
              <div className="absolute bottom-2 left-0 right-0 text-center">
                <span className="text-xs text-white/60 bg-black/50 px-2 py-0.5 rounded">
                  {videoStatus.videoUrl?.substring(0, 50)}...
                </span>
              </div>
            </div>
          ) : videoFailed ? (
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
                <p className="text-xs mt-1 opacity-60">~60-90 saniye</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
