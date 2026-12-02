import express from 'express';
import { checkVideoStatus } from '../generators/fal.js';
import { supabase } from '../supabase/client.js';

const router = express.Router();

// GET /api/video/status/:analysisId — check video generation status
router.get('/status/:analysisId', async (req, res, next) => {
  const { data: analysis } = await supabase
    .from('analyses')
    .select('fal_video_request_id, generated_video_url')
    .eq('id', req.params.analysisId)
    .single();

  if (!analysis) return res.status(404).json({ error: 'Bulunamadı' });

  if (analysis.generated_video_url) {
    return res.json({ status: 'completed', videoUrl: analysis.generated_video_url });
  }

  if (!analysis.fal_video_request_id) {
    return res.json({ status: 'not_started', videoUrl: null });
  }

  const result = await checkVideoStatus(analysis.fal_video_request_id).catch(next);
  if (!result) return;

  if (result.status === 'completed' && result.videoUrl) {
    await supabase
      .from('analyses')
      .update({ generated_video_url: result.videoUrl })
      .eq('id', req.params.analysisId);
  }

  res.json(result);
});

export default router;
