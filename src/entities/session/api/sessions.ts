import { fetchJson } from '../../../shared/api/client';
import {
  SessionDetail,
  SessionEvent,
  SessionListItem,
  SessionListResponse,
} from '../model/types';
import {
  asArray,
  safeObject,
  toBoolean,
  toNumber,
  toString,
} from '../../../shared/lib/normalize';

const normalizeListItem = (
  raw: Record<string, unknown>,
  index: number,
): SessionListItem => {
  const statsRaw = safeObject(raw.stats);
  const flagsRaw = safeObject(raw.flags);

  return {
    id: toString(raw.id) ?? `unknown_${index}`,
    startedAt: toNumber(raw.startedAt),
    durationMs: toNumber(raw.durationMs),
    entryUrl: toString(raw.entryUrl),
    lastRoute: toString(raw.lastRoute),
    eventCount: toNumber(raw.eventCount),
    stats: {
      jsErrors: toNumber(statsRaw.jsErrors),
      consoleErrors: toNumber(statsRaw.consoleErrors),
      failedRequests: toNumber(statsRaw.failedRequests),
      pendingRequests: toNumber(statsRaw.pendingRequests),
      p95RequestMs: toNumber(statsRaw.p95RequestMs),
      rageClicks: toNumber(statsRaw.rageClicks),
      deadClicks: toNumber(statsRaw.deadClicks),
    },
    flags: {
      corrupted: toBoolean(flagsRaw.corrupted),
    },
  };
};

const normalizeEvent = (raw: Record<string, unknown>): SessionEvent => ({
  eventId: toString(raw.eventId),
  ts: toNumber(raw.ts),
  type: toString(raw.type),
  data: raw.data,
});

const normalizeDetail = (raw: Record<string, unknown>): SessionDetail => {
  const userRaw = safeObject(raw.user);
  const deviceRaw = safeObject(raw.device);

  return {
    id: toString(raw.id) ?? 'unknown',
    startedAt: toNumber(raw.startedAt),
    endedAt: toNumber(raw.endedAt),
    user: {
      id: toString(userRaw.id),
      locale: toString(userRaw.locale),
    },
    device: {
      ua: toString(deviceRaw.ua),
      viewport: toString(deviceRaw.viewport),
      os: toString(deviceRaw.os),
    },
    events: asArray<unknown>(raw.events).map(item =>
      normalizeEvent(safeObject(item)),
    ),
  };
};

export const getSessionsList = async (page: number, limit: number) => {
  const json = await fetchJson<SessionListResponse>(
    `/session/list?page=${page}&limit=${limit}`,
  );
  const raw = safeObject(json);
  const items = asArray<unknown>(raw.items).map((item, index) =>
    normalizeListItem(safeObject(item), index),
  );
  return {
    page: toNumber(raw.page) ?? page,
    limit: toNumber(raw.limit) ?? limit,
    total: toNumber(raw.total) ?? items.length,
    items,
  } as SessionListResponse;
};

export const getSessionDetail = async (id: string) => {
  const json = await fetchJson<SessionDetail>(`/session/${id}`);
  return normalizeDetail(safeObject(json));
};
