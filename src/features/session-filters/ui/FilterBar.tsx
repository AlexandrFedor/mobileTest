import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { FiltersState, SortKey } from '../../../entities/session/model/store';

const FilterChip: React.FC<{
  label: string;
  active: boolean;
  onToggle: () => void;
}> = ({ label, active, onToggle }) => (
  <Pressable
    onPress={onToggle}
    style={[styles.chip, active ? styles.chipActive : styles.chipInactive]}
  >
    <Text style={active ? styles.chipTextActive : styles.chipText}>{label}</Text>
  </Pressable>
);

export const FilterBar: React.FC<{
  filters: FiltersState;
  onChange: (next: Partial<FiltersState>) => void;
  sort: SortKey;
  onSort: (next: SortKey) => void;
}> = ({ filters, onChange, sort, onSort }) => {
  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <FilterChip label="JS" active={filters.jsErrors} onToggle={() => onChange({ jsErrors: !filters.jsErrors })} />
        <FilterChip label="Fail" active={filters.failedRequests} onToggle={() => onChange({ failedRequests: !filters.failedRequests })} />
        <FilterChip label="Pend" active={filters.pendingRequests} onToggle={() => onChange({ pendingRequests: !filters.pendingRequests })} />
        <FilterChip label="Rage" active={filters.rageClicks} onToggle={() => onChange({ rageClicks: !filters.rageClicks })} />
        <FilterChip label="Dead" active={filters.deadClicks} onToggle={() => onChange({ deadClicks: !filters.deadClicks })} />
        <FilterChip label="Corrupt" active={filters.corrupted} onToggle={() => onChange({ corrupted: !filters.corrupted })} />
      </ScrollView>

      <View style={styles.row}>
        <TextInput
          style={styles.input}
          placeholder="entryUrl (substr or /regex/)"
          value={filters.entryQuery}
          onChangeText={text => onChange({ entryQuery: text })}
        />
        <TextInput
          style={styles.input}
          placeholder="lastRoute (substr or /regex/)"
          value={filters.lastRouteQuery}
          onChangeText={text => onChange({ lastRouteQuery: text })}
        />
      </View>

      <View style={styles.row}>
        <Pressable
          style={[styles.sortButton, sort === 'startedAt_desc' && styles.sortButtonActive]}
          onPress={() => onSort('startedAt_desc')}
        >
          <Text style={styles.sortText}>Start ↓</Text>
        </Pressable>
        <Pressable
          style={[styles.sortButton, sort === 'startedAt_asc' && styles.sortButtonActive]}
          onPress={() => onSort('startedAt_asc')}
        >
          <Text style={styles.sortText}>Start ↑</Text>
        </Pressable>
        <Pressable
          style={[styles.sortButton, sort === 'severity_desc' && styles.sortButtonActive]}
          onPress={() => onSort('severity_desc')}
        >
          <Text style={styles.sortText}>Severity ↓</Text>
        </Pressable>
        <Pressable
          style={[styles.sortButton, sort === 'severity_asc' && styles.sortButtonActive]}
          onPress={() => onSort('severity_asc')}
        >
          <Text style={styles.sortText}>Severity ↑</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
    backgroundColor: '#f7f7f7',
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    marginRight: 8,
  },
  chipActive: { backgroundColor: '#1e88e5' },
  chipInactive: { backgroundColor: '#e0e0e0' },
  chipText: { color: '#444', fontSize: 12 },
  chipTextActive: { color: '#fff', fontSize: 12, fontWeight: '600' },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderColor: '#ddd',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12,
  },
  sortButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
  },
  sortButtonActive: {
    borderColor: '#1e88e5',
    backgroundColor: '#e3f2fd',
  },
  sortText: { fontSize: 12, color: '#333' },
});
