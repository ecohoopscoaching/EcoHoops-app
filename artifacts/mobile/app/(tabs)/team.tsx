import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';
import { PlayerSelector } from '@/components/PlayerSelector';
import { Player } from '@/context/AppContext';

function initials(name: string): string {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

const POSITION_SHORT: Record<string, string> = {
  'Point Guard': 'PG',
  'Shooting Guard': 'SG',
  'Small Forward': 'SF',
  'Power Forward': 'PF',
  Center: 'C',
  Forward: 'F',
  Guard: 'G',
};

export default function TeamScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    loading, myPlayers, selectedPlayer, selectedTeam, teamPlayers,
    teams, selectedPlayerId, setSelectedPlayerId,
  } = useApp();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 84 : insets.bottom + 80;

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  const teamColor = selectedTeam?.colorHex ?? colors.primary;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <FlatList<Player>
        data={teamPlayers}
        keyExtractor={p => p.id}
        contentContainerStyle={{ paddingBottom: bottomPad }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* Team hero */}
            <LinearGradient
              colors={[teamColor + 'CC', teamColor + '44']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.hero, { paddingTop: topPad + 20 }]}
            >
              <Text style={[styles.heroAgeGroup, { fontFamily: 'Inter_600SemiBold', color: 'rgba(255,255,255,0.7)' }]}>
                {selectedTeam?.ageGroup ?? '—'} · {selectedTeam?.season ?? '—'}
              </Text>
              <Text style={[styles.heroTeamName, { fontFamily: 'Inter_700Bold', color: '#fff' }]}>
                {selectedTeam?.name ?? 'No Team'}
              </Text>
              <Text style={[styles.heroCount, { fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.7)' }]}>
                {teamPlayers.length} players
              </Text>
            </LinearGradient>

            {/* Player switcher */}
            {myPlayers.length > 1 && (
              <View style={[styles.switcherWrap, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
                <PlayerSelector
                  players={myPlayers}
                  selectedId={selectedPlayerId}
                  teams={teams}
                  onSelect={setSelectedPlayerId}
                />
              </View>
            )}

            {/* Coach card */}
            {selectedTeam && (
              <View style={styles.coachSection}>
                <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: 'Inter_600SemiBold' }]}>
                  COACHING STAFF
                </Text>
                <View style={[styles.coachCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={[styles.coachAvatar, { backgroundColor: teamColor + '33' }]}>
                    <Text style={[styles.coachInitials, { color: teamColor, fontFamily: 'Inter_700Bold' }]}>
                      {initials(selectedTeam.coachName)}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.coachName, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
                      {selectedTeam.coachName}
                    </Text>
                    <Text style={[styles.coachRole, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                      Head Coach
                    </Text>
                    <Text style={[styles.coachEmail, { color: colors.primary, fontFamily: 'Inter_400Regular' }]}>
                      {selectedTeam.coachEmail}
                    </Text>
                  </View>
                  <View style={[styles.coachBadge, { backgroundColor: teamColor }]}>
                    <Feather name="star" size={14} color="#fff" />
                  </View>
                </View>
              </View>
            )}

            {/* Roster header */}
            {teamPlayers.length > 0 && (
              <View style={styles.rosterHeader}>
                <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: 'Inter_600SemiBold' }]}>
                  ROSTER
                </Text>
              </View>
            )}
          </>
        }
        renderItem={({ item }) => {
          const isMe = item.id === selectedPlayer?.id;
          return (
            <View style={[
              styles.rosterRow,
              {
                backgroundColor: isMe ? teamColor + '18' : colors.card,
                borderColor: isMe ? teamColor + '55' : colors.border,
                marginHorizontal: 20,
              },
            ]}>
              <View style={[styles.jersey, { backgroundColor: isMe ? teamColor : colors.secondary }]}>
                <Text style={[styles.jerseyNum, { color: isMe ? '#fff' : colors.foreground, fontFamily: 'Inter_700Bold' }]}>
                  {item.jerseyNumber}
                </Text>
              </View>
              <Text style={[styles.playerName, { color: colors.foreground, fontFamily: isMe ? 'Inter_700Bold' : 'Inter_500Medium' }]}>
                {item.name}
                {isMe ? '  ★' : ''}
              </Text>
              <View style={[styles.posBadge, { backgroundColor: colors.secondary }]}>
                <Text style={[styles.posText, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}>
                  {POSITION_SHORT[item.position] ?? item.position}
                </Text>
              </View>
            </View>
          );
        }}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        ListFooterComponent={<View style={{ height: 16 }} />}
        ListEmptyComponent={
          <View style={[styles.empty, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="users" size={36} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
              No roster yet
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hero: {
    paddingHorizontal: 24,
    paddingBottom: 28,
    gap: 4,
  },
  heroAgeGroup: { fontSize: 13 },
  heroTeamName: { fontSize: 30 },
  heroCount: { fontSize: 13, marginTop: 4 },
  switcherWrap: {
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  coachSection: { paddingHorizontal: 20, paddingTop: 20, gap: 10 },
  sectionLabel: { fontSize: 11, letterSpacing: 1 },
  coachCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  coachAvatar: {
    width: 52, height: 52, borderRadius: 26,
    alignItems: 'center', justifyContent: 'center',
  },
  coachInitials: { fontSize: 18 },
  coachName: { fontSize: 16 },
  coachRole: { fontSize: 13, marginTop: 2 },
  coachEmail: { fontSize: 12, marginTop: 3 },
  coachBadge: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  rosterHeader: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 10 },
  rosterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  jersey: {
    width: 40, height: 40, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  jerseyNum: { fontSize: 15 },
  playerName: { flex: 1, fontSize: 15 },
  posBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  posText: { fontSize: 11 },
  empty: {
    margin: 20,
    padding: 32,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    gap: 10,
  },
  emptyTitle: { fontSize: 17 },
});
