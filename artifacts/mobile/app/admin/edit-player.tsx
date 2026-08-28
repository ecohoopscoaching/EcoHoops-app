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
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';

const POSITIONS = ['Guard', 'Forward', 'Center', 'Point Guard', 'Shooting Guard', 'Small Forward', 'Power Forward'];

export default function EditPlayerScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { teams, players, updatePlayer } = useApp();

  const player = players.find(p => p.id === id);

  const [teamId, setTeamId] = useState(player?.teamId ?? teams[0]?.id ?? '');
  const [name, setName] = useState(player?.name ?? '');
  const [jerseyNumber, setJerseyNumber] = useState(player?.jerseyNumber ?? '');
  const [position, setPosition] = useState(player?.position ?? POSITIONS[0]);
  const [loading, setLoading] = useState(false);

  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom + 16;

  if (!player) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={{ color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }}>Player not found.</Text>
      </View>
    );
  }

  async function handleSubmit() {
    if (!teamId || !name.trim() || !jerseyNumber.trim() || !position) {
      Alert.alert('Missing Fields', 'Please fill in all required fields.');
      return;
    }
    setLoading(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await updatePlayer(id!, {
        name: name.trim(),
        teamId,
        jerseyNumber: jerseyNumber.trim(),
        position,
      });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Player Updated', 'Changes have been saved.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Could not save changes. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = [
    styles.input,
    {
      backgroundColor: colors.input,
      borderColor: colors.border,
      color: colors.foreground,
      fontFamily: 'Inter_400Regular',
    },
  ] as const;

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

        {/* Name */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}>Full Name</Text>
          <TextInput
            style={[...inputStyle, styles.textInput]}
            value={name}
            onChangeText={setName}
            placeholder="e.g., Jordan Smith"
            placeholderTextColor={colors.mutedForeground}
            autoCapitalize="words"
          />
        </View>

        {/* Jersey Number */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}>Jersey Number</Text>
          <TextInput
            style={[...inputStyle, styles.textInput]}
            value={jerseyNumber}
            onChangeText={setJerseyNumber}
            placeholder="e.g., 23"
            placeholderTextColor={colors.mutedForeground}
            keyboardType="numeric"
            maxLength={3}
          />
        </View>

        {/* Position picker */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}>Position</Text>
          <View style={styles.pillRow}>
            {POSITIONS.map(pos => (
              <Pressable
                key={pos}
                style={[
                  styles.pill,
                  {
                    backgroundColor: position === pos ? colors.primary : colors.secondary,
                    borderColor: position === pos ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setPosition(pos)}
              >
                <Text style={[styles.pillText, { color: position === pos ? '#fff' : colors.foreground, fontFamily: 'Inter_500Medium' }]}>
                  {pos}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [styles.submitBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={[styles.submitText, { fontFamily: 'Inter_600SemiBold' }]}>Save Changes</Text>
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
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  pillText: { fontSize: 14 },
  input: { borderRadius: 10, borderWidth: 1 },
  textInput: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  submitBtn: {
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  submitText: { color: '#fff', fontSize: 16 },
});
