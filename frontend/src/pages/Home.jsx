import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Link, ArrowUpRight, ScanSearch, ChartNoAxesCombined, WandSparkles } from 'lucide-react';
import { useAnalysis } from '../hooks/useAnalysis';
import SearchResults from '../components/SearchResults';
import { searchProducts, analyzeProduct } from '../lib/api';

const EXAMPLE_PRODUCTS = [
  'https://www.trendyol.com/philips/premium-airfryer-xxl-p-14262809',
  'https://www.hepsiburada.com/apple-airpods-pro-2-nesil-pm-HBC00004XM0O7',
  'https://www.amazon.com.tr/Logitech-Performans-Kablosuz/dp/B07W5JKHFZ',
];

export default function Home() {
  const navigate = useNavigate();
  const { submit, loading, error } = useAnalysis();
  const [input, setInput] = useState('');
  const [mode, setMode] = useState('link');
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);

  const isUrl = (str) => str.startsWith('http://') || str.startsWith('https://');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const detectedMode = isUrl(input) ? 'link' : 'keyword';

    if (detectedMode === 'keyword') {
      setSearching(true);
      try {
        const results = await searchProducts(input);
        setSearchResults(results);
      } catch (err) {
        console.error('Search failed:', err);
      } finally {
        setSearching(false);
      }
      return;
    }

    const result = await submitForAnalysis(input, 'link');
    if (result?.id) navigate(`/analysis/${result.id}`);
  };

  const submitForAnalysis = async (query, type) => {
    try {
      const r = await analyzeProduct(query, type);
      return r;
    } catch {
      return null;
    }
  };

  const handleAnalyzeFromSearch = async (url) => {
    const r = await submitForAnalysis(url, 'link');
    if (r?.id) navigate(`/analysis/${r.id}`);
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-brand-border/70 bg-white/55 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo.svg.svg" alt="SaasBridge" className="h-10 w-10 object-contain" />
            <span className="font-bold tracking-tight text-brand-ink">SaasBridge</span>
          </div>
          <span className="hidden sm:block text-xs font-semibold uppercase tracking-[0.18em] text-brand-muted">Ürün karar platformu</span>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-6xl mx-auto px-6 pt-16 md:pt-24 pb-16">
        <div className="grid items-center gap-10 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-16">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-muted mb-7">
              <span className="w-7 h-px bg-brand-orange" /> Canlı pazar verisi
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-extrabold leading-[1.04] tracking-[-0.045em] mb-6 text-brand-ink">
              Ürünü değil,<br />
              <span className="text-brand-orange">kararını analiz et.</span>
            </h1>

            <p className="text-lg md:text-xl text-brand-muted max-w-2xl leading-relaxed">
              Bir ürün linkinden fiyat, rekabet ve müşteri sinyallerini çıkar. Ne satacağını sezgiyle değil, güncel pazar verisiyle seç.
            </p>

            <form onSubmit={handleSubmit} className="mt-8">
              <div className="flex flex-col sm:flex-row sm:items-center bg-white border border-brand-border rounded-[1.4rem] overflow-hidden focus-within:border-brand-orange transition-all shadow-[0_20px_60px_rgba(148,116,129,.12)] p-2">
                <div className="flex shrink-0 items-center pl-5 text-brand-muted">
                  {isUrl(input) ? <Link size={18} /> : <Search size={18} />}
                </div>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ürün linki yapıştır ya da 'terlik' gibi anahtar kelime yaz..."
                  className="flex-1 bg-transparent text-brand-ink placeholder-brand-muted/70 px-4 py-4 text-base outline-none min-w-0"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading || searching}
                  className="btn-primary m-2 flex shrink-0 items-center gap-2 whitespace-nowrap"
                >
                  {loading || searching ? (
                    <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <ArrowUpRight size={16} />
                  )}
                  {isUrl(input) ? 'Analiz Et' : 'Ara'}
                </button>
              </div>
            </form>

            {error && <p className="text-red-400 text-sm mt-3">{error}</p>}

            {!searchResults && (
              <div className="mt-6 flex flex-wrap gap-2">
                {EXAMPLE_PRODUCTS.map((url, i) => {
                  const label = ['Trendyol Airfryer', 'HB AirPods Pro', 'Amazon Logitech'][i];
                  return (
                    <button
                      key={i}
                      onClick={() => setInput(url)}
                      className="text-xs bg-white/70 border border-brand-border hover:border-brand-orange text-brand-muted hover:text-brand-ink px-3 py-1.5 rounded-full transition-colors"
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <img
            src="/logo.svg.svg"
            alt=""
            width={606}
            height={653}
            className="h-auto w-40 justify-self-end md:w-full md:max-w-[22rem]"
          />
        </div>

        {/* Search Results */}
        {searchResults && (
          <SearchResults
            results={searchResults}
            onAnalyze={handleAnalyzeFromSearch}
            onClose={() => setSearchResults(null)}
          />
        )}

        {/* Feature pills */}
        {!searchResults && (
          <div className="mt-20 grid grid-cols-1 md:grid-cols-3 border-y border-brand-border divide-y md:divide-y-0 md:divide-x divide-brand-border">
            {[
              { icon: ScanSearch, title: 'Pazarı tara', desc: 'Fiyat, stok ve rakip hareketlerini tek görünümde topla.' },
              { icon: ChartNoAxesCombined, title: 'Sinyali oku', desc: 'Talep ve rekabet verisini anlaşılır bir karara dönüştür.' },
              { icon: WandSparkles, title: 'Satışa hazırla', desc: 'Ürün metnini ve kreatiflerini pazaryerine göre üret.' },
            ].map((f) => (
              <div key={f.title} className="py-7 md:px-8 first:md:pl-0 last:md:pr-0">
                <f.icon size={21} className="text-brand-orange mb-5" />
                <div className="font-bold text-brand-ink">{f.title}</div>
                <div className="text-brand-muted text-sm mt-2 leading-relaxed">{f.desc}</div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
