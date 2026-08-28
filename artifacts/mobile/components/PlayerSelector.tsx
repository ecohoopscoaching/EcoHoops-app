import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { Player, Team } from '@/context/AppContext';

interface Props {
  players: Player[];
  selectedId: string | null;
  teams: Team[];
  onSelect: (id: string) => void;
}

export function PlayerSelector({ players, selectedId, teams, onSelect }: Props) {
  const colors = useColors();
  if (players.length <= 1) return null;

  async function handleSelect(id: string) {
    await Haptics.selectionAsync();
    onSelect(id);
  }

  return (
    <View style={styles.wrap}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {players.map(player => {
          const active = player.id === selectedId;
          const team = teams.find(t => t.id === player.teamId);
          const teamColor = team?.colorHex ?? colors.primary;
          return (
            <Pressable
              key={player.id}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor: active ? teamColor : colors.secondary,
                  borderColor: active ? teamColor : colors.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
              onPress={() => handleSelect(player.id)}
            >
              <View style={[styles.dot, { backgroundColor: active ? '#fff' : teamColor }]} />
              <Text
                style={[
                  styles.chipText,
                  {
                    color: active ? '#fff' : colors.foreground,
                    fontFamily: active ? 'Inter_600SemiBold' : 'Inter_400Regular',
                  },
                ]}
              >
                {player.name.split(' ')[0]}
              </Text>
              {team && (
                <Text
                  style={[
                    styles.teamLabel,
                    { color: active ? 'rgba(255,255,255,0.75)' : colors.mutedForeground, fontFamily: 'Inter_400Regular' },
                  ]}
                >
                  {team.name.replace('EcoHoops ', '')}
                </Text>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 4 },
  scroll: { paddingHorizontal: 20, gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  chipText: { fontSize: 14 },
  teamLabel: { fontSize: 12 },
});
