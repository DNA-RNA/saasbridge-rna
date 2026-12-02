import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Link, TrendingUp, Zap, BarChart3 } from 'lucide-react';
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
    <div className="min-h-screen bg-brand-dark">
      {/* Header */}
      <header className="border-b border-brand-border">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-brand-orange rounded-xl flex items-center justify-center">
              <BarChart3 size={18} className="text-white" />
            </div>
            <span className="text-xl font-bold">SaasBridge</span>
          </div>
          <span className="text-sm text-brand-muted">Akıllı Ürün Analizi</span>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-4xl mx-auto px-6 pt-20 pb-12">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-brand-card border border-brand-border rounded-full px-4 py-2 text-sm text-brand-orange mb-6">
            <Zap size={14} />
            <span>AI destekli canlı analiz</span>
          </div>

          <h1 className="text-5xl font-extrabold leading-tight mb-4">
            Bu ürün ne kadar<br />
            <span className="text-brand-orange">sattı, satmalı mısın?</span>
          </h1>

          <p className="text-xl text-brand-muted max-w-xl mx-auto">
            Ürün linkini yapıştır ya da anahtar kelime yaz.
            Fiyat, stok, rakip ve müşteri sinyallerini canlı toplayalım.
          </p>
        </div>

        {/* Search Box */}
        <form onSubmit={handleSubmit} className="relative">
          <div className="flex items-center bg-brand-card border border-brand-border rounded-2xl overflow-hidden focus-within:border-brand-orange transition-colors">
            <div className="flex items-center gap-2 pl-5 text-brand-muted">
              {isUrl(input) ? <Link size={18} /> : <Search size={18} />}
            </div>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ürün linki yapıştır ya da 'terlik' gibi anahtar kelime yaz..."
              className="flex-1 bg-transparent text-white placeholder-brand-muted px-4 py-5 text-base outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading || searching}
              className="btn-primary m-2 flex items-center gap-2 whitespace-nowrap"
            >
              {loading || searching ? (
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <TrendingUp size={16} />
              )}
              {isUrl(input) ? 'Analiz Et' : 'Ara'}
            </button>
          </div>
        </form>

        {error && (
          <p className="text-red-400 text-sm mt-3 text-center">{error}</p>
        )}

        {/* Quick examples */}
        {!searchResults && (
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {EXAMPLE_PRODUCTS.map((url, i) => {
              const label = ['Trendyol Airfryer', 'HB AirPods Pro', 'Amazon Logitech'][i];
              return (
                <button
                  key={i}
                  onClick={() => setInput(url)}
                  className="text-xs bg-brand-card border border-brand-border hover:border-brand-orange text-brand-muted hover:text-white px-3 py-1.5 rounded-full transition-colors"
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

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
          <div className="mt-16 grid grid-cols-3 gap-4">
            {[
              { icon: '🕷', title: 'Canlı Scraping', desc: 'Scrape.do ile anlık veri' },
              { icon: '🤖', title: 'AI Analiz', desc: 'Wiro ile derin içgörü' },
              { icon: '🎬', title: 'İçerik Üretimi', desc: 'fal.ai ile görsel + video' },
            ].map((f) => (
              <div key={f.title} className="card text-center">
                <div className="text-3xl mb-2">{f.icon}</div>
                <div className="font-semibold text-sm">{f.title}</div>
                <div className="text-brand-muted text-xs mt-1">{f.desc}</div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
