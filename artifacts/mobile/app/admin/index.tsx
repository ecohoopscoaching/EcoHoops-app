import React, { useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useApp, type GameEvent, type Announcement } from '@/context/AppContext';

export default function AdminScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { teams, players, allEvents, allAnnouncements, deleteEvent, deleteAnnouncement } = useApp();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom + 16;

  const stats = [
    { label: 'Teams',   value: teams.length,            icon: 'layers'   as const, color: colors.primary },
    { label: 'Players', value: players.length,          icon: 'users'    as const, color: colors.primary },
    { label: 'Events',  value: allEvents.length,        icon: 'calendar' as const, color: colors.primary },
    { label: 'Posts',   value: allAnnouncements.length, icon: 'bell'     as const, color: colors.primary },
  ];

  const actions = [
    {
      label: 'Manage Roster',
      description: 'Add players and update their details',
      icon: 'users' as const,
      color: colors.primary,
      route: '/admin/manage-roster' as const,
    },
    {
      label: 'Create Event',
      description: 'Schedule a practice, game, or tournament',
      icon: 'calendar' as const,
      color: colors.accent,
      route: '/admin/create-event' as const,
    },
    {
      label: 'Post Announcement',
      description: 'Send a message to team parents',
      icon: 'bell' as const,
      color: colors.primary,
      route: '/admin/create-announcement' as const,
    },
  ];

  function handleDeleteEvent(event: GameEvent) {
    if (Platform.OS === 'web') {
      // eslint-disable-next-line no-alert
      if (!window.confirm(`Delete "${event.title}"? This cannot be undone.`)) return;
      void doDeleteEvent(event.id);
    } else {
      Alert.alert(
        'Delete Event',
        `Delete "${event.title}"? This cannot be undone.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => void doDeleteEvent(event.id),
          },
        ],
      );
    }
  }

  async function doDeleteEvent(id: string) {
    try {
      setDeletingId(id);
      await deleteEvent(id);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      Alert.alert('Error', 'Could not delete event. Please try again.');
    } finally {
      setDeletingId(null);
    }
  }

  function handleDeleteAnnouncement(ann: Announcement) {
    const preview = ann.content.length > 40 ? ann.content.slice(0, 40) + '…' : ann.content;
    if (Platform.OS === 'web') {
      // eslint-disable-next-line no-alert
      if (!window.confirm(`Delete announcement "${preview}"? This cannot be undone.`)) return;
      void doDeleteAnnouncement(ann.id);
    } else {
      Alert.alert(
        'Delete Announcement',
        `Delete "${preview}"? This cannot be undone.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => void doDeleteAnnouncement(ann.id),
          },
        ],
      );
    }
  }

  async function doDeleteAnnouncement(id: string) {
    try {
      setDeletingId(id);
      await deleteAnnouncement(id);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      Alert.alert('Error', 'Could not delete announcement. Please try again.');
    } finally {
      setDeletingId(null);
    }
  }

  const EVENT_TYPE_COLORS: Record<string, string> = {
    game:       '#FFFFFF',    // white — highest priority
    practice:   '#97B3D2',   // EcoHoops baby blue
    tournament: '#97B3D2',   // EcoHoops baby blue
    meeting:    '#6B8FA8',   // muted baby blue
  };

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Stats */}
      <View style={styles.statsGrid}>
        {stats.map(stat => (
          <View key={stat.label} style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.statIcon, { backgroundColor: stat.color + '22' }]}>
              <Feather name={stat.icon} size={18} color={stat.color} />
            </View>
            <Text style={[styles.statValue, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
              {stat.value}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
              {stat.label}
            </Text>
          </View>
        ))}
      </View>

      {/* Actions */}
      <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: 'Inter_600SemiBold' }]}>
        QUICK ACTIONS
      </Text>
      {actions.map(action => (
        <Pressable
          key={action.label}
          style={({ pressed }) => [
            styles.actionCard,
            { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
          ]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push(action.route);
          }}
        >
          <View style={[styles.actionIcon, { backgroundColor: action.color + '22' }]}>
            <Feather name={action.icon} size={22} color={action.color} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.actionLabel, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
              {action.label}
            </Text>
            <Text style={[styles.actionDesc, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
              {action.description}
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
        </Pressable>
      ))}

      {/* Teams overview */}
      <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: 'Inter_600SemiBold', marginTop: 16 }]}>
        TEAMS
      </Text>
      {teams.map(team => {
        const teamPlayers = players.filter(p => p.teamId === team.id);
        const teamEvents = allEvents.filter(e => e.teamId === team.id);
        return (
          <View key={team.id} style={[styles.teamCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.teamColorBar, { backgroundColor: team.colorHex }]} />
            <View style={styles.teamInfo}>
              <Text style={[styles.teamName, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
                {team.name}
              </Text>
              <Text style={[styles.teamMeta, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                {team.ageGroup} · {teamPlayers.length} players · {teamEvents.length} events
              </Text>
            </View>
          </View>
        );
      })}

      {/* Events management */}
      <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: 'Inter_600SemiBold', marginTop: 16 }]}>
        EVENTS
      </Text>
      {allEvents.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
            No events yet
          </Text>
        </View>
      ) : (
        allEvents.map(event => {
          const typeColor = EVENT_TYPE_COLORS[event.type] ?? colors.primary;
          const isDeleting = deletingId === event.id;
          return (
            <View
              key={event.id}
              style={[
                styles.itemCard,
                { backgroundColor: colors.card, borderColor: colors.border, opacity: isDeleting ? 0.5 : 1 },
              ]}
            >
              <View style={[styles.itemTypeTag, { backgroundColor: typeColor + '22' }]}>
                <Text style={[styles.itemTypeText, { color: typeColor, fontFamily: 'Inter_600SemiBold' }]}>
                  {event.type.toUpperCase()}
                </Text>
              </View>
              <View style={styles.itemContent}>
                <Text style={[styles.itemTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]} numberOfLines={1}>
                  {event.title}
                </Text>
                <Text style={[styles.itemMeta, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]} numberOfLines={1}>
                  {event.date} · {event.time} · {event.location}
                </Text>
              </View>
              <View style={styles.itemActions}>
                <Pressable
                  style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.6 : 1 }]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    router.push({ pathname: '/admin/edit-event', params: { id: event.id } });
                  }}
                  disabled={isDeleting}
                  hitSlop={8}
                >
                  <Feather name="edit-2" size={16} color={colors.primary} />
                </Pressable>
                <Pressable
                  style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.6 : 1 }]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    handleDeleteEvent(event);
                  }}
                  disabled={isDeleting}
                  hitSlop={8}
                >
                  <Feather name="trash-2" size={16} color="#EF4444" />
                </Pressable>
              </View>
            </View>
          );
        })
      )}

      {/* Announcements management */}
      <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: 'Inter_600SemiBold', marginTop: 16 }]}>
        ANNOUNCEMENTS
      </Text>
      {allAnnouncements.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
            No announcements yet
          </Text>
        </View>
      ) : (
        allAnnouncements.map(ann => {
          const isDeleting = deletingId === ann.id;
          return (
            <View
              key={ann.id}
              style={[
                styles.itemCard,
                { backgroundColor: colors.card, borderColor: colors.border, opacity: isDeleting ? 0.5 : 1 },
              ]}
            >
              <View style={[styles.itemTypeTag, { backgroundColor: '#A855F7' + '22' }]}>
                <Feather name="bell" size={14} color="#A855F7" />
              </View>
              <View style={styles.itemContent}>
                <Text style={[styles.itemTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]} numberOfLines={2}>
                  {ann.content}
                </Text>
                <Text style={[styles.itemMeta, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                  {ann.authorName} · {ann.createdAt.slice(0, 10)}
                </Text>
              </View>
              <View style={styles.itemActions}>
                <Pressable
                  style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.6 : 1 }]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    router.push({ pathname: '/admin/edit-announcement', params: { id: ann.id } });
                  }}
                  disabled={isDeleting}
                  hitSlop={8}
                >
                  <Feather name="edit-2" size={16} color={colors.primary} />
                </Pressable>
                <Pressable
                  style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.6 : 1 }]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    handleDeleteAnnouncement(ann);
                  }}
                  disabled={isDeleting}
                  hitSlop={8}
                >
                  <Feather name="trash-2" size={16} color="#EF4444" />
                </Pressable>
              </View>
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 20, gap: 12 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 8 },
  statCard: {
    width: '47%',
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 6,
    alignItems: 'flex-start',
  },
  statIcon: { borderRadius: 8, padding: 8 },
  statValue: { fontSize: 26 },
  statLabel: { fontSize: 13 },
  sectionLabel: { fontSize: 11, letterSpacing: 1, marginTop: 4 },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  actionIcon: { borderRadius: 12, padding: 12 },
  actionLabel: { fontSize: 16 },
  actionDesc: { fontSize: 13, marginTop: 2 },
  teamCard: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
  },
  teamColorBar: { width: 4, alignSelf: 'stretch' },
  teamInfo: { flex: 1, padding: 14 },
  teamName: { fontSize: 15 },
  teamMeta: { fontSize: 12, marginTop: 2 },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  itemTypeTag: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 44,
  },
  itemTypeText: { fontSize: 10, letterSpacing: 0.5 },
  itemContent: { flex: 1, gap: 2 },
  itemTitle: { fontSize: 14 },
  itemMeta: { fontSize: 12 },
  itemActions: { flexDirection: 'row', gap: 4 },
  iconBtn: { padding: 6 },
  emptyCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
  },
  emptyText: { fontSize: 14 },
});
