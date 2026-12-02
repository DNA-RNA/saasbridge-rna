import React from 'react';

const SCORE_CONFIG = {
  sat: { color: '#6E929B', bg: 'bg-[#9BB9C3]/10 border-[#9BB9C3]', label: 'SATIŞA UYGUN' },
  dikkatli_ol: { color: '#947481', bg: 'bg-[#FFCCBB]/20 border-[#CB9897]', label: 'TEMKİNLİ İLERLE' },
  satma: { color: '#C96961', bg: 'bg-[#F78D7D]/10 border-[#F78D7D]', label: 'ŞİMDİLİK BEKLE' },
};

export default function ScoreCard({ analysis }) {
  const rec = analysis.sell_recommendation || 'dikkatli_ol';
  const score = analysis.sell_score;
  const cfg = SCORE_CONFIG[rec] || SCORE_CONFIG.dikkatli_ol;
  const breakdown = analysis.score_breakdown || {};

  const isReady = analysis.status === 'completed' && score !== null;

  return (
    <div className={`card border ${cfg.bg}`}>
      <div className="mb-8">
        <div className="text-xs font-bold uppercase tracking-[0.16em] text-brand-muted mb-5">Satış skoru</div>
        {isReady ? (
          <>
            <div className="text-6xl font-black text-brand-ink tracking-tight">
              {score}
              <span className="text-xl font-medium text-brand-muted">/100</span>
            </div>
            <div className="inline-flex mt-4 text-xs font-bold tracking-[0.12em]" style={{ color: cfg.color }}>{cfg.label}</div>
          </>
        ) : (
          <div className="h-20 flex items-center justify-center">
            <div className="w-8 h-8 border-3 border-brand-orange border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>

      {/* Breakdown bars */}
      <div className="space-y-3">
        {Object.entries(breakdown).map(([key, val]) => {
          const labels = { competition: 'Rekabet', profitMargin: 'Kâr Marjı', demand: 'Talep' };
          const barColor = val.score >= 70 ? '#9BB9C3' : val.score >= 40 ? '#CB9897' : '#F78D7D';

          return (
            <div key={key}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-brand-muted">{labels[key] || key}</span>
                <span className="font-medium" style={{ color: barColor }}>
                  {val.label} · {val.score}
                </span>
              </div>
              <div className="score-bar">
                <div
                  className="score-bar-fill"
                  style={{ width: `${val.score}%`, backgroundColor: barColor }}
                />
              </div>
              {val.note && (
                <p className="text-xs text-brand-muted mt-1">{val.note}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
