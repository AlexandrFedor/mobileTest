export const formatDuration = (ms?: number | null): string => {
  if (!ms || ms < 0) return '—';
  const totalSeconds = Math.floor(ms / 1000);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);
  if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
};

export const formatDateTime = (ts?: number | null): string => {
  if (!ts || ts <= 0) return '—';
  try {
    return new Date(ts).toLocaleString();
  } catch {
    return '—';
  }
};
