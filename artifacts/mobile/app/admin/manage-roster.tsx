import React, { useState } from 'react';
import {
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
import { useApp } from '@/context/AppContext';

export default function ManageRosterScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { teams, players } = useApp();
  const [selectedTeamId, setSelectedTeamId] = useState(teams[0]?.id ?? '');

  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom + 16;

  const selectedTeam = teams.find(t => t.id === selectedTeamId);
  const teamPlayers = players
    .filter(p => p.teamId === selectedTeamId)
    .sort((a, b) => {
      const na = parseInt(a.jerseyNumber, 10);
      const nb = parseInt(b.jerseyNumber, 10);
      return isNaN(na) || isNaN(nb) ? a.jerseyNumber.localeCompare(b.jerseyNumber) : na - nb;
    });

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Team selector */}
      <View style={styles.field}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: 'Inter_600SemiBold' }]}>
          SELECT TEAM
        </Text>
        <View style={styles.pillRow}>
          {teams.map(t => (
            <Pressable
              key={t.id}
              style={[
                styles.pill,
                {
                  backgroundColor: selectedTeamId === t.id ? t.colorHex : colors.secondary,
                  borderColor: selectedTeamId === t.id ? t.colorHex : colors.border,
                },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setSelectedTeamId(t.id);
              }}
            >
              <Text style={[styles.pillText, { color: selectedTeamId === t.id ? '#fff' : colors.foreground, fontFamily: 'Inter_500Medium' }]}>
                {t.name}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Roster header */}
      <View style={styles.rosterHeader}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: 'Inter_600SemiBold' }]}>
          ROSTER · {teamPlayers.length} PLAYERS
        </Text>
        <Pressable
          style={({ pressed }) => [
            styles.addBtn,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
          ]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push('/admin/create-player');
          }}
        >
          <Feather name="plus" size={16} color="#fff" />
          <Text style={[styles.addBtnText, { fontFamily: 'Inter_600SemiBold' }]}>Add Player</Text>
        </Pressable>
      </View>

      {/* Player list */}
      {teamPlayers.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="users" size={32} color={colors.mutedForeground} style={{ marginBottom: 8 }} />
          <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}>
            No players on this team yet
          </Text>
          <Text style={[styles.emptyHint, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
            Tap "Add Player" to get started
          </Text>
        </View>
      ) : (
        teamPlayers.map(player => (
          <View
            key={player.id}
            style={[styles.playerCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            {/* Jersey badge */}
            <View style={[styles.jerseyBadge, { backgroundColor: (selectedTeam?.colorHex ?? colors.primary) + '22' }]}>
              <Text style={[styles.jerseyNumber, { color: selectedTeam?.colorHex ?? colors.primary, fontFamily: 'Inter_700Bold' }]}>
                {player.jerseyNumber}
              </Text>
            </View>

            {/* Player info */}
            <View style={styles.playerInfo}>
              <Text style={[styles.playerName, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
                {player.name}
              </Text>
              <Text style={[styles.playerMeta, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                {player.position}
              </Text>
            </View>

            {/* Edit button */}
            <Pressable
              style={({ pressed }) => [styles.editBtn, { opacity: pressed ? 0.6 : 1 }]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push({ pathname: '/admin/edit-player', params: { id: player.id } });
              }}
              hitSlop={8}
            >
              <Feather name="edit-2" size={16} color={colors.primary} />
            </Pressable>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 20, gap: 12 },
  field: { gap: 10 },
  sectionLabel: { fontSize: 11, letterSpacing: 1 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: {
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  pillText: { fontSize: 14 },
  rosterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  addBtnText: { color: '#fff', fontSize: 14 },
  emptyCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 32,
    alignItems: 'center',
  },
  emptyText: { fontSize: 15 },
  emptyHint: { fontSize: 13, marginTop: 4 },
  playerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  jerseyBadge: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  jerseyNumber: { fontSize: 18 },
  playerInfo: { flex: 1 },
  playerName: { fontSize: 15 },
  playerMeta: { fontSize: 12, marginTop: 2 },
  editBtn: { padding: 8 },
});
