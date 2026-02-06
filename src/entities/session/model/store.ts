import { create } from 'zustand';
import { getSessionDetail, getSessionsList } from '../api/sessions';
import { SessionDetail, SessionListItem } from './types';

export type FiltersState = {
  jsErrors: boolean;
  failedRequests: boolean;
  pendingRequests: boolean;
  rageClicks: boolean;
  deadClicks: boolean;
  corrupted: boolean;
  entryQuery: string;
  lastRouteQuery: string;
};

export type SortKey =
  | 'startedAt_desc'
  | 'startedAt_asc'
  | 'severity_desc'
  | 'severity_asc';

type SessionsState = {
  items: SessionListItem[];
  total: number | null;
  limit: number;
  loadedPages: Set<number>;
  isLoading: boolean;
  error: string | null;
  filters: FiltersState;
  sort: SortKey;
  scrollOffset: number;
  details: Record<string, SessionDetail>;
  fetchNextPage: () => Promise<void>;
  fetchPage: (page: number) => Promise<void>;
  getDetail: (id: string) => Promise<SessionDetail>;
  setFilters: (next: Partial<FiltersState>) => void;
  setSort: (next: SortKey) => void;
  setScrollOffset: (offset: number) => void;
  resetError: () => void;
};

const defaultFilters: FiltersState = {
  jsErrors: false,
  failedRequests: false,
  pendingRequests: false,
  rageClicks: false,
  deadClicks: false,
  corrupted: false,
  entryQuery: '',
  lastRouteQuery: '',
};

export const useSessionsStore = create<SessionsState>((set, get) => ({
  items: [],
  total: null,
  limit: 150,
  loadedPages: new Set(),
  isLoading: false,
  error: null,
  filters: defaultFilters,
  sort: 'startedAt_desc',
  scrollOffset: 0,
  details: {},

  fetchPage: async (page: number) => {
    const { loadedPages, isLoading, limit } = get();
    if (loadedPages.has(page) || isLoading) return;
    set({ isLoading: true });
    try {
      const response = await getSessionsList(page, limit);
      set(state => {
        const seen = new Set(state.items.map(item => item.id));
        const merged = [...state.items];
        response.items.forEach(item => {
          if (!seen.has(item.id)) {
            merged.push(item);
            seen.add(item.id);
          }
        });
        const nextPages = new Set(state.loadedPages);
        nextPages.add(page);
        return {
          items: merged,
          total: response.total,
          loadedPages: nextPages,
          error: null,
        };
      });
    } catch (err) {
      set({ error: (err as Error).message ?? 'Failed to load sessions' });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchNextPage: async () => {
    const nextPage = get().loadedPages.size + 1;
    await get().fetchPage(nextPage);
  },

  getDetail: async (id: string) => {
    const cached = get().details[id];
    if (cached) return cached;
    const detail = await getSessionDetail(id);
    set(state => ({ details: { ...state.details, [id]: detail } }));
    return detail;
  },

  setFilters: (next: Partial<FiltersState>) =>
    set(state => ({ filters: { ...state.filters, ...next } })),

  setSort: (next: SortKey) => set({ sort: next }),

  setScrollOffset: (offset: number) => set({ scrollOffset: offset }),

  resetError: () => set({ error: null }),
}));
