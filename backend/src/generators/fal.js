import { fal } from '@fal-ai/client';

fal.config({ credentials: process.env.FAL_KEY });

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

// Start async product video — stable-video-diffusion generates in ~20-40s vs WAN's 2-3min
export async function startVideoGeneration(imageUrl, productName) {
  const { request_id } = await fal.queue.submit('fal-ai/stable-video-diffusion', {
    input: {
      image_url: imageUrl,
      motion_bucket_id: 127,
      cond_aug: 0.02,
      fps: 7,
      num_frames: 25,     // ~3.5 seconds at 7fps, fast generation
    },
  });

  return request_id;
}

export async function checkVideoStatus(requestId) {
  const status = await fal.queue.status('fal-ai/stable-video-diffusion', {
    requestId,
    logs: false,
  });

  if (status.status === 'COMPLETED') {
    const result = await fal.queue.result('fal-ai/stable-video-diffusion', {
      requestId,
    });
    return {
      status: 'completed',
      videoUrl: result.data?.video?.url || result.video?.url || null,
    };
  }

  if (status.status === 'FAILED') {
    return { status: 'failed', videoUrl: null };
  }

  return { status: 'in_progress', videoUrl: null };
}
