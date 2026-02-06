import { SortKey } from '../model/store';
import { SessionListItem } from '../model/types';
import { computeSeverity } from './severity';

export const sortSessions = (
  items: SessionListItem[],
  sort: SortKey,
): SessionListItem[] => {
  const withIndex = items.map((item, index) => ({ item, index }));
  withIndex.sort((a, b) => {
    if (sort.startsWith('startedAt')) {
      const av = a.item.startedAt ?? 0;
      const bv = b.item.startedAt ?? 0;
      if (av === bv) return a.index - b.index;
      return sort === 'startedAt_desc' ? bv - av : av - bv;
    }
    const as = computeSeverity(a.item);
    const bs = computeSeverity(b.item);
    if (as === bs) return a.index - b.index;
    return sort === 'severity_desc' ? bs - as : as - bs;
  });
  return withIndex.map(entry => entry.item);
};
