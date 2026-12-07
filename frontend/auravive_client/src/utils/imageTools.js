// Helpers for photos and videos chosen on a phone.

export const MAX_VIDEO_MB = 30;

const VIDEO_EXTENSIONS = ['.mp4', '.mov', '.webm'];

export const formatFileSize = (bytes) => {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

// Returns a message if the video cannot be used, or null if it is fine.
export const checkVideo = (file) => {
  const name = file.name.toLowerCase();
  const hasKnownExtension = VIDEO_EXTENSIONS.some((ext) => name.endsWith(ext));

  if (!file.type.startsWith('video/') || !hasKnownExtension) {
    return 'Please choose an MP4, MOV or WebM video.';
  }

  if (file.size > MAX_VIDEO_MB * 1024 * 1024) {
    return `This video is ${formatFileSize(file.size)}. Please choose one under ${MAX_VIDEO_MB} MB, or trim it first.`;
  }

  return null;
};

// Shrinks a photo before it is sent, which saves mobile data. Drawing it to a
// canvas also removes hidden details such as the location it was taken at.
export const compressImage = (file, maxSide = 1600, quality = 0.82) =>
  new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please choose a photo.'));
      return;
    }

    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(url);

      const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));

      const context = canvas.getContext('2d');
      // A white background, so transparent images do not turn black.
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('This photo could not be prepared. Try another one.'));
            return;
          }

          const baseName = file.name.replace(/\.[^.]+$/, '') || 'photo';
          resolve(new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' }));
        },
        'image/jpeg',
        quality
      );
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('This photo could not be read. Try another one.'));
    };

    image.src = url;
  });