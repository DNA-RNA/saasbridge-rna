import React from 'react';
import { Star, Package, Heart, TrendingUp, ExternalLink } from 'lucide-react';

const MARKETPLACE_LABELS = {
  trendyol: 'Trendyol',
  hepsiburada: 'Hepsiburada',
  amazon: 'Amazon.com.tr',
  mediamarkt: 'MediaMarkt',
  toyzz: 'Toyzz Shop',
  petlebi: 'Petlebi',
  arzum: 'Arzum',
  other: 'Diğer',
};

const STOCK_CONFIG = {
  in_stock: { label: 'Stokta Var', color: 'text-green-400', bg: 'bg-green-500/10' },
  low_stock: { label: 'Az Kaldı', color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  out_of_stock: { label: 'Tükendi', color: 'text-red-400', bg: 'bg-red-500/10' },
  unknown: { label: 'Bilinmiyor', color: 'text-brand-muted', bg: 'bg-brand-border' },
};

export default function ProductInfo({ analysis }) {
  const stock = STOCK_CONFIG[analysis.stock_status] || STOCK_CONFIG.unknown;
  const hasDiscount = analysis.original_price && analysis.current_price &&
    analysis.original_price > analysis.current_price;

  return (
    <div className="card h-full">
      <div className="flex gap-4">
        {/* Image */}
        {analysis.product_image ? (
          <div className="w-28 h-28 flex-shrink-0 rounded-xl overflow-hidden bg-white/5">
            <img
              src={analysis.product_image}
              alt={analysis.product_name}
              className="w-full h-full object-contain"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          </div>
        ) : (
          <div className="w-28 h-28 flex-shrink-0 rounded-xl bg-brand-border flex items-center justify-center">
            <Package size={32} className="text-brand-muted" />
          </div>
        )}

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-2 mb-1">
            <span className="badge bg-brand-orange/20 text-brand-orange text-xs">
              {MARKETPLACE_LABELS[analysis.source_marketplace] || analysis.source_marketplace}
            </span>
            <span className={`badge ${stock.bg} ${stock.color} text-xs`}>
              {stock.label}
            </span>
          </div>

          <h2 className="font-bold text-base leading-snug mt-2 mb-3">
            {analysis.product_name || analysis.query}
          </h2>

          {/* Price */}
          <div className="flex items-center gap-3 mb-3">
            {analysis.current_price && (
              <span className="text-2xl font-black text-brand-ink">
                {analysis.current_price.toLocaleString('tr-TR')} TL
              </span>
            )}
            {hasDiscount && (
              <>
                <span className="text-brand-muted line-through text-sm">
                  {analysis.original_price.toLocaleString('tr-TR')} TL
                </span>
                <span className="badge bg-green-500/20 text-green-400">
                  %{analysis.discount_percent} indirim
                </span>
              </>
            )}
          </div>

          {/* Stats */}
          <div className="flex flex-wrap gap-4 text-sm">
            {analysis.rating && (
              <div className="flex items-center gap-1 text-brand-muted">
                <Star size={14} className="text-yellow-400 fill-yellow-400" />
                <span className="font-medium text-brand-ink">{analysis.rating.toFixed(1)}</span>
                {analysis.review_count && (
                  <span>({analysis.review_count.toLocaleString('tr-TR')} yorum)</span>
                )}
              </div>
            )}
            {analysis.sales_count && (
              <div className="flex items-center gap-1 text-brand-muted">
                <TrendingUp size={14} />
                <span>{analysis.sales_count} satış</span>
              </div>
            )}
            {analysis.favorite_count && (
              <div className="flex items-center gap-1 text-brand-muted">
                <Heart size={14} />
                <span>{analysis.favorite_count} favori</span>
              </div>
            )}
          </div>

          {analysis.source_url && (
            <a
              href={analysis.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-brand-orange hover:underline mt-3"
            >
              <ExternalLink size={11} />
              Orijinal sayfaya git
            </a>
          )}
        </div>
      </div>

      {/* Market position */}
      {analysis.ai_analysis?.marketPosition && (
        <div className="mt-4 pt-4 border-t border-brand-border">
          <p className="text-sm text-brand-muted leading-relaxed">
            {analysis.ai_analysis.marketPosition}
          </p>
        </div>
      )}
    </div>
  );
}
