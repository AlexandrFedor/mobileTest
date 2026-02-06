import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItemInfo,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SessionCard } from '../../../features/session-card/ui/SessionCard';
import { FilterBar } from '../../../features/session-filters/ui/FilterBar';
import { SessionListItem } from '../../../entities/session/model/types';
import { useSessionsStore } from '../../../entities/session/model/store';
import { applyFilters, isFiltering as isFilteringFn } from '../../../entities/session/lib/filters';
import { sortSessions } from '../../../entities/session/lib/sort';

type Props = {
  navigation: any;
};

export const SessionsListScreen: React.FC<Props> = ({ navigation }) => {
  const items = useSessionsStore(state => state.items);
  const total = useSessionsStore(state => state.total);
  const isLoading = useSessionsStore(state => state.isLoading);
  const error = useSessionsStore(state => state.error);
  const filters = useSessionsStore(state => state.filters);
  const sort = useSessionsStore(state => state.sort);
  const fetchNextPage = useSessionsStore(state => state.fetchNextPage);
  const fetchPage = useSessionsStore(state => state.fetchPage);
  const setFilters = useSessionsStore(state => state.setFilters);
  const setSort = useSessionsStore(state => state.setSort);
  const scrollOffset = useSessionsStore(state => state.scrollOffset);
  const setScrollOffset = useSessionsStore(state => state.setScrollOffset);
  const resetError = useSessionsStore(state => state.resetError);

  const listRef = useRef<FlatList<SessionListItem>>(null);
  const [filterLoading, setFilterLoading] = useState(false);

  useEffect(() => {
    fetchPage(1);
  }, [fetchPage]);

  useEffect(() => {
    if (scrollOffset > 0) {
      listRef.current?.scrollToOffset({ offset: scrollOffset, animated: false });
    }
  }, [scrollOffset]);

  useEffect(() => {
    setFilterLoading(true);
    const id = setTimeout(() => setFilterLoading(false), 250);
    return () => clearTimeout(id);
  }, [filters, sort]);

  const visibleItems = useMemo(() => {
    const filtered = applyFilters(items, filters);
    return sortSessions(filtered, sort);
  }, [filters, items, sort]);

  const isFiltering = isFilteringFn(filters);

  const renderItem = ({ item }: ListRenderItemInfo<SessionListItem>) => (
    <SessionCard
      item={item}
      onPress={() => navigation.navigate('SessionDetail', { id: item.id })}
    />
  );

  return (
    <View style={styles.container}>
      <FilterBar filters={filters} onChange={setFilters} sort={sort} onSort={setSort} />

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>Ошибка загрузки: {error}</Text>
          <Text
            style={styles.errorText}
            onPress={() => {
              resetError();
              fetchNextPage();
            }}
          >
            Нажмите, чтобы повторить
          </Text>
        </View>
      ) : null}

      <FlatList
        ref={listRef}
        data={visibleItems}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        onEndReached={() => {
          if (!isLoading) fetchNextPage();
        }}
        onEndReachedThreshold={0.6}
        onMomentumScrollEnd={event =>
          setScrollOffset(event.nativeEvent.contentOffset.y)
        }
        onScrollEndDrag={event =>
          setScrollOffset(event.nativeEvent.contentOffset.y)
        }
        ListFooterComponent={
          <View style={styles.footer}>
            {((!isFiltering && isLoading) || (isFiltering && filterLoading)) ? (
              <ActivityIndicator />
            ) : null}
            {!isFiltering && total != null ? (
              <Text style={styles.footerText}>
                Загружено {items.length} из {total}
              </Text>
            ) : null}
            {isFiltering ? (
              <Text style={styles.footerText}>
                Показано {visibleItems.length} из {items.length} загруженных
              </Text>
            ) : null}
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f1f1' },
  listContent: { paddingBottom: 24 },
  footer: { paddingVertical: 12, alignItems: 'center' },
  footerText: { fontSize: 12, color: '#777', marginTop: 6 },
  errorBox: {
    backgroundColor: '#ffebee',
    margin: 16,
    padding: 12,
    borderRadius: 8,
  },
  errorText: { color: '#b71c1c', fontSize: 12 },
});
