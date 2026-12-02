import React, { useState } from 'react';
import { Store, ExternalLink, CheckCircle, Search, Upload, Loader, ChevronRight } from 'lucide-react';
import { sendToTrendyol, getMarketplaceGuide, searchIkasProducts, pushToIkas } from '../../lib/api';

const PLATFORMS = [
  { id: 'ikas', name: 'ikas Mağazam var', subtitle: 'dolceev.myikas.com', icon: '🏪', color: '#8B5CF6' },
  { id: 'trendyol', name: 'Trendyol Mağazam var', subtitle: 'partner.trendyol.com', icon: '🛍', color: '#F27A1A' },
  { id: 'none', name: 'Mağazam yok', subtitle: 'Nasıl açarım?', icon: '➕', color: '#6B7280' },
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
          <p className="text-brand-muted text-sm mb-4">
            Üretilen içerik ve görseli hangi platforma göndermek istersiniz?
          </p>
          <div className="grid grid-cols-1 gap-3">
            {PLATFORMS.map((p) => (
              <button
                key={p.id}
                onClick={() => setPlatform(p.id)}
                className="flex items-center gap-4 p-4 rounded-xl border border-brand-border hover:border-brand-orange/50 transition-colors text-left"
              >
                <span className="text-2xl">{p.icon}</span>
                <div className="flex-1">
                  <div className="text-sm font-medium">{p.name}</div>
                  <div className="text-xs text-brand-muted">{p.subtitle}</div>
                </div>
                <ChevronRight size={16} className="text-brand-muted" />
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
  const [query, setQuery] = useState(analysis.product_name || '');
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState(null);
  const [pushing, setPushing] = useState(false);
  const [pushed, setPushed] = useState(null);
  const [err, setErr] = useState(null);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setSearching(true);
    setResults(null);
    setSelected(null);
    setErr(null);
    try {
      const r = await searchIkasProducts(query.trim());
      setResults(r);
    } catch (e) {
      setErr(e.response?.data?.error || e.message);
    } finally {
      setSearching(false);
    }
  };

  const handlePush = async () => {
    if (!selected) return;
    setPushing(true);
    setErr(null);
    try {
      const r = await pushToIkas({
        analysisId: analysis.id,
        product: selected,
      });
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
            <div className="text-xs text-brand-muted">AI görseli ürüne eklenecek</div>
          </div>
        </div>
        <button onClick={onBack} className="text-xs text-brand-orange hover:underline">Geri</button>
      </div>

      {/* Generated image preview */}
      {generatedImageUrl && (
        <div className="mb-5 rounded-xl overflow-hidden border border-brand-border">
          <img src={generatedImageUrl} alt="AI görsel" className="w-full h-40 object-cover" />
          <div className="px-3 py-2 bg-brand-dark text-xs text-brand-muted">
            fal.ai ile üretildi — bu görsel ikas ürününe eklenecek
          </div>
        </div>
      )}

      {!generatedImageUrl && (
        <div className="mb-5 rounded-xl border border-brand-border p-4 text-center text-brand-muted text-sm">
          Görsel henüz üretiliyor, lütfen bekleyin...
        </div>
      )}

      {/* Product search */}
      {!pushed && (
        <>
          <div className="mb-3">
            <label className="text-xs text-brand-muted block mb-2">Hangi ürüne eklensin?</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Ürün adı ara..."
                className="flex-1 bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-orange"
              />
              <button
                onClick={handleSearch}
                disabled={searching || !query.trim()}
                className="btn-secondary flex items-center gap-2 px-4"
              >
                {searching ? <Loader size={14} className="animate-spin" /> : <Search size={14} />}
              </button>
            </div>
          </div>

          {results !== null && results.length === 0 && (
            <div className="text-sm text-brand-muted text-center py-3">Ürün bulunamadı</div>
          )}

          {results?.length > 0 && (
            <div className="space-y-2 mb-4">
              {results.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelected(p)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-colors text-left ${
                    selected?.id === p.id
                      ? 'border-brand-orange bg-brand-orange/10'
                      : 'border-brand-border hover:border-brand-orange/40'
                  }`}
                >
                  {p.images?.[0]?.imageUrl ? (
                    <img src={p.images[0].imageUrl} alt="" className="w-10 h-10 object-cover rounded-lg flex-shrink-0" />
                  ) : (
                    <div className="w-10 h-10 bg-brand-dark rounded-lg flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{p.name}</div>
                    <div className="text-xs text-brand-muted">{p.images?.length || 0} görsel mevcut</div>
                  </div>
                  {selected?.id === p.id && <CheckCircle size={16} className="text-brand-orange flex-shrink-0" />}
                </button>
              ))}
            </div>
          )}

          {err && <div className="text-xs text-red-400 mb-3">{err}</div>}

          {selected && generatedImageUrl && (
            <button
              onClick={handlePush}
              disabled={pushing}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {pushing ? (
                <>
                  <Loader size={15} className="animate-spin" />
                  Yükleniyor...
                </>
              ) : (
                <>
                  <Upload size={15} />
                  Görseli "{selected.name}" ürününe ekle
                </>
              )}
            </button>
          )}
        </>
      )}

      {pushed && (
        <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle size={18} className="text-green-400" />
            <span className="text-sm font-medium text-green-400">Görsel başarıyla yüklendi!</span>
          </div>
          <div className="text-xs text-brand-muted mb-3">
            <strong className="text-white">{pushed.product?.name}</strong> ürününe AI görseli eklendi.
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
    </div>
  );
}

// ── New store guide ──────────────────────────────────────────────────────────

function NewStoreGuide({ onBack }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium">Mağaza nasıl açılır?</span>
        <button onClick={onBack} className="text-xs text-brand-orange hover:underline">Geri</button>
      </div>
      <div className="space-y-3">
        {[
          { name: 'ikas', desc: 'Kendi markanı kur, ikas altyapısıyla sat', url: 'https://www.ikas.com', icon: '🏪' },
          { name: 'Trendyol Partner', desc: 'Türkiye\'nin en büyük pazaryerinde mağaza aç', url: 'https://partner.trendyol.com', icon: '🛍' },
          { name: 'Hepsiburada', desc: 'Satıcı başvurusu ve ürün listele', url: 'https://satici.hepsiburada.com', icon: '🛒' },
        ].map((m) => (
          <a
            key={m.name}
            href={m.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3 rounded-xl border border-brand-border hover:border-brand-orange/40 transition-colors"
          >
            <span className="text-xl">{m.icon}</span>
            <div className="flex-1">
              <div className="text-sm font-medium">{m.name}</div>
              <div className="text-xs text-brand-muted">{m.desc}</div>
            </div>
            <ExternalLink size={14} className="text-brand-muted" />
          </a>
        ))}
      </div>
    </div>
  );
}
