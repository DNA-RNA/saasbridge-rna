import React, { useState } from 'react';
import { Store, ExternalLink, CheckCircle } from 'lucide-react';
import { sendToTrendyol, getMarketplaceGuide } from '../../lib/api';
import MarketplaceBrand from '../MarketplaceBrand';

const MARKETPLACES = [
  { id: 'trendyol', name: 'Trendyol' },
  { id: 'ikas', name: 'ikas' },
];

export default function MarketplaceAction({ analysis }) {
  const [platform, setPlatform] = useState(null);

  const content = analysis.generated_content || {};
  const generatedImageUrl = analysis.generated_image_url;

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-5">
        <Store size={18} className="text-brand-orange" />
        <h3 className="section-title mb-0">Mağazana Gönder</h3>
      </div>

      {!platform && (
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

      {platform === 'ikas' && (
        <IkasFlow
          analysis={analysis}
          generatedImageUrl={generatedImageUrl}
          onBack={() => setPlatform(null)}
        />
      )}

      {platform === 'trendyol' && (
        <TrendyolFlow
          analysis={analysis}
          content={content}
          onBack={() => setPlatform(null)}
        />
      )}

      {platform === 'none' && (
        <NewStoreGuide onBack={() => setPlatform(null)} />
      )}
    </div>
  );
}

// ── ikas flow ────────────────────────────────────────────────────────────────

function IkasFlow({ analysis, generatedImageUrl, onBack }) {
  const [pushing, setPushing] = useState(false);
  const [pushed, setPushed] = useState(null);
  const [err, setErr] = useState(null);

  const handlePush = async () => {
    setPushing(true);
    setErr(null);
    try {
      const r = await pushToIkas({ analysisId: analysis.id });
      setPushed(r);
    } catch (e) {
      setErr(e.response?.data?.error || e.message);
    } finally {
      setPushing(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <span className="text-lg">🏪</span>
          <div>
            <div className="text-sm font-medium">dolceev.myikas.com</div>
            <div className="text-xs text-brand-muted">AI görseli ile yeni ürün oluşturulacak</div>
          </div>
        </div>
        <button onClick={onBack} className="text-xs text-brand-orange hover:underline">Geri</button>
      </div>

      {generatedImageUrl && (
        <div className="mb-5 rounded-xl overflow-hidden border border-brand-border">
          <img src={generatedImageUrl} alt="AI görsel" className="w-full h-40 object-cover" />
          <div className="px-3 py-2 bg-brand-dark text-xs text-brand-muted">
            fal.ai ile üretildi — ikas'a yeni ürün olarak eklenecek
          </div>
        </div>
      )}

      {!generatedImageUrl && (
        <div className="mb-5 rounded-xl border border-brand-border p-4 text-center text-brand-muted text-sm">
          Görsel henüz üretiliyor, lütfen bekleyin...
        </div>
      )}

      {!pushed && (
        <>
          {err && <div className="text-xs text-red-400 mb-3">{err}</div>}
          <button
            onClick={handlePush}
            disabled={pushing || !generatedImageUrl}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {pushing ? (
              <>
                <Loader size={15} className="animate-spin" />
                ikas'a yükleniyor...
              </>
            ) : (
              <>
                <Upload size={15} />
                ikas Mağazama Yükle
              </>
            )}
          </button>
        </>
      )}

      {pushed && (
        <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle size={18} className="text-green-400" />
            <span className="text-sm font-medium text-green-400">Ürün başarıyla oluşturuldu!</span>
          </div>
          <div className="text-xs text-brand-muted mb-3">
            <strong className="text-white">{pushed.product?.name}</strong> ikas mağazana eklendi.
          </div>
          <a
            href="https://dolceev.myikas.com/admin/products"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-brand-orange hover:underline"
          >
            <ExternalLink size={12} />
            ikas admin panelinde görüntüle
          </a>
        </div>
      )}
    </div>
  );
}

// ── Trendyol flow ─────────────────────────────────────────────────────────────

function TrendyolFlow({ analysis, content, onBack }) {
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(false);

  const handlePrepare = async () => {
    setLoading(true);
    try {
      const r = await sendToTrendyol({
        analysisId: analysis.id,
        title: content.optimizedTitle,
        description: content.shortDescription,
        features: content.keyFeatures,
        price: analysis.current_price,
      });
      setPayload(r);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <span className="text-lg">🛍</span>
          <div>
            <div className="text-sm font-medium">Trendyol Partner</div>
            <div className="text-xs text-brand-muted">Hazır içerikle panele git</div>
          </div>
        </div>
        <button onClick={onBack} className="text-xs text-brand-orange hover:underline">Geri</button>
      </div>

      {!payload && (
        <button
          onClick={handlePrepare}
          disabled={loading}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {loading ? <Loader size={15} className="animate-spin" /> : <CheckCircle size={15} />}
          İçeriği Hazırla
        </button>
      )}

      {payload && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <CheckCircle size={16} className="text-green-400" />
            <span className="text-sm font-medium text-green-400">İçerik hazır!</span>
          </div>

          <div className="bg-brand-dark rounded-xl p-4 border border-brand-border">
            <div className="text-xs text-brand-muted mb-1">Başlık</div>
            <p className="text-sm font-semibold">{payload.readyContent?.title}</p>
          </div>

          <div className="bg-brand-dark rounded-xl p-4 border border-brand-border">
            <div className="text-xs text-brand-muted mb-1">Kısa Açıklama</div>
            <p className="text-sm text-brand-muted">{payload.readyContent?.description}</p>
          </div>

          {payload.readyContent?.features?.length > 0 && (
            <div className="bg-brand-dark rounded-xl p-4 border border-brand-border">
              <div className="text-xs text-brand-muted mb-2">Özellikler</div>
              <ul className="space-y-1">
                {payload.readyContent.features.map((f, i) => (
                  <li key={i} className="text-xs text-brand-muted flex gap-2">
                    <span className="text-brand-orange">•</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <a
            href={payload.partnerCenterUrl}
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
