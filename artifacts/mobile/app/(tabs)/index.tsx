import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';
import { useApp } from '@/context/AppContext';
import { EventCard } from '@/components/EventCard';
import { AnnouncementCard } from '@/components/AnnouncementCard';
import { PlayerSelector } from '@/components/PlayerSelector';
import { ErrorBanner } from '@/components/ErrorBanner';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function initials(name: string): string {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const {
    loading, myPlayers, selectedPlayer, selectedTeam,
    teamEvents, teamAnnouncements, teams,
    selectedPlayerId, setSelectedPlayerId,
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

  const upcomingEvents = teamEvents.slice(0, 3);
  const recentAnnouncements = teamAnnouncements.slice(0, 2);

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
      <View style={[styles.header, { paddingTop: topPad + 16, borderBottomColor: colors.border, backgroundColor: colors.card }]}>
        <View style={styles.headerLeft}>
          <Text style={[styles.greet, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
            {greeting()},
          </Text>
          <Text style={[styles.userName, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]} numberOfLines={1}>
            {user?.name?.split(' ')[0] ?? 'Welcome'}
          </Text>
        </View>
        <View style={[styles.avatar, { backgroundColor: colors.accent + '22' }]}>
          <Text style={[styles.avatarText, { color: colors.accent, fontFamily: 'Inter_700Bold' }]}>
            {user ? initials(user.name) : '?'}
          </Text>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Network error banner */}
        {networkError && (
          <ErrorBanner message={networkError} onRetry={handleRetry} retrying={retrying} />
        )}

        {/* Player selector */}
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

        {/* Team banner */}
        {selectedTeam ? (
          <View style={[styles.teamBanner, { backgroundColor: selectedTeam.colorHex + '22', borderColor: selectedTeam.colorHex + '44' }]}>
            <View style={[styles.teamDot, { backgroundColor: selectedTeam.colorHex }]} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.teamName, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
                {selectedTeam.name}
              </Text>
              <Text style={[styles.teamMeta, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                {selectedTeam.ageGroup} · {selectedTeam.season} · {selectedTeam.coachName}
              </Text>
            </View>
            {selectedPlayer && (
              <View style={[styles.jerseyBadge, { backgroundColor: selectedTeam.colorHex }]}>
                <Text style={[styles.jerseyNum, { fontFamily: 'Inter_700Bold' }]}>
                  #{selectedPlayer.jerseyNumber}
                </Text>
              </View>
            )}
          </View>
        ) : user?.role === 'admin' ? (
          <View style={[styles.adminBanner, { backgroundColor: colors.primary + '22', borderColor: colors.border }]}>
            <Feather name="shield" size={18} color={colors.primary} />
            <Text style={[styles.adminText, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
              Coach Dashboard — use the Profile tab to access the Admin Panel
            </Text>
          </View>
        ) : null}

        {/* Upcoming events */}
        {upcomingEvents.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Feather name="calendar" size={15} color={colors.mutedForeground} />
              <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
                Upcoming
              </Text>
            </View>
            {upcomingEvents.map(event => (
              <EventCard
                key={event.id}
                event={event}
                rsvpStatus={selectedPlayer ? getRsvp(event.id, selectedPlayer.id) : 'undecided'}
                playerId={selectedPlayer?.id}
                onRsvp={toggleRsvp}
                teamColorHex={selectedTeam?.colorHex}
                compact
              />
            ))}
          </View>
        )}

        {/* Announcements */}
        {recentAnnouncements.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Feather name="bell" size={15} color={colors.mutedForeground} />
              <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
                Announcements
              </Text>
            </View>
            {recentAnnouncements.map(ann => (
              <AnnouncementCard
                key={ann.id}
                announcement={ann}
                teamColorHex={selectedTeam?.colorHex}
              />
            ))}
          </View>
        )}

        {!selectedTeam && !user?.role && (
          <View style={[styles.empty, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="users" size={32} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
              No team linked yet
            </Text>
            <Text style={[styles.emptyBody, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
              Your account is not yet linked to a player. Contact your coach to get added.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerLeft: { flex: 1 },
  greet: { fontSize: 13 },
  userName: { fontSize: 22, marginTop: 2 },
  avatar: {
    width: 42, height: 42, borderRadius: 21,
    alignItems: 'center', justifyContent: 'center', marginLeft: 12,
  },
  avatarText: { fontSize: 15 },
  scroll: { paddingTop: 16 },
  selectorWrap: { marginBottom: 16 },
  teamBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  teamDot: { width: 10, height: 10, borderRadius: 5 },
  teamName: { fontSize: 16 },
  teamMeta: { fontSize: 12, marginTop: 2 },
  jerseyBadge: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  jerseyNum: { fontSize: 14, color: '#fff' },
  adminBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  adminText: { flex: 1, fontSize: 13, lineHeight: 18 },
  section: { paddingHorizontal: 20, marginBottom: 8 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  sectionTitle: { fontSize: 17 },
  empty: {
    margin: 20,
    padding: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    gap: 10,
  },
  emptyTitle: { fontSize: 17, textAlign: 'center' },
  emptyBody: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
