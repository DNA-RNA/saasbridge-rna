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

// Start async 5-8 second product video — returns request_id immediately
export async function startVideoGeneration(imageUrl, productName) {
  const prompt = `Smooth cinematic product showcase of ${productName}.
Professional lighting, slow camera zoom, clean background, e-commerce advertisement style.
High quality, 5 seconds.`;

  // wan/v2.1/image-to-video: reliable, 5s video, good quality for e-commerce
  const { request_id } = await fal.queue.submit('fal-ai/wan/v2.1/image-to-video', {
    input: {
      image_url: imageUrl,
      prompt,
      num_frames: 81,     // ~5 seconds at 16fps
      guidance_scale: 5.0,
      num_inference_steps: 20,
    },
  });

  return request_id;
}

export async function checkVideoStatus(requestId) {
  const status = await fal.queue.status('fal-ai/wan/v2.1/image-to-video', {
    requestId,
    logs: false,
  });

  if (status.status === 'COMPLETED') {
    const result = await fal.queue.result('fal-ai/wan/v2.1/image-to-video', {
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
