import React from 'react';
import { Check, Loader } from 'lucide-react';

const STEPS = [
  { key: 'pending', label: 'Başlatılıyor', desc: 'İstek alındı' },
  { key: 'scraping', label: 'Veri Çekiliyor', desc: 'Scrape.do ile canlı tarama' },
  { key: 'analyzing', label: 'AI Analizi', desc: 'Wiro ile içgörü üretimi' },
  { key: 'generating', label: 'İçerik Üretimi', desc: 'fal.ai görsel + video başlatıldı' },
  { key: 'completed', label: 'Tamamlandı', desc: 'Analiz hazır' },
];

const STATUS_ORDER = {
  pending: 0,
  scraping: 1,
  analyzing: 2,
  generating: 3,
  completed: 4,
};

export default function ProgressTracker({ status, hasVideoJob }) {
  const currentIdx = STATUS_ORDER[status] ?? 0;

  return (
    <div className="card mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Analiz Yürütülüyor</h3>
        {hasVideoJob && (
          <span className="badge bg-brand-orange/20 text-brand-orange animate-pulse">
            🎬 Video üretimi devam ediyor
          </span>
        )}
      </div>

      <div className="flex items-center gap-0">
        {STEPS.map((step, idx) => {
          const done = idx < currentIdx;
          const active = idx === currentIdx;
          const upcoming = idx > currentIdx;

          return (
            <React.Fragment key={step.key}>
              <div className="flex flex-col items-center flex-shrink-0">
                <div className={`
                  w-9 h-9 rounded-full flex items-center justify-center transition-all
                  ${done ? 'bg-brand-blue' : active ? 'bg-brand-orange animate-pulse-glow' : 'bg-brand-border'}
                `}>
                  {done ? (
                    <Check size={16} className="text-white" />
                  ) : active ? (
                    <Loader size={14} className="text-white animate-spin" />
                  ) : (
                    <span className="text-xs text-brand-muted">{idx + 1}</span>
                  )}
                </div>
                <div className="mt-2 text-center w-20">
                  <div className={`text-xs font-medium ${active ? 'text-brand-orange' : done ? 'text-brand-success' : 'text-brand-muted'}`}>
                    {step.label}
                  </div>
                  <div className="text-xs text-brand-muted mt-0.5 leading-tight">{step.desc}</div>
                </div>
              </div>

              {idx < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mb-8 ${done ? 'bg-brand-blue' : 'bg-brand-border'}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
