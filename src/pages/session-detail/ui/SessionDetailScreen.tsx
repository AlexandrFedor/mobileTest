import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSessionsStore } from '../../../entities/session/model/store';
import { SessionDetail } from '../../../entities/session/model/types';
import { formatDateTime } from '../../../shared/lib/date';
import { safeStringify } from '../../../shared/lib/json';
import { CATEGORY_ORDER, buildUiEvents, isFailedRequest, UiEvent } from '../../../entities/session/lib/timeline';
import { buildDiff, findSimilarSessions } from '../../../entities/session/lib/similarity';

export const SessionDetailScreen: React.FC<{ route: any }> = ({ route }) => {
  const { id } = route.params;
  const getDetail = useSessionsStore(state => state.getDetail);
  const details = useSessionsStore(state => state.details);

  const [detail, setDetail] = useState<SessionDetail | null>(details[id] ?? null);
  const [loading, setLoading] = useState(!detail);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<Record<string, boolean>>({
    Navigation: true,
    UI: true,
    Network: true,
    Errors: true,
    Performance: true,
    Unknown: true,
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [navMessage, setNavMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    if (!detail) {
      setLoading(true);
      getDetail(id)
        .then(res => {
          if (mounted) setDetail(res);
        })
        .catch(err => {
          if (mounted) setError((err as Error).message ?? 'Failed to load session');
        })
        .finally(() => {
          if (mounted) setLoading(false);
        });
    }
    return () => {
      mounted = false;
    };
  }, [detail, getDetail, id]);

  const uiEvents = useMemo(() => (detail ? buildUiEvents(detail) : []), [detail]);

  const visibleEvents = useMemo(
    () => uiEvents.filter(ev => activeCategory[ev.category]),
    [activeCategory, uiEvents],
  );

  const selectedEvent = useMemo(
    () => visibleEvents.find(ev => ev.id === selectedId) ?? null,
    [selectedId, visibleEvents],
  );

  const goNext = (predicate: (event: UiEvent) => boolean) => {
    if (visibleEvents.length === 0) return;
    const startIndex = selectedEvent
      ? visibleEvents.findIndex(ev => ev.id === selectedEvent.id) + 1
      : 0;
    const next = visibleEvents.slice(startIndex).find(predicate);
    if (next) {
      setSelectedId(next.id);
      setNavMessage(null);
      return;
    }
    setSelectedId(null);
    setNavMessage('Подходящих событий больше нет');
  };

  const similarSessions = useMemo(() => {
    if (!detail) return [];
    const entries = Object.values(details).filter(other => other.id !== id);
    return findSimilarSessions(detail, entries, 3);
  }, [detail, details, id]);

  const diffView = useMemo(() => {
    if (!detail || similarSessions.length === 0) return null;
    const best = similarSessions[0];
    const aligned = buildDiff(detail, best.seq);
    return { best, aligned };
  }, [detail, similarSessions]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  if (error || !detail) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Ошибка: {error ?? 'нет данных'}</Text>
      </View>
    );
  }

  const jsonPreview = safeStringify(selectedEvent?.data ?? {}, {
    maxDepth: 5,
    maxLength: 6000,
  });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Сессия {detail.id}</Text>
      <Text style={styles.meta}>
        Start: {formatDateTime(detail.startedAt)} · End:{' '}
        {formatDateTime(detail.endedAt)}
      </Text>
      <Text style={styles.meta}>
        User: {detail.user?.id ?? '—'} · Locale: {detail.user?.locale ?? '—'}
      </Text>
      <Text style={styles.meta}>
        Device: {detail.device?.ua ?? '—'} · {detail.device?.os ?? '—'} ·{' '}
        {detail.device?.viewport ?? '—'}
      </Text>

      <Text style={styles.section}>Категории</Text>
      <View style={styles.rowWrap}>
        {CATEGORY_ORDER.map(cat => (
          <Pressable
            key={cat}
            style={[styles.chip, activeCategory[cat] ? styles.chipActive : styles.chipInactive]}
            onPress={() =>
              setActiveCategory(prev => ({ ...prev, [cat]: !prev[cat] }))
            }
          >
            <Text style={activeCategory[cat] ? styles.chipTextActive : styles.chipText}>
              {cat}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.section}>Навигация</Text>
      <View style={styles.rowWrap}>
        <Pressable style={styles.navButton} onPress={() => goNext(ev => ev.category === 'Errors')}>
          <Text style={styles.navText}>Следующая ошибка</Text>
        </Pressable>
        <Pressable style={styles.navButton} onPress={() => goNext(isFailedRequest)}>
          <Text style={styles.navText}>Следующий failed</Text>
        </Pressable>
        <Pressable style={styles.navButton} onPress={() => goNext(ev => ev.type === 'net.pending')}>
          <Text style={styles.navText}>Следующий pending</Text>
        </Pressable>
      </View>
      {navMessage ? <Text style={styles.muted}>{navMessage}</Text> : null}

      <Text style={styles.section}>Таймлайн</Text>
      {visibleEvents.length === 0 ? (
        <Text style={styles.muted}>Нет событий в выбранных категориях</Text>
      ) : (
        visibleEvents.map(ev => (
          <Pressable
            key={ev.id}
            onPress={() => setSelectedId(ev.id)}
            style={[styles.eventRow, selectedId === ev.id && styles.eventRowActive]}
          >
            <Text style={styles.eventTs}>{formatDateTime(ev.ts)}</Text>
            <View style={styles.eventBody}>
              <Text style={styles.eventType}>{ev.type}</Text>
              <Text style={styles.eventMeta}>
                {ev.category}
                {ev.source === 'anomaly' ? ' · anomaly' : ''}
              </Text>
            </View>
          </Pressable>
        ))
      )}

      <Text style={styles.section}>Детали события</Text>
      {selectedEvent ? (
        <View style={styles.detailBox}>
          <Text style={styles.detailText}>Type: {selectedEvent.type}</Text>
          <Text style={styles.detailText}>Time: {formatDateTime(selectedEvent.ts)}</Text>
          <Text style={styles.detailText}>Category: {selectedEvent.category}</Text>
          <Text style={styles.detailText}>Source: {selectedEvent.source}</Text>
          <Text style={styles.detailText}>Raw JSON:</Text>
          <Text style={styles.jsonBox}>{jsonPreview.text}</Text>
          {jsonPreview.truncated ? (
            <Text style={styles.muted}>JSON обрезан для стабильности UI</Text>
          ) : null}
        </View>
      ) : (
        <Text style={styles.muted}>Выберите событие в таймлайне</Text>
      )}

      <Text style={styles.section}>Похожие сессии (из загруженных)</Text>
      {similarSessions.length === 0 ? (
        <Text style={styles.muted}>Нет других загруженных сессий с событиями</Text>
      ) : (
        <View>
          {similarSessions.map(match => (
            <Text key={match.id} style={styles.meta}>
              {match.id} · similarity {(match.similarity * 100).toFixed(1)}%
            </Text>
          ))}
        </View>
      )}

      {diffView ? (
        <View style={styles.diffBox}>
          <Text style={styles.section}>Diff с {diffView.best.id}</Text>
          {diffView.aligned.aAligned.map((a, idx) => (
            <View key={`diff_${idx}`} style={styles.diffRow}>
              <Text style={styles.diffCell}>{a ?? '∅'}</Text>
              <Text style={styles.diffCell}>{diffView.aligned.bAligned[idx] ?? '∅'}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 16, paddingBottom: 32 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 6 },
  meta: { fontSize: 12, color: '#555', marginBottom: 4 },
  section: { marginTop: 16, marginBottom: 8, fontSize: 14, fontWeight: '600' },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14 },
  chipActive: { backgroundColor: '#1e88e5' },
  chipInactive: { backgroundColor: '#e0e0e0' },
  chipText: { color: '#444', fontSize: 12 },
  chipTextActive: { color: '#fff', fontSize: 12, fontWeight: '600' },
  navButton: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  navText: { fontSize: 12, color: '#333' },
  eventRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  eventRowActive: { backgroundColor: '#f0f7ff' },
  eventTs: { fontSize: 11, color: '#777' },
  eventBody: { marginTop: 4 },
  eventType: { fontSize: 13, fontWeight: '600', color: '#222' },
  eventMeta: { fontSize: 11, color: '#666' },
  detailBox: { backgroundColor: '#fafafa', padding: 12, borderRadius: 8 },
  detailText: { fontSize: 12, color: '#333', marginBottom: 4 },
  jsonBox: { fontSize: 11, fontFamily: 'Menlo', color: '#222', marginTop: 6 },
  muted: { fontSize: 12, color: '#888' },
  errorText: { fontSize: 12, color: '#b71c1c' },
  diffBox: { marginTop: 12, backgroundColor: '#f8f8f8', padding: 8, borderRadius: 8 },
  diffRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#eee' },
  diffCell: { flex: 1, fontSize: 11, paddingVertical: 4 },
});
