export type SessionListItem = {
  id: string;
  startedAt?: number | null;
  durationMs?: number | null;
  entryUrl?: string | null;
  lastRoute?: string | null;
  eventCount?: number | null;
  stats?: {
    jsErrors?: number | null;
    consoleErrors?: number | null;
    failedRequests?: number | null;
    pendingRequests?: number | null;
    p95RequestMs?: number | null;
    rageClicks?: number | null;
    deadClicks?: number | null;
  } | null;
  flags?: {
    corrupted?: boolean | null;
  } | null;
};

export type SessionListResponse = {
  page: number;
  limit: number;
  total: number;
  items: SessionListItem[];
};

export type SessionEvent = {
  eventId?: string | null;
  ts?: number | null;
  type?: string | null;
  data?: unknown;
};

export type SessionDetail = {
  id: string;
  startedAt?: number | null;
  endedAt?: number | null;
  user?: {
    id?: string | null;
    locale?: string | null;
  } | null;
  device?: {
    ua?: string | null;
    viewport?: string | null;
    os?: string | null;
  } | null;
  events?: SessionEvent[] | null;
};
