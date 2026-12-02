import { useState, useEffect, useCallback } from 'react';
import { analyzeProduct, getAnalysis, getVideoStatus } from '../lib/api';

const TERMINAL_STATUSES = new Set(['completed', 'error']);
const POLL_INTERVAL = 2000;
const VIDEO_POLL_INTERVAL = 5000;

export function useAnalysis() {
  const [analysisId, setAnalysisId] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [videoStatus, setVideoStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const submit = useCallback(async (query, queryType = 'link') => {
    setLoading(true);
    setError(null);
    setAnalysis(null);
    setVideoStatus(null);
    setAnalysisId(null);

    try {
      const result = await analyzeProduct(query, queryType);
      setAnalysisId(result.id);
    } catch (err) {
      setError(err.response?.data?.error || 'Analiz başlatılamadı');
      setLoading(false);
    }
  }, []);

  // Poll analysis status
  useEffect(() => {
    if (!analysisId) return;

    const poll = async () => {
      try {
        const data = await getAnalysis(analysisId);
        setAnalysis(data);

        if (TERMINAL_STATUSES.has(data.status)) {
          setLoading(false);
        }
      } catch (err) {
        console.error('Poll error:', err.message);
      }
    };

    poll();
    const interval = setInterval(() => {
      if (analysis && TERMINAL_STATUSES.has(analysis.status)) {
        clearInterval(interval);
        return;
      }
      poll();
    }, POLL_INTERVAL);

    return () => clearInterval(interval);
  }, [analysisId]);

  // Poll video status separately (runs longer)
  useEffect(() => {
    if (!analysisId || !analysis?.fal_video_request_id) return;
    if (videoStatus?.status === 'completed' || videoStatus?.status === 'failed') return;

    const pollVideo = async () => {
      try {
        const vs = await getVideoStatus(analysisId);
        setVideoStatus(vs);
      } catch (err) {
        console.error('Video poll error:', err.message);
      }
    };

    const interval = setInterval(pollVideo, VIDEO_POLL_INTERVAL);
    pollVideo();

    return () => clearInterval(interval);
  }, [analysisId, analysis?.fal_video_request_id, videoStatus?.status]);

  const reset = useCallback(() => {
    setAnalysisId(null);
    setAnalysis(null);
    setVideoStatus(null);
    setLoading(false);
    setError(null);
  }, []);

  return { submit, analysis, videoStatus, loading, error, reset };
}
