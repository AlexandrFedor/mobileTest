import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SessionListItem } from '../../../entities/session/model/types';
import { computeSeverity } from '../../../entities/session/lib/severity';
import { formatDateTime, formatDuration } from '../../../shared/lib/date';

const Stat: React.FC<{ label: string; value: number | null | undefined }> = ({
  label,
  value,
}) => (
  <View style={styles.stat}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value ?? 0}</Text>
  </View>
);

export const SessionCard: React.FC<{
  item: SessionListItem;
  onPress: () => void;
}> = ({ item, onPress }) => {
  const stats = item.stats ?? {};
  const severity = computeSeverity(item);

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <Text style={styles.title}>{item.id}</Text>
        <View
          style={[
            styles.badge,
            item.flags?.corrupted ? styles.badgeDanger : styles.badgeOk,
          ]}
        >
          <Text style={styles.badgeText}>
            {item.flags?.corrupted ? 'corrupted' : 'ok'}
          </Text>
        </View>
      </View>

      <Text style={styles.meta}>
        Started: {formatDateTime(item.startedAt)} · Duration:{' '}
        {formatDuration(item.durationMs)}
      </Text>
      <Text style={styles.meta}>
        Entry: {item.entryUrl ?? '—'} → {item.lastRoute ?? '—'}
      </Text>

      <View style={styles.statsRow}>
        <Stat label="JS" value={stats.jsErrors} />
        <Stat label="Fail" value={stats.failedRequests} />
        <Stat label="Pend" value={stats.pendingRequests} />
        <Stat label="Rage" value={stats.rageClicks} />
        <Stat label="Dead" value={stats.deadClicks} />
      </View>

      <Text style={styles.severity}>Severity: {severity.toFixed(1)}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  badge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeOk: { backgroundColor: '#e8f5e9' },
  badgeDanger: { backgroundColor: '#ffebee' },
  badgeText: { fontSize: 12, color: '#333' },
  meta: { fontSize: 12, color: '#666', marginTop: 4 },
  statsRow: { flexDirection: 'row', marginTop: 8, flexWrap: 'wrap' },
  stat: { marginRight: 10, marginTop: 4 },
  statLabel: { fontSize: 11, color: '#999' },
  statValue: { fontSize: 13, fontWeight: '600', color: '#222' },
  severity: { marginTop: 8, fontSize: 12, color: '#2b2b2b' },
});
