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
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';
import { useApp } from '@/context/AppContext';

export default function CreateAnnouncementScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const { teams, addAnnouncement } = useApp();

  const [teamId, setTeamId] = useState(teams[0]?.id ?? '');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom + 16;

  async function handleSubmit() {
    if (!teamId || !content.trim()) {
      Alert.alert('Missing Fields', 'Please select a team and write a message.');
      return;
    }
    setLoading(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await addAnnouncement({
      teamId,
      content: content.trim(),
      authorName: user?.name ?? 'Coach',
    });
    setLoading(false);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Announcement Posted', 'Your message has been sent to the team.', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  }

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
          <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}>
            Team
          </Text>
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

        {/* Preview who this is from */}
        <View style={[styles.fromBox, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
          <Text style={[styles.fromText, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
            Posting as: <Text style={{ color: colors.foreground, fontFamily: 'Inter_600SemiBold' }}>{user?.name}</Text>
          </Text>
        </View>

        {/* Message */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}>
            Message
          </Text>
          <TextInput
            style={[
              styles.textArea,
              {
                backgroundColor: colors.input,
                borderColor: colors.border,
                color: colors.foreground,
                fontFamily: 'Inter_400Regular',
              },
            ]}
            value={content}
            onChangeText={setContent}
            placeholder="Write your announcement for parents and players..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
          />
          <Text style={[styles.charCount, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
            {content.length} characters
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.submitBtn,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
          ]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={[styles.submitText, { fontFamily: 'Inter_600SemiBold' }]}>Post Announcement</Text>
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
  fromBox: {
    borderRadius: 10, borderWidth: 1, padding: 12,
  },
  fromText: { fontSize: 13 },
  textArea: {
    borderRadius: 10, borderWidth: 1,
    paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, minHeight: 140,
  },
  charCount: { fontSize: 12, textAlign: 'right' },
  submitBtn: {
    height: 52, borderRadius: 26,
    alignItems: 'center', justifyContent: 'center', marginTop: 8,
  },
  submitText: { color: '#fff', fontSize: 16 },
});
