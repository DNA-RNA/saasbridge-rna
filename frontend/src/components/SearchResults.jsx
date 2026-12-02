import React from 'react';
import { X, TrendingUp, Star } from 'lucide-react';
import MarketplaceBrand from './MarketplaceBrand';

export default function SearchResults({ results, onAnalyze, onClose }) {
  if (!results?.grouped?.length) {
    return (
      <div className="card mt-6 text-center py-8">
        <p className="text-brand-muted">"{results?.query}" için sonuç bulunamadı.</p>
        <button onClick={onClose} className="btn-secondary mt-4 text-sm">Geri Dön</button>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-bold text-lg">
          <span className="text-brand-orange">"{results.query}"</span> için sonuçlar
        </h2>
        <button onClick={onClose} className="text-brand-muted hover:text-brand-ink">
          <X size={18} />
        </button>
      </div>

      <div className="space-y-8">
        {results.grouped.map((group) => (
          <div key={group.marketplace}>
            <div className="flex items-center gap-2 mb-3">
              <MarketplaceBrand marketplace={group.marketplace} compact />
              <span className="text-brand-muted text-sm">({group.products.length} ürün)</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {group.products.map((p, i) => (
                <div
                  key={i}
                  className="card hover:border-brand-orange/50 transition-colors cursor-pointer"
                  onClick={() => p.url && onAnalyze(p.url)}
                >
                  {p.image && (
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-32 object-contain mb-3 rounded-lg bg-white/5"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  )}
                  <p className="text-sm font-medium line-clamp-2 mb-2">{p.name}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-brand-orange font-bold">
                      {p.price ? `${p.price.toLocaleString('tr-TR')} TL` : '—'}
                    </span>
                    {p.rating && (
                      <span className="flex items-center gap-1 text-xs text-brand-muted">
                        <Star size={11} className="text-yellow-400 fill-yellow-400" />
                        {p.rating.toFixed(1)}
                      </span>
                    )}
                  </div>
                  {p.url && (
                    <button
                      className="mt-3 w-full flex items-center justify-center gap-1 text-xs text-brand-ink border border-brand-border hover:border-brand-orange bg-brand-surface rounded-full py-2 transition-colors"
                      onClick={(e) => { e.stopPropagation(); onAnalyze(p.url); }}
                    >
                      <TrendingUp size={12} />
                      Analiz Et
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
