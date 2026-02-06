import { SessionDetail, SessionEvent } from '../model/types';
import { asArray, safeObject, toNumber, toString } from '../../../shared/lib/normalize';

export const CATEGORY_ORDER = [
  'Navigation',
  'UI',
  'Network',
  'Errors',
  'Performance',
  'Unknown',
] as const;

export type Category = (typeof CATEGORY_ORDER)[number];

export type UiEvent = {
  id: string;
  ts: number;
  type: string;
  data: unknown;
  category: Category;
  source: 'event' | 'anomaly';
};

export const categorize = (type: string): Category => {
  if (type.startsWith('nav.')) return 'Navigation';
  if (type.startsWith('ui.')) return 'UI';
  if (type.startsWith('net.')) return 'Network';
  if (type.startsWith('error.') || type.startsWith('console.')) return 'Errors';
  if (type.startsWith('perf.')) return 'Performance';
  return 'Unknown';
};

export const isFailedRequest = (event: UiEvent) => {
  if (!event.type.startsWith('net.response')) return false;
  const data = safeObject(event.data);
  const status = toNumber(data.status) ?? 0;
  if (status >= 400) return true;
  if (data.ok === false) return true;
  return false;
};

const getRequestId = (event: UiEvent): string | null => {
  const data = safeObject(event.data);
  const id = toString(data.requestId);
  return id ?? null;
};

export const buildUiEvents = (detail: SessionDetail): UiEvent[] => {
  const rawEvents = asArray<SessionEvent>(detail.events);
  const baseEvents = rawEvents.map((ev, index) => {
    const ts = toNumber(ev.ts) ?? 0;
    const type = toString(ev.type) ?? 'unknown';
    return {
      id: ev.eventId ?? `${detail.id}_${index}`,
      ts,
      type,
      data: ev.data,
      category: categorize(type),
      source: 'event' as const,
      index,
    };
  });

  const requests = new Map<string, UiEvent>();
  const responses = new Map<string, UiEvent>();
  const errors = new Map<string, UiEvent>();
  const aborts = new Map<string, UiEvent>();
  const anomalies: UiEvent[] = [];

  baseEvents.forEach(ev => {
    if (!ev.type.startsWith('net.')) return;
    const requestId = getRequestId(ev);
    if (!requestId) {
      anomalies.push({
        id: `${ev.id}_no_requestId`,
        ts: ev.ts,
        type: 'net.anomaly',
        data: { reason: 'missing requestId', originalType: ev.type },
        category: 'Network',
        source: 'anomaly',
      });
      return;
    }
    if (ev.type.startsWith('net.request')) requests.set(requestId, ev);
    else if (ev.type.startsWith('net.response')) responses.set(requestId, ev);
    else if (ev.type.startsWith('net.error')) errors.set(requestId, ev);
    else if (ev.type.startsWith('net.abort')) aborts.set(requestId, ev);
  });

  responses.forEach((ev, requestId) => {
    if (!requests.has(requestId)) {
      anomalies.push({
        id: `${ev.id}_response_without_request`,
        ts: ev.ts,
        type: 'net.anomaly',
        data: { reason: 'response without request', requestId },
        category: 'Network',
        source: 'anomaly',
      });
    }
  });

  const pendingIds: string[] = [];
  requests.forEach((_, requestId) => {
    if (!responses.has(requestId) && !errors.has(requestId) && !aborts.has(requestId)) {
      pendingIds.push(requestId);
    }
  });

  const pendingEvents = pendingIds.map(requestId => ({
    id: `pending_${requestId}`,
    ts: requests.get(requestId)?.ts ?? 0,
    type: 'net.pending',
    data: { requestId },
    category: 'Network' as const,
    source: 'anomaly' as const,
  }));

  const uiEvents: UiEvent[] = [...baseEvents, ...anomalies, ...pendingEvents].map(ev => ({
    id: ev.id,
    ts: ev.ts,
    type: ev.type,
    data: ev.data,
    category: ev.category,
    source: ev.source,
  }));

  return uiEvents
    .map((ev, index) => ({ ...ev, index }))
    .sort((a, b) => (a.ts === b.ts ? a.index - b.index : a.ts - b.ts));
};
