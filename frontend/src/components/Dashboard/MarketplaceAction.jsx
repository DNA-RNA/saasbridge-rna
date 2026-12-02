import React, { useState } from 'react';
import { Store, ExternalLink, CheckCircle } from 'lucide-react';
import { sendToTrendyol, getMarketplaceGuide } from '../../lib/api';
import MarketplaceBrand from '../MarketplaceBrand';

const MARKETPLACES = [
  { id: 'trendyol', name: 'Trendyol' },
  { id: 'ikas', name: 'ikas' },
];

export default function MarketplaceAction({ analysis }) {
  const [hasStore, setHasStore] = useState(null);
  const [selectedMarketplace, setSelectedMarketplace] = useState(null);
  const [guide, setGuide] = useState(null);
  const [tyPayload, setTyPayload] = useState(null);
  const [loadingGuide, setLoadingGuide] = useState(false);

  const content = analysis.generated_content || {};

  const handleHasStore = (value) => {
    setHasStore(value);
    setSelectedMarketplace(null);
    setGuide(null);
    setTyPayload(null);
  };

  const handleMarketplaceSelect = async (mpId) => {
    setSelectedMarketplace(mpId);
    setGuide(null);
    setTyPayload(null);

    if (hasStore && mpId === 'trendyol') {
      // Send to TY
      const payload = await sendToTrendyol({
        analysisId: analysis.id,
        title: content.optimizedTitle,
        description: content.optimizedDescription,
        features: content.keyFeatures,
        price: analysis.current_price,
      });
      setTyPayload(payload);
    } else if (!hasStore) {
      setLoadingGuide(true);
      try {
        const g = await getMarketplaceGuide(mpId);
        setGuide(g);
      } catch (err) {
        console.error('Guide error:', err);
      } finally {
        setLoadingGuide(false);
      }
    }
  };

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-5">
        <Store size={18} className="text-brand-orange" />
        <h3 className="section-title mb-0">Pazaryeri Aksiyonu</h3>
      </div>

      {/* Step 1: Has store? */}
      {hasStore === null && (
        <div>
          <p className="text-brand-muted text-sm mb-4">Aktif bir pazaryeri mağazanız var mı?</p>
          <div className="flex gap-3">
            <button
              onClick={() => handleHasStore(true)}
              className="btn-primary flex-1"
            >
              Evet, mağazam var
            </button>
            <button
              onClick={() => handleHasStore(false)}
              className="btn-secondary flex-1"
            >
              Hayır, açmak istiyorum
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Select marketplace */}
      {hasStore !== null && !selectedMarketplace && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <span className="text-sm text-brand-muted">
              {hasStore ? 'Hangi pazaryerine göndermek istiyorsunuz?' : 'Hangi pazaryerinde açmak istiyorsunuz?'}
            </span>
            <button onClick={() => handleHasStore(null)} className="text-xs text-brand-orange hover:underline ml-auto">
              Değiştir
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {MARKETPLACES.map((mp) => (
              <button
                key={mp.id}
                onClick={() => handleMarketplaceSelect(mp.id)}
                className="border border-brand-border hover:border-brand-orange bg-white transition-colors rounded-2xl p-4 text-left"
              >
                <MarketplaceBrand marketplace={mp.id} />
                <div className="text-xs text-brand-muted mt-3">
                  {mp.id === 'trendyol' ? 'Pazaryerinde ürün listele' : 'Kendi e-ticaret siteni kur'}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TY Send result */}
      {hasStore && selectedMarketplace === 'trendyol' && tyPayload && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle size={16} className="text-green-400" />
            <span className="text-sm font-medium text-green-400">İçerik hazırlandı!</span>
            <button onClick={() => { setSelectedMarketplace(null); setTyPayload(null); }} className="text-xs text-brand-orange hover:underline ml-auto">
              Geri
            </button>
          </div>

          <div className="space-y-3 mb-5">
            {tyPayload.instructions?.map((inst, i) => (
              <div key={i} className="flex items-start gap-3 text-sm">
                <span className="text-brand-orange font-bold flex-shrink-0">{i + 1}.</span>
                <span className="text-brand-muted">{inst.replace(/^\d+\. /, '')}</span>
              </div>
            ))}
          </div>

          <div className="bg-brand-dark rounded-xl p-4 border border-brand-border mb-4">
            <div className="text-xs text-brand-muted mb-2">Hazır Başlık</div>
            <p className="text-sm font-semibold">{tyPayload.readyContent?.title}</p>
          </div>

          <a
            href={tyPayload.partnerCenterUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary flex items-center justify-center gap-2 w-full"
          >
            <ExternalLink size={16} />
            Trendyol Partner Paneline Git
          </a>
        </div>
      )}

      {/* Other marketplace send */}
      {hasStore && selectedMarketplace && selectedMarketplace !== 'trendyol' && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <button onClick={() => setSelectedMarketplace(null)} className="text-xs text-brand-orange hover:underline ml-auto">
              Geri
            </button>
          </div>
          <div className="bg-brand-surface border border-brand-border rounded-2xl text-center py-6 px-4">
            <p className="text-brand-muted text-sm">
              {MARKETPLACES.find(m => m.id === selectedMarketplace)?.name} entegrasyonu yakında geliyor.
            </p>
            <p className="text-xs text-brand-muted mt-2">
              Şimdilik üretilen içerikleri kopyalayıp ilgili satıcı panelinize yapıştırabilirsiniz.
            </p>
          </div>
        </div>
      )}

      {/* Guide for new sellers */}
      {!hasStore && selectedMarketplace && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium">
              {MARKETPLACES.find(m => m.id === selectedMarketplace)?.name} Mağaza Açma Rehberi
            </span>
            <button onClick={() => setSelectedMarketplace(null)} className="text-xs text-brand-orange hover:underline">
              Geri
            </button>
          </div>

          {loadingGuide ? (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-2 border-brand-orange border-t-transparent rounded-full animate-spin" />
            </div>
          ) : guide ? (
            <div>
              <div className="flex gap-4 mb-5 text-sm">
                <div className="bg-brand-dark rounded-lg px-3 py-2 border border-brand-border">
                  <span className="text-brand-muted block text-xs">Komisyon</span>
                  <span className="font-medium">{guide.commission}</span>
                </div>
                <div className="bg-brand-dark rounded-lg px-3 py-2 border border-brand-border">
                  <span className="text-brand-muted block text-xs">Kurulum Süresi</span>
                  <span className="font-medium">{guide.setupTime}</span>
                </div>
              </div>

              <div className="space-y-3">
                {guide.steps.map((step) => (
                  <div key={step.step} className="flex gap-3 items-start">
                    <div className="w-7 h-7 rounded-full bg-brand-orange/20 text-brand-orange text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {step.step}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{step.title}</p>
                      <p className="text-xs text-brand-muted mt-0.5">{step.description}</p>
                      {step.url && (
                        <a href={step.url} target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-brand-orange hover:underline mt-1">
                          <ExternalLink size={10} />
                          {step.url}
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
