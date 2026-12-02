import React from 'react';

const SCORE_CONFIG = {
  sat: { color: '#22C55E', bg: 'bg-green-500/10 border-green-500/30', label: 'SAT', light: 2 },
  dikkatli_ol: { color: '#F59E0B', bg: 'bg-yellow-500/10 border-yellow-500/30', label: 'DİKKAT', light: 1 },
  satma: { color: '#EF4444', bg: 'bg-red-500/10 border-red-500/30', label: 'SATMA', light: 0 },
};

export default function ScoreCard({ analysis }) {
  const rec = analysis.sell_recommendation || 'dikkatli_ol';
  const score = analysis.sell_score;
  const cfg = SCORE_CONFIG[rec] || SCORE_CONFIG.dikkatli_ol;
  const breakdown = analysis.score_breakdown || {};

  const isReady = analysis.status === 'completed' && score !== null;

  return (
    <div className={`card border ${cfg.bg}`}>
      <div className="text-center mb-6">
        {/* Traffic light */}
        <div className="flex flex-col items-center gap-2 mb-4">
          <div className="w-14 h-36 bg-black rounded-2xl border-2 border-gray-700 flex flex-col items-center justify-evenly py-3">
            {[2, 1, 0].map((light) => (
              <div
                key={light}
                className="w-7 h-7 rounded-full transition-all duration-500"
                style={{
                  backgroundColor: !isReady
                    ? '#374151'
                    : light === 2 ? (cfg.light === 2 ? '#22C55E' : '#374151')
                    : light === 1 ? (cfg.light === 1 ? '#F59E0B' : '#374151')
                    : (cfg.light === 0 ? '#EF4444' : '#374151'),
                  boxShadow: isReady && cfg.light === light
                    ? `0 0 12px ${light === 2 ? '#22C55E' : light === 1 ? '#F59E0B' : '#EF4444'}`
                    : 'none',
                }}
              />
            ))}
          </div>
        </div>

        {isReady ? (
          <>
            <div className="text-3xl font-black" style={{ color: cfg.color }}>
              {cfg.label}
            </div>
            <div className="text-5xl font-black text-white mt-1">
              {score}
              <span className="text-2xl font-normal text-brand-muted"> / 100</span>
            </div>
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
          const barColor = val.score >= 70 ? '#22C55E' : val.score >= 40 ? '#F59E0B' : '#EF4444';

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
