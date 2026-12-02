import React from 'react';

const BRAND_ASSETS = {
  amazon: '/brands/amazon.png',
  hepsiburada: '/brands/hepsiburada-logo.png',
  trendyol: '/brands/trendyol-logo.png',
  ikas: '/brands/ikas-logo.png',
};

const LABELS = {
  trendyol: 'Trendyol',
  ikas: 'ikas',
  hepsiburada: 'Hepsiburada',
  amazon: 'Amazon.com.tr',
  n11: 'n11',
  pazarama: 'Pazarama',
  pttavm: 'PttAVM',
  mediamarkt: 'MediaMarkt',
};

export default function MarketplaceBrand({ marketplace, compact = false, className = '' }) {
  const key = (marketplace || '').toLocaleLowerCase('tr-TR');
  const asset = BRAND_ASSETS[key];

  return (
    <span className={`inline-flex items-center gap-2 min-w-0 ${className}`}>
      {asset ? (
        <span className={`${compact ? 'h-7 w-7' : 'h-9 w-9'} bg-white border border-brand-border rounded-lg p-1.5 flex-shrink-0`}>
          <img src={asset} alt="" className="h-full w-full object-contain" />
        </span>
      ) : (
        <span className={`${compact ? 'h-7 w-7 text-[10px]' : 'h-9 w-9 text-xs'} bg-brand-surface border border-brand-border rounded-lg flex items-center justify-center font-bold text-brand-muted flex-shrink-0`}>
          {(LABELS[key] || key || '—').slice(0, 2).toUpperCase()}
        </span>
      )}
      <span className="truncate font-semibold text-brand-ink">{LABELS[key] || marketplace || 'Kaynak'}</span>
    </span>
  );
}
