import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';
import { GameEvent } from '@/context/AppContext';

const EVENT_TYPES: GameEvent['type'][] = ['practice', 'game', 'tournament', 'meeting'];
const TYPE_LABELS: Record<GameEvent['type'], string> = {
  practice: 'Practice',
  game: 'Game',
  tournament: 'Tournament',
  meeting: 'Meeting',
};

export default function CreateEventScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { teams, addEvent } = useApp();

  const [teamId, setTeamId] = useState(teams[0]?.id ?? '');
  const [type, setType] = useState<GameEvent['type']>('practice');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [address, setAddress] = useState('');
  const [arrivalNote, setArrivalNote] = useState('');
  const [loading, setLoading] = useState(false);

  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom + 16;

  async function handleSubmit() {
    if (!teamId || !title.trim() || !date.trim() || !time.trim() || !location.trim()) {
      Alert.alert('Missing Fields', 'Please fill in team, title, date, time, and location.');
      return;
    }
    // Basic date validation
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
      Alert.alert('Invalid Date', 'Please use YYYY-MM-DD format (e.g., 2026-08-15).');
      return;
    }
    setLoading(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await addEvent({
      teamId,
      type,
      title: title.trim(),
      date: date.trim(),
      time: time.trim(),
      location: location.trim(),
      address: address.trim(),
      arrivalNote: arrivalNote.trim(),
    });
    setLoading(false);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Event Created', 'The event has been added to the schedule.', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  }

  const inputStyle = [styles.input, { backgroundColor: colors.input, borderColor: colors.border, color: colors.foreground, fontFamily: 'Inter_400Regular' }] as const;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <ScrollView
        style={[styles.root, { backgroundColor: colors.background }]}
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Team picker */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}>Team</Text>
          <View style={styles.pillRow}>
            {teams.map(t => (
              <Pressable
                key={t.id}
                style={[
                  styles.pill,
                  {
                    backgroundColor: teamId === t.id ? t.colorHex : colors.secondary,
                    borderColor: teamId === t.id ? t.colorHex : colors.border,
                  },
                ]}
                onPress={() => setTeamId(t.id)}
              >
                <Text style={[styles.pillText, { color: teamId === t.id ? '#fff' : colors.foreground, fontFamily: 'Inter_500Medium' }]}>
                  {t.name.replace('EcoHoops ', '')}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Event type */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}>Type</Text>
          <View style={styles.pillRow}>
            {EVENT_TYPES.map(t => (
              <Pressable
                key={t}
                style={[
                  styles.pill,
                  {
                    backgroundColor: type === t ? colors.primary : colors.secondary,
                    borderColor: type === t ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setType(t)}
              >
                <Text style={[styles.pillText, { color: type === t ? '#fff' : colors.foreground, fontFamily: 'Inter_500Medium' }]}>
                  {TYPE_LABELS[t]}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Text fields */}
        {[
          { label: 'Title', value: title, setter: setTitle, placeholder: 'e.g., vs. North Shore Ballers' },
          { label: 'Date (YYYY-MM-DD)', value: date, setter: setDate, placeholder: '2026-08-15' },
          { label: 'Time', value: time, setter: setTime, placeholder: 'e.g., 6:00 PM' },
          { label: 'Location / Venue', value: location, setter: setLocation, placeholder: 'EcoHoops Training Centre' },
          { label: 'Address', value: address, setter: setAddress, placeholder: '1234 Sport Ave, Vancouver, BC' },
        ].map(({ label, value, setter, placeholder }) => (
          <View key={label} style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}>{label}</Text>
            <TextInput
              style={[...inputStyle, styles.textInput]}
              value={value}
              onChangeText={setter}
              placeholder={placeholder}
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
        ))}

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}>Arrival Notes (optional)</Text>
          <TextInput
            style={[...inputStyle, styles.textInput, styles.textArea]}
            value={arrivalNote}
            onChangeText={setArrivalNote}
            placeholder="e.g., Arrive 15 min early. Wear home jerseys."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={3}
          />
        </View>

        <Pressable
          style={({ pressed }) => [styles.submitBtn, { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : (
            <Text style={[styles.submitText, { fontFamily: 'Inter_600SemiBold' }]}>Create Event</Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 20, gap: 16 },
  field: { gap: 8 },
  label: { fontSize: 13 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: {
    borderRadius: 20, borderWidth: 1,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  pillText: { fontSize: 14 },
  input: {
    borderRadius: 10, borderWidth: 1,
  },
  textInput: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  submitBtn: {
    height: 52, borderRadius: 26,
    alignItems: 'center', justifyContent: 'center', marginTop: 8,
  },
  submitText: { color: '#fff', fontSize: 16 },
});
