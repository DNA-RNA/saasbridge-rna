import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';
import { getAnalysis, getVideoStatus } from '../lib/api';
import { exportDashboardPDF } from '../lib/pdf';
import ProgressTracker from '../components/ProgressTracker';
import ScoreCard from '../components/Dashboard/ScoreCard';
import ProductInfo from '../components/Dashboard/ProductInfo';
import CompetitorTable from '../components/Dashboard/CompetitorTable';
import CustomerSignals from '../components/Dashboard/CustomerSignals';
import ContentSection from '../components/Dashboard/ContentSection';
import VideoSection from '../components/Dashboard/VideoSection';
import PazarKarti from '../components/Dashboard/PazarKarti';
import MarketplaceAction from '../components/Dashboard/MarketplaceAction';

const TERMINAL = new Set(['completed', 'error']);

export default function Analysis() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState(null);
  const [videoStatus, setVideoStatus] = useState(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (!id) return;

    const poll = async () => {
      try {
        const data = await getAnalysis(id);
        setAnalysis(data);
        return data;
      } catch (err) {
        console.error('Poll error:', err);
        return null;
      }
    };

    poll();
    const interval = setInterval(async () => {
      const data = await poll();
      if (data && TERMINAL.has(data.status)) clearInterval(interval);
    }, 2000);

    return () => clearInterval(interval);
  }, [id]);

  useEffect(() => {
    if (!analysis?.fal_video_request_id) return;
    if (videoStatus?.status === 'completed' || videoStatus?.status === 'failed') return;

    const pollVideo = async () => {
      try {
        const vs = await getVideoStatus(id);
        setVideoStatus(vs);
      } catch (err) {
        console.error('Video poll error:', err);
      }
    };

    pollVideo();
    const interval = setInterval(pollVideo, 5000);
    return () => clearInterval(interval);
  }, [id, analysis?.fal_video_request_id, videoStatus?.status]);

  const handleExportPDF = async () => {
    setExporting(true);
    await exportDashboardPDF('dashboard-content', `saasbridge-${analysis?.product_name || id}`);
    setExporting(false);
  };

  const isLoading = !analysis || !TERMINAL.has(analysis.status);

  return (
    <div className="min-h-screen bg-brand-dark">
      {/* Header */}
      <header className="border-b border-brand-border sticky top-0 z-10 bg-brand-dark/95 backdrop-blur">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-brand-muted hover:text-white transition-colors"
          >
            <ArrowLeft size={18} />
            <span className="text-sm">Geri</span>
          </button>

          <div className="text-sm font-medium truncate max-w-md text-center">
            {analysis?.product_name || analysis?.query || 'Analiz ediliyor...'}
          </div>

          {analysis?.status === 'completed' && (
            <button
              onClick={handleExportPDF}
              disabled={exporting}
              className="flex items-center gap-2 btn-secondary text-sm"
            >
              <Download size={15} />
              {exporting ? 'İndiriliyor...' : 'PDF İndir'}
            </button>
          )}
          {analysis?.status !== 'completed' && <div className="w-24" />}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Progress */}
        {isLoading && (
          <ProgressTracker status={analysis?.status} hasVideoJob={!!analysis?.fal_video_request_id} />
        )}

        {analysis?.status === 'error' && (
          <div className="card border-red-500/30 text-center py-12">
            <p className="text-red-400 font-medium">Analiz sırasında bir hata oluştu</p>
            <p className="text-brand-muted text-sm mt-2">{analysis.error_message}</p>
            <button onClick={() => navigate('/')} className="btn-primary mt-6">
              Tekrar Dene
            </button>
          </div>
        )}

        {/* Dashboard */}
        {analysis && (
          <div id="dashboard-content" className="space-y-6">
            {/* Top row: Score + Product Info */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <ScoreCard analysis={analysis} />
              <div className="lg:col-span-2">
                <ProductInfo analysis={analysis} />
              </div>
            </div>

            {/* Pazar kartı — price/stock across marketplaces */}
            {(analysis.current_price || analysis.competitor_data?.length > 0) && (
              <PazarKarti analysis={analysis} />
            )}

            {/* Competitor table */}
            {(analysis.competitor_data?.length > 0 || isLoading) && (
              <CompetitorTable
                competitors={analysis.competitor_data || []}
                currentPrice={analysis.current_price}
                currentMarketplace={analysis.source_marketplace}
                loading={isLoading && !analysis.competitor_data?.length}
              />
            )}

            {/* Customer signals — Müşteri sesi */}
            {analysis.customer_signals && Object.keys(analysis.customer_signals).length > 0 && (
              <CustomerSignals signals={analysis.customer_signals} />
            )}

            {/* Sales kit — Satış kiti */}
            {analysis.generated_content && Object.keys(analysis.generated_content).length > 0 && (
              <ContentSection content={analysis.generated_content} />
            )}

            {/* fal.ai media — image + video */}
            <VideoSection
              videoStatus={videoStatus}
              generatedImageUrl={analysis.generated_image_url}
              hasVideoJob={!!analysis.fal_video_request_id}
            />

            {/* Marketplace push — only when completed */}
            {analysis.status === 'completed' && (
              <MarketplaceAction analysis={analysis} />
            )}

          </div>
        )}
      </main>
    </div>
  );
}
