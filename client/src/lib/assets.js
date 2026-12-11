const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/api\/?$/, '');

// Cloudinary URLs are already absolute. Local /uploads paths get the API origin.
export const assetUrl = (path) => {
  if (!path) return '';
  return /^https?:\/\//.test(path) ? path : `${API_ORIGIN}${path}`;
};

export function isVideoAsset(path, type) {
  if (type === 'video') return true;
  if (!path) return false;
  return /\/video\/upload\//i.test(path) || /\.(mp4|webm|ogg|mov|avi|mkv|m4v)(\?.*)?$/i.test(path);
}
