import React from 'react';
import { ExternalLink, TrendingUp, TrendingDown, Minus } from 'lucide-react';

const MP_COLORS = {
  trendyol: '#F27A1A',
  hepsiburada: '#FF6000',
  amazon: '#FF9900',
  n11: '#6DC04B',
  pazarama: '#5B3F9E',
  pttavm: '#CC0000',
  mediamarkt: '#FF0000',
  toyzz: '#8B5CF6',
  petlebi: '#10B981',
  arzum: '#EC4899',
};

export default function CompetitorTable({ competitors, currentPrice, currentMarketplace, loading }) {
  if (loading) {
    return (
      <div className="card">
        <h3 className="section-title">Rakip Fiyatlar</h3>
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-12 bg-brand-border animate-pulse rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!competitors.length) return null;

  return (
    <div className="card">
      <h3 className="section-title">Rakip Fiyatlar</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-brand-muted border-b border-brand-border">
              <th className="text-left pb-3 font-medium">Pazaryeri</th>
              <th className="text-left pb-3 font-medium">Ürün</th>
              <th className="text-right pb-3 font-medium">Fiyat</th>
              <th className="text-right pb-3 font-medium">Fark</th>
              <th className="text-right pb-3 font-medium"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {competitors.map((c, i) => {
              const diff = currentPrice && c.price
                ? ((c.price - currentPrice) / currentPrice * 100).toFixed(0)
                : null;
              const isHigher = diff > 0;
              const isLower = diff < 0;

              return (
                <tr key={i} className="hover:bg-white/2 transition-colors">
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ backgroundColor: MP_COLORS[c.marketplace] || '#888' }}
                      />
                      <span className="capitalize text-brand-muted">{c.marketplace}</span>
                    </div>
                  </td>
                  <td className="py-3 max-w-xs">
                    <span className="line-clamp-1 text-white">{c.name}</span>
                  </td>
                  <td className="py-3 text-right font-semibold text-white">
                    {c.price ? `${c.price.toLocaleString('tr-TR')} TL` : '—'}
                  </td>
                  <td className="py-3 text-right">
                    {diff !== null ? (
                      <span className={`flex items-center justify-end gap-1 ${isHigher ? 'text-green-400' : isLower ? 'text-red-400' : 'text-brand-muted'}`}>
                        {isHigher ? <TrendingUp size={13} /> : isLower ? <TrendingDown size={13} /> : <Minus size={13} />}
                        {isHigher ? '+' : ''}{diff}%
                      </span>
                    ) : '—'}
                  </td>
                  <td className="py-3 text-right">
                    {c.url && (
                      <a href={c.url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink size={14} className="text-brand-muted hover:text-brand-orange" />
                      </a>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
