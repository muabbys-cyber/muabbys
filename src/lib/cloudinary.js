import { uploadMediaFile as uploadToSupabaseFallback } from './supabase';

const DEFAULT_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'ipc8ez8g';
const DEFAULT_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'muabbys_assets';

const MAX_IMAGE_MB = 15;
const MAX_VIDEO_MB = 60;

/**
 * Injects Cloudinary automatic format + quality optimization (f_auto,q_auto)
 * into uploaded image delivery URLs for fast loading on Ghana mobile networks.
 */
export function optimizeCloudinaryUrl(url, isVideo = false) {
  if (!url || !url.includes('res.cloudinary.com')) return url;
  if (isVideo) {
    return url.replace('/video/upload/', '/video/upload/q_auto/');
  }
  if (url.includes('/image/upload/f_auto')) return url;
  return url.replace('/image/upload/', '/image/upload/f_auto,q_auto/');
}

/**
 * Validates and uploads an image or video to Cloudinary (with live progress percentage).
 * Gracefully falls back to Supabase Storage if Cloudinary is unreachable.
 */
export async function uploadAssetToCloudinary(
  file,
  {
    folder = 'muabbys/products',
    resourceType = 'auto',
    cloudName,
    uploadPreset,
    onProgress,
  } = {}
) {
  if (!file) throw new Error('No file was selected.');

  const isVideo =
    resourceType === 'video' ||
    (file.type && file.type.startsWith('video/')) ||
    /\.(mp4|webm|mov)$/i.test(file.name);

  const maxMb = isVideo ? MAX_VIDEO_MB : MAX_IMAGE_MB;
  if (file.size > maxMb * 1024 * 1024) {
    throw new Error(
      `This ${isVideo ? 'video' : 'photo'} is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum allowed is ${maxMb} MB.`
    );
  }

  if (!isVideo && file.type && !file.type.startsWith('image/')) {
    throw new Error('Please choose a valid photo file (JPG, PNG, or WebP).');
  }

  const activeCloud = (cloudName || DEFAULT_CLOUD_NAME || '').trim();
  const activePreset = (uploadPreset || DEFAULT_UPLOAD_PRESET || '').trim();

  if (activeCloud && activePreset) {
    try {
      const endpointType = isVideo ? 'video' : 'image';
      const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(activeCloud)}/${endpointType}/upload`;

      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', activePreset);
      if (folder) formData.append('folder', folder);

      const data = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', endpoint);

        xhr.upload.onprogress = (evt) => {
          if (evt.lengthComputable && typeof onProgress === 'function') {
            onProgress(Math.round((evt.loaded / evt.total) * 100));
          }
        };

        xhr.onload = () => {
          try {
            const parsed = JSON.parse(xhr.responseText || '{}');
            if (xhr.status >= 200 && xhr.status < 300 && parsed.secure_url) {
              resolve(parsed);
            } else {
              reject(new Error(parsed?.error?.message || `Cloudinary rejected upload (${xhr.status})`));
            }
          } catch {
            reject(new Error('Unexpected response from Cloudinary.'));
          }
        };

        xhr.onerror = () => reject(new Error('Network connection dropped while uploading to Cloudinary.'));
        xhr.ontimeout = () => reject(new Error('Upload timed out. Please try a smaller file or check your internet.'));
        xhr.timeout = 120000;
        xhr.send(formData);
      });

      return {
        url: optimizeCloudinaryUrl(data.secure_url, isVideo),
        provider: 'cloudinary',
        publicId: data.public_id,
      };
    } catch (cloudErr) {
      console.warn('Cloudinary upload error, falling back to Supabase Storage:', cloudErr);
      try {
        if (typeof onProgress === 'function') onProgress(65);
        const fallbackUrl = await uploadToSupabaseFallback(file, folder.replace(/^muabbys\//, ''));
        if (typeof onProgress === 'function') onProgress(100);
        return {
          url: fallbackUrl,
          provider: 'supabase',
          warning: `Saved via backup storage (Cloudinary note: ${cloudErr.message}).`,
        };
      } catch (sbErr) {
        throw new Error(`Upload failed: ${cloudErr.message}. Backup also failed: ${sbErr.message}`);
      }
    }
  }

  // Fallback if Cloudinary credentials cleared
  const fallbackUrl = await uploadToSupabaseFallback(file, folder.replace(/^muabbys\//, ''));
  return { url: fallbackUrl, provider: 'supabase' };
}
