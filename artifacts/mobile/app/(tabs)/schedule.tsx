import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';
import { EventCard } from '@/components/EventCard';
import { PlayerSelector } from '@/components/PlayerSelector';
import { GameEvent } from '@/context/AppContext';
import { ErrorBanner } from '@/components/ErrorBanner';

export default function ScheduleScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    loading, myPlayers, selectedPlayer, selectedTeam,
    teamEvents, teams, selectedPlayerId, setSelectedPlayerId,
    getRsvp, toggleRsvp,
    networkError, refetch,
  } = useApp();
  const [retrying, setRetrying] = useState(false);

  async function handleRetry() {
    setRetrying(true);
    try {
      await refetch();
    } finally {
      setRetrying(false);
    }
  }

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 84 : insets.bottom + 80;

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 16, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
            Schedule
          </Text>
          {selectedTeam && (
            <View style={[styles.teamPill, { backgroundColor: selectedTeam.colorHex + '22', borderColor: selectedTeam.colorHex + '55' }]}>
              <View style={[styles.dot, { backgroundColor: selectedTeam.colorHex }]} />
              <Text style={[styles.teamPillText, { color: selectedTeam.colorHex, fontFamily: 'Inter_600SemiBold' }]}>
                {selectedTeam.name.replace('EcoHoops ', '')}
              </Text>
            </View>
          )}
        </View>

        {myPlayers.length > 1 && (
          <View style={styles.selectorWrap}>
            <PlayerSelector
              players={myPlayers}
              selectedId={selectedPlayerId}
              teams={teams}
              onSelect={setSelectedPlayerId}
            />
          </View>
        )}
      </View>

      {/* Network error banner */}
      {networkError && (
        <ErrorBanner message={networkError} onRetry={handleRetry} retrying={retrying} />
      )}

      <FlatList<GameEvent>
        data={teamEvents}
        keyExtractor={e => e.id}
        contentContainerStyle={[styles.list, { paddingBottom: bottomPad }]}
        renderItem={({ item }) => (
          <EventCard
            event={item}
            rsvpStatus={selectedPlayer ? getRsvp(item.id, selectedPlayer.id) : 'undecided'}
            playerId={selectedPlayer?.id}
            onRsvp={toggleRsvp}
            teamColorHex={selectedTeam?.colorHex}
          />
        )}
        ListEmptyComponent={
          <View style={[styles.empty, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="calendar" size={36} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
              No events scheduled
            </Text>
            <Text style={[styles.emptyBody, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
              {selectedTeam ? 'No upcoming events for this team.' : 'No team selected.'}
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!teamEvents.length}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 26 },
  teamPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  teamPillText: { fontSize: 12 },
  selectorWrap: { marginLeft: -20 },
  list: { padding: 20 },
  empty: {
    margin: 20,
    padding: 32,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    gap: 10,
  },
  emptyTitle: { fontSize: 17 },
  emptyBody: { fontSize: 14, textAlign: 'center' },
});
