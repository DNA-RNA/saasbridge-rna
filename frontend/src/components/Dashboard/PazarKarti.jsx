import React from 'react';
import { ExternalLink, Package } from 'lucide-react';

const MP_COLORS = {
  trendyol: '#F27A1A',
  hepsiburada: '#FF6000',
  amazon: '#FF9900',
  n11: '#6DC04B',
  pazarama: '#5B3F9E',
  pttavm: '#CC0000',
  mediamarkt: '#FF0000',
  default: '#888',
};

const STOCK_BADGE = {
  in_stock: { label: 'Stokta Var', cls: 'text-green-400 bg-green-500/10 border-green-500/20' },
  low_stock: { label: 'Son Stoklar', cls: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' },
  out_of_stock: { label: 'Stok Yok', cls: 'text-red-400 bg-red-500/10 border-red-500/20' },
  unknown: { label: 'Stok Bilinmiyor', cls: 'text-brand-muted bg-white/5 border-brand-border' },
};

function PriceBar({ min, max, current }) {
  if (!min || !max || !current) return null;
  const range = max - min;
  if (range <= 0) return null;
  const pct = Math.min(100, Math.max(0, ((current - min) / range) * 100));

  return (
    <div className="mt-4">
      <div className="flex justify-between text-xs text-brand-muted mb-1.5">
        <span>{min.toLocaleString('tr-TR')} TL</span>
        <span className="text-white font-semibold">{current.toLocaleString('tr-TR')} TL</span>
        <span>{max.toLocaleString('tr-TR')} TL</span>
      </div>
      <div className="relative h-2 bg-brand-border rounded-full">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-green-500 to-brand-orange"
          style={{ width: `${pct}%` }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-brand-orange shadow"
          style={{ left: `calc(${pct}% - 6px)` }}
        />
      </div>
      <div className="flex justify-between text-xs text-brand-muted mt-1">
        <span>Piyasa En Ucuz</span>
        <span>Piyasa En Pahalı</span>
      </div>
    </div>
  );
}

export default function PazarKarti({ analysis }) {
  const { current_price, stock_status, source_marketplace, source_url, ai_analysis, competitor_data = [] } = analysis;
  const priceRange = ai_analysis?.priceRange;
  const stockBadge = STOCK_BADGE[stock_status] || STOCK_BADGE.unknown;

  // Build rows: source + competitors with price
  const rows = [
    {
      marketplace: source_marketplace || 'kaynak',
      price: current_price,
      url: source_url,
      isSource: true,
    },
    ...competitor_data.filter(c => c.price),
  ];

  if (!rows.some(r => r.price)) return null;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="section-title mb-0">Pazar Kartı</h3>
        <div className={`text-xs font-medium px-2.5 py-1 rounded-full border ${stockBadge.cls}`}>
          <Package size={11} className="inline mr-1" />
          {stockBadge.label}
        </div>
      </div>

      {/* Price bar */}
      {priceRange && (
        <PriceBar
          min={priceRange.min}
          max={priceRange.max}
          current={priceRange.sourcePrice ?? current_price}
        />
      )}

      {/* Price rows */}
      <div className="mt-5 space-y-2">
        {rows.map((row, i) => {
          const color = MP_COLORS[row.marketplace] || MP_COLORS.default;
          const isLowest = row.price === Math.min(...rows.map(r => r.price).filter(Boolean));
          return (
            <div
              key={i}
              className={`flex items-center justify-between rounded-xl px-4 py-2.5 border ${
                row.isSource ? 'border-brand-orange/30 bg-brand-orange/5' : 'border-brand-border bg-white/2'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
                <span className="text-sm capitalize font-medium text-white truncate">
                  {row.marketplace}
                  {row.isSource && <span className="ml-1.5 text-xs text-brand-orange">(kaynak)</span>}
                </span>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                {isLowest && (
                  <span className="text-xs text-green-400 bg-green-500/10 px-1.5 py-0.5 rounded-full border border-green-500/20">
                    En ucuz
                  </span>
                )}
                <span className="text-sm font-semibold text-white">
                  {row.price ? `${row.price.toLocaleString('tr-TR')} TL` : '—'}
                </span>
                {row.url && (
                  <a href={row.url} target="_blank" rel="noopener noreferrer" className="text-brand-muted hover:text-brand-orange">
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {priceRange?.position && (
        <p className="text-xs text-brand-muted mt-3">
          Ürün fiyatı piyasada{' '}
          <span className={
            priceRange.position === 'low' ? 'text-green-400' :
            priceRange.position === 'high' ? 'text-red-400' : 'text-yellow-400'
          }>
            {priceRange.position === 'low' ? 'alt segmentte' :
             priceRange.position === 'high' ? 'üst segmentte' : 'orta segmentte'}
          </span>{' '}
          konumlanıyor.
        </p>
      )}
    </div>
  );
}
