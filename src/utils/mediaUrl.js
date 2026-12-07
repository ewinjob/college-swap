const backendBase = (import.meta.env.VITE_BACKEND_URL || '').replace(/\/$/, '');

export const getMediaUrl = (value) => {
  if (Array.isArray(value)) return getMediaUrl(value[0]);
  if (typeof value !== 'string' || !value) return '';
  return value.startsWith('http') || value.startsWith('data:') ? value : `${backendBase}${value.startsWith('/') ? '' : '/'}${value}`;
};
