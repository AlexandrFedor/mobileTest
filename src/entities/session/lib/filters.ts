import { FiltersState } from '../model/store';
import { SessionListItem } from '../model/types';
import { matchesTextOrRegex } from '../../../shared/lib/text';
import { toBoolean, toNumber } from '../../../shared/lib/normalize';

const numericFilterConfig: Array<[keyof FiltersState, keyof NonNullable<SessionListItem['stats']>]> = [
  ['jsErrors', 'jsErrors'],
  ['failedRequests', 'failedRequests'],
  ['pendingRequests', 'pendingRequests'],
  ['rageClicks', 'rageClicks'],
  ['deadClicks', 'deadClicks'],
];

export const isFiltering = (filters: FiltersState): boolean =>
  numericFilterConfig.some(([key]) => filters[key]) ||
  filters.corrupted ||
  filters.entryQuery.trim().length > 0 ||
  filters.lastRouteQuery.trim().length > 0;

export const applyFilters = (
  items: SessionListItem[],
  filters: FiltersState,
): SessionListItem[] => {
  return items.filter(item => {
    const stats = item.stats ?? {};

    for (const [flag, key] of numericFilterConfig) {
      if (filters[flag] && (toNumber(stats[key]) ?? 0) <= 0) return false;
    }

    if (filters.corrupted && !(toBoolean(item.flags?.corrupted) ?? false)) return false;

    if (filters.entryQuery.trim()) {
      const entry = item.entryUrl ?? '';
      if (!matchesTextOrRegex(entry, filters.entryQuery)) return false;
    }

    if (filters.lastRouteQuery.trim()) {
      const last = item.lastRoute ?? '';
      if (!matchesTextOrRegex(last, filters.lastRouteQuery)) return false;
    }

    return true;
  });
};
