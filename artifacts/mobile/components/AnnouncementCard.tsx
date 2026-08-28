import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { Announcement } from '@/context/AppContext';

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w ago`;
  return new Date(iso).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' });
}

function initials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase();
}

interface Props {
  announcement: Announcement;
  teamColorHex?: string;
}

export function AnnouncementCard({ announcement, teamColorHex }: Props) {
  const colors = useColors();
  const avatarColor = teamColorHex ?? colors.primary;

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: avatarColor + '33' }]}>
          <Text style={[styles.initials, { color: avatarColor, fontFamily: 'Inter_700Bold' }]}>
            {initials(announcement.authorName)}
          </Text>
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.author, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
            {announcement.authorName}
          </Text>
          <Text style={[styles.time, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
            {timeAgo(announcement.createdAt)}
          </Text>
        </View>
      </View>
      <Text style={[styles.content, { color: colors.foreground, fontFamily: 'Inter_400Regular' }]}>
        {announcement.content}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
    gap: 12,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  initials: { fontSize: 15 },
  headerText: { flex: 1 },
  author: { fontSize: 14 },
  time: { fontSize: 12, marginTop: 2 },
  content: { fontSize: 14, lineHeight: 22 },
});
