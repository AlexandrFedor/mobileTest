import { SessionDetail } from '../model/types';
import { asArray, toString } from '../../../shared/lib/normalize';
import { editDistance, lcsAlign } from '../../../shared/lib/diff';
import { categorize } from './timeline';

export const sessionToSequence = (detail: SessionDetail): string[] => {
  return asArray(detail.events).map(ev => categorize(toString(ev.type) ?? 'unknown'));
};

export const findSimilarSessions = (
  base: SessionDetail,
  others: SessionDetail[],
  limit = 3,
) => {
  const baseSeq = sessionToSequence(base);
  return others
    .map(other => {
      const seq = sessionToSequence(other);
      const distance = editDistance(baseSeq, seq);
      const maxLen = Math.max(baseSeq.length, seq.length, 1);
      return {
        id: other.id,
        distance,
        similarity: 1 - distance / maxLen,
        seq,
      };
    })
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit);
};

export const buildDiff = (base: SessionDetail, otherSeq: string[]) => {
  const baseSeq = sessionToSequence(base);
  return lcsAlign(baseSeq, otherSeq);
};
