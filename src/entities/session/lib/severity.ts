import { SessionListItem } from '../model/types';
import { toNumber, toBoolean } from '../../../shared/lib/normalize';

const log1p = (value: number) => Math.log(1 + Math.max(0, value));

export const computeSeverity = (item: SessionListItem): number => {
  const stats = item.stats ?? {};
  const jsErrors = toNumber(stats.jsErrors) ?? 0;
  const consoleErrors = toNumber(stats.consoleErrors) ?? 0;
  const failedRequests = toNumber(stats.failedRequests) ?? 0;
  const pendingRequests = toNumber(stats.pendingRequests) ?? 0;
  const p95RequestMs = toNumber(stats.p95RequestMs) ?? 0;
  const rageClicks = toNumber(stats.rageClicks) ?? 0;
  const deadClicks = toNumber(stats.deadClicks) ?? 0;
  const corrupted = toBoolean(item.flags?.corrupted) ?? false;

  const base =
    10 * log1p(jsErrors) +
    6 * log1p(consoleErrors) +
    8 * log1p(failedRequests) +
    4 * log1p(pendingRequests) +
    3 * log1p(rageClicks) +
    3 * log1p(deadClicks) +
    2 * log1p(p95RequestMs / 100);

  return base + (corrupted ? 100 : 0);
};
