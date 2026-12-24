import { vectorize, presetOptions } from '/index.js';

self.onmessage = (event) => {
  const { image, preset } = event.data;
  try {
    const result = vectorize(image, presetOptions(preset), {
      onProgress: (e) => self.postMessage({ type: 'progress', ...e }),
    });
    self.postMessage({
      type: 'done',
      svg: result.svg,
      stats: result.stats,
      width: result.width,
      height: result.height,
    });
  } catch (error) {
    self.postMessage({
      type: 'error',
      message: error instanceof Error ? error.message : String(error),
    });
  }
};
