import { fal } from '@fal-ai/client';

fal.config({ credentials: process.env.FAL_KEY });

const VIDEO_MODEL = 'fal-ai/minimax/video-01-live/image-to-video';
const TERMINAL_VIDEO_ERRORS = new Set([400, 401, 402, 403, 404, 410, 422]);

// Generate a lifestyle/usage scene image from product image
export async function generateProductImage(_imageUrl, prompt) {
  const enhancedPrompt = prompt ||
    'Professional product photography, lifestyle scene, Turkish home setting, studio quality, e-commerce ready';

  const result = await fal.run('fal-ai/flux/schnell', {
    input: {
      prompt: `${enhancedPrompt}, high quality, clean background, product showcase`,
      image_size: 'square_hd',
      num_inference_steps: 4,
      num_images: 1,
    },
  });

  return result.data?.images?.[0]?.url || result.images?.[0]?.url || null;
}

// minimax/video-01-live: bu hesapta test edildi, çalışıyor (~60-90s)
// stable-video-diffusion ve wan bu hesapta "Not Found" veya çok yavaş
export async function startVideoGeneration(imageUrl, productName) {
  const prompt = `Smooth cinematic product showcase of ${productName}. Professional lighting, slow zoom, clean background, e-commerce advertisement style.`;

  const { request_id } = await fal.queue.submit('fal-ai/minimax/video-01-live', {
    input: {
      first_frame_image: imageUrl,
      prompt,
    },
  });

  return request_id;
}

export async function checkVideoStatus(requestId) {
  const status = await fal.queue.status('fal-ai/minimax/video-01-live', {
    requestId,
    logs: false,
  });

  if (status.status === 'COMPLETED') {
    const result = await fal.queue.result('fal-ai/minimax/video-01-live', {
      requestId,
      logs: false,
    });
    return {
      status: 'completed',
      videoUrl: result.data?.video?.url || result.data?.video_url || null,
    };
  }

    if (status.error || status.status === 'FAILED') {
      console.error(`[fal] Video job failed (${requestId}): ${status.error_type || status.status}`);
      return failed;
    }

    if (status.status !== 'COMPLETED') {
      return { status: 'in_progress', videoUrl: null };
    }

    const { data } = await fal.queue.result(VIDEO_MODEL, { requestId });
    const videoUrl = data?.video?.url || data?.video_url;
    if (!videoUrl) {
      console.error(`[fal] Video result missing URL (${requestId})`);
      return failed;
    }

    return { status: 'completed', videoUrl };
  } catch (error) {
    if (!TERMINAL_VIDEO_ERRORS.has(error.status)) throw error;
    console.error(`[fal] Video result failed (${requestId}): HTTP ${error.status} ${error.body?.type || error.message}`);
    return failed;
  }
}
