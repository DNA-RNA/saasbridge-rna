import React, { useState } from 'react';
import { Copy, Check, Sparkles } from 'lucide-react';

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={copy}
      className="p-1.5 rounded-lg hover:bg-brand-border transition-colors text-brand-muted hover:text-brand-ink"
      title="Kopyala"
    >
      {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
    </button>
  );
}

export default function ContentSection({ content }) {
  const {
    optimizedTitle,
    shortDescription,
    keyFeatures = [],
    faqAnswer,
    pricingAdvice,
    competitorAdvantage,
  } = content || {};

  if (!optimizedTitle && !shortDescription) return null;

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-5">
        <Sparkles size={18} className="text-brand-orange" />
        <h3 className="section-title mb-0">Satış Kiti</h3>
      </div>

      <div className="space-y-4">
        {/* Optimized title */}
        {optimizedTitle && (
          <div className="bg-brand-dark rounded-xl p-4 border border-brand-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-brand-muted font-medium uppercase tracking-wide">Ürün Başlığı</span>
              <CopyButton text={optimizedTitle} />
            </div>
            <p className="font-semibold text-brand-ink">{optimizedTitle}</p>
          </div>
        )}

        {/* Key features */}
        {keyFeatures.length > 0 && (
          <div className="bg-brand-dark rounded-xl p-4 border border-brand-border">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-brand-muted font-medium uppercase tracking-wide">Öne Çıkar Bu Özellikleri</span>
              <CopyButton text={keyFeatures.map(f => `• ${f}`).join('\n')} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {keyFeatures.map((f, i) => (
                <div key={i} className="flex items-start gap-2 bg-brand-surface rounded-lg p-3 border border-brand-border">
                  <span className="text-brand-orange font-bold text-sm flex-shrink-0">{i + 1}.</span>
                  <span className="text-sm text-brand-ink">{f}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Short description */}
        {shortDescription && (
          <div className="bg-brand-dark rounded-xl p-4 border border-brand-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-brand-muted font-medium uppercase tracking-wide">Kısa Açıklama</span>
              <CopyButton text={shortDescription} />
            </div>
            <p className="text-sm text-brand-muted leading-relaxed">{shortDescription}</p>
          </div>
        )}

        {/* FAQ answer */}
        {faqAnswer && (
          <div className="bg-brand-dark rounded-xl p-4 border border-brand-orange/20">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-brand-orange font-medium uppercase tracking-wide">En Sık Sorulan Soruya Cevap</span>
              <CopyButton text={faqAnswer} />
            </div>
            <p className="text-sm text-brand-ink leading-relaxed">{faqAnswer}</p>
          </div>
        )}

        {/* Pricing + competitor advice */}
        {(pricingAdvice || competitorAdvantage) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pricingAdvice && (
              <div className="bg-brand-dark rounded-xl p-4 border border-brand-border">
                <span className="text-xs text-brand-muted font-medium block mb-2 uppercase tracking-wide">Fiyatlandırma Tavsiyesi</span>
                <p className="text-sm text-brand-ink">{pricingAdvice}</p>
              </div>
            )}
            {competitorAdvantage && (
              <div className="bg-brand-dark rounded-xl p-4 border border-brand-border">
                <span className="text-xs text-brand-muted font-medium block mb-2 uppercase tracking-wide">Rakiplerden Nasıl Ayrışmalı</span>
                <p className="text-sm text-brand-ink">{competitorAdvantage}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
