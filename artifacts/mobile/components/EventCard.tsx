import React from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { GameEvent, RSVP } from '@/context/AppContext';

function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return date.toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' });
}

// Event type colours — derived from the locked EcoHoops brand palette only.
// Navy #003366 · Baby blue #97B3D2 · White #FFFFFF · Black #000000
const TYPE_CONFIG: Record<GameEvent['type'], { label: string; color: string }> = {
  practice: { label: 'PRACTICE', color: '#97B3D2' },   // baby blue
  game:     { label: 'GAME',     color: '#FFFFFF' },    // white — highest-priority event
  tournament: { label: 'TOURNAMENT', color: '#97B3D2' }, // baby blue
  meeting:  { label: 'MEETING',  color: '#6B8FA8' },   // muted baby blue
};

const RSVP_OPTIONS: { status: RSVP['status']; label: string; icon: string }[] = [
  { status: 'attending', label: 'Going', icon: 'check' },
  { status: 'undecided', label: 'Maybe', icon: 'minus' },
  { status: 'not_attending', label: "Can't Go", icon: 'x' },
];

interface Props {
  event: GameEvent;
  rsvpStatus: RSVP['status'];
  playerId: string | undefined;
  onRsvp: (eventId: string, playerId: string, status: RSVP['status']) => void;
  teamColorHex?: string;
  compact?: boolean;
}

export function EventCard({ event, rsvpStatus, playerId, onRsvp, teamColorHex, compact }: Props) {
  const colors = useColors();
  const typeConf = TYPE_CONFIG[event.type];

  function openMap() {
    const q = encodeURIComponent(event.address);
    Linking.openURL(`https://maps.google.com/?q=${q}`);
  }

  async function handleRsvp(status: RSVP['status']) {
    if (!playerId) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onRsvp(event.id, playerId, status);
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {/* Team color strip */}
      {teamColorHex && <View style={[styles.colorStrip, { backgroundColor: teamColorHex }]} />}

      <View style={styles.body}>
        {/* Type badge + date row */}
        <View style={styles.topRow}>
          <View style={[styles.badge, { backgroundColor: typeConf.color + '22' }]}>
            <Text style={[styles.badgeText, { color: typeConf.color, fontFamily: 'Inter_600SemiBold' }]}>
              {typeConf.label}
            </Text>
          </View>
          <Text style={[styles.dateText, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}>
            {formatDate(event.date)}
          </Text>
        </View>

        {/* Title */}
        <Text style={[styles.title, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]} numberOfLines={2}>
          {event.title}
        </Text>

        {/* Time + Location */}
        <View style={styles.metaRow}>
          <Feather name="clock" size={13} color={colors.mutedForeground} />
          <Text style={[styles.metaText, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
            {event.time}
          </Text>
        </View>

        <Pressable style={styles.metaRow} onPress={openMap}>
          <Feather name="map-pin" size={13} color={colors.primary} />
          <Text style={[styles.metaText, { color: colors.primary, fontFamily: 'Inter_400Regular' }]} numberOfLines={1}>
            {event.location}
          </Text>
        </Pressable>

        {!compact && event.arrivalNote ? (
          <View style={[styles.noteBox, { backgroundColor: colors.secondary }]}>
            <Text style={[styles.noteText, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
              {event.arrivalNote}
            </Text>
          </View>
        ) : null}

        {/* RSVP */}
        {playerId ? (
          <View style={[styles.rsvpRow, { borderTopColor: colors.border }]}>
            {RSVP_OPTIONS.map(opt => {
              const active = rsvpStatus === opt.status;
              const bgColor =
                opt.status === 'attending' ? '#22C55E'
                : opt.status === 'not_attending' ? colors.destructive
                : colors.mutedForeground;
              return (
                <Pressable
                  key={opt.status}
                  style={({ pressed }) => [
                    styles.rsvpBtn,
                    {
                      backgroundColor: active ? bgColor : colors.secondary,
                      borderColor: active ? bgColor : colors.border,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                  onPress={() => handleRsvp(opt.status)}
                >
                  <Feather
                    name={opt.icon as any}
                    size={13}
                    color={active ? '#fff' : colors.mutedForeground}
                  />
                  <Text
                    style={[
                      styles.rsvpText,
                      {
                        color: active ? '#fff' : colors.mutedForeground,
                        fontFamily: 'Inter_500Medium',
                      },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 12,
  },
  colorStrip: { height: 3 },
  body: { padding: 16, gap: 10 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 11, letterSpacing: 0.5 },
  dateText: { fontSize: 13 },
  title: { fontSize: 18, lineHeight: 24 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 13 },
  noteBox: { borderRadius: 8, padding: 10 },
  noteText: { fontSize: 12, lineHeight: 18 },
  rsvpRow: {
    flexDirection: 'row',
    gap: 8,
    borderTopWidth: 1,
    paddingTop: 12,
    marginTop: 2,
  },
  rsvpBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 8,
  },
  rsvpText: { fontSize: 12 },
});
