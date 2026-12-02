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

export async function startVideoGeneration(imageUrl, productName) {
  const name = productName?.replace(/\s+/g, ' ').trim().slice(0, 160);
  const prompt = [
    'Use the supplied image as the exact first frame and visual reference for the entire clip.',
    name ? `Product listing title for identification: ${JSON.stringify(name)}.` : '',
    'Keep the same product, model, shape, materials, colors, markings, and accessories visible in the reference image. The image is authoritative if the listing title differs.',
    'Keep the product still and in frame. Apply only a gentle, continuous camera push-in.',
    'No cuts, morphing, substitute products, new objects, or changes to the product or background.',
  ].filter(Boolean).join(' ');

  const { request_id } = await fal.queue.submit(VIDEO_MODEL, {
    input: {
      image_url: imageUrl,
      prompt,
      prompt_optimizer: false,
    },
  });

  return request_id;
}

export async function checkVideoStatus(requestId) {
  const failed = { status: 'failed', videoUrl: null };

  try {
    const status = await fal.queue.status(VIDEO_MODEL, {
      requestId,
      logs: false,
    });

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
