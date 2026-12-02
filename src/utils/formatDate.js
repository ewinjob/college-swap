// Format MongoDB createdAt timestamp into date only (e.g. "02 Dec 2026")
export const formatPostedDateTime = (dateValue, fallback = 'Recently') => {
  if (!dateValue) return fallback;
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return fallback;

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};
