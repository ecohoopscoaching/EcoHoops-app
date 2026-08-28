import React from 'react';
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
import { useAuth } from '@/context/AuthContext';
import { useApp } from '@/context/AppContext';

function initials(name: string): string {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { myPlayers, teams } = useApp();
  const router = useRouter();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom + 16;

  async function handleLogout() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  }

  if (!user) return null;

  const roleLabel = user.role === 'admin' ? 'Coach / Admin' : 'Parent / Guardian';

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.scroll, { paddingTop: topPad + 16, paddingBottom: bottomPad }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Avatar + info */}
      <View style={styles.heroSection}>
        <View style={[styles.avatar, { backgroundColor: colors.accent }]}>
          <Text style={[styles.avatarText, { fontFamily: 'Inter_700Bold' }]}>
            {initials(user.name)}
          </Text>
        </View>
        <Text style={[styles.name, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
          {user.name}
        </Text>
        <Text style={[styles.email, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
          {user.email}
        </Text>
        <View style={[styles.rolePill, { backgroundColor: colors.primary + '22', borderColor: colors.primary + '44' }]}>
          <Text style={[styles.roleText, { color: colors.primary, fontFamily: 'Inter_600SemiBold' }]}>
            {roleLabel}
          </Text>
        </View>
      </View>

      {/* My Players */}
      {myPlayers.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: 'Inter_600SemiBold' }]}>
            MY PLAYERS
          </Text>
          {myPlayers.map(player => {
            const team = teams.find(t => t.id === player.teamId);
            return (
              <View key={player.id} style={[styles.playerRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={[styles.playerJersey, { backgroundColor: team?.colorHex ?? colors.primary }]}>
                  <Text style={[styles.playerNum, { fontFamily: 'Inter_700Bold' }]}>
                    {player.jerseyNumber}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.playerName, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
                    {player.name}
                  </Text>
                  <Text style={[styles.playerTeam, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                    {team?.name ?? '—'} · {player.position}
                  </Text>
                </View>
                {team && (
                  <View style={[styles.teamDot, { backgroundColor: team.colorHex }]} />
                )}
              </View>
            );
          })}
        </View>
      )}

      {/* Admin section */}
      {user.role === 'admin' && (
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: 'Inter_600SemiBold' }]}>
            COACH TOOLS
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.menuRow,
              { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
            ]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push('/admin');
            }}
          >
            <View style={[styles.menuIcon, { backgroundColor: colors.primary + '22' }]}>
              <Feather name="shield" size={18} color={colors.primary} />
            </View>
            <Text style={[styles.menuLabel, { color: colors.foreground, fontFamily: 'Inter_500Medium' }]}>
              Admin Panel
            </Text>
            <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
          </Pressable>
        </View>
      )}

      {/* Settings */}
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: 'Inter_600SemiBold' }]}>
          ACCOUNT
        </Text>
        <Pressable
          style={({ pressed }) => [
            styles.menuRow,
            { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
          ]}
          onPress={handleLogout}
        >
          <View style={[styles.menuIcon, { backgroundColor: colors.destructive + '22' }]}>
            <Feather name="log-out" size={18} color={colors.destructive} />
          </View>
          <Text style={[styles.menuLabel, { color: colors.destructive, fontFamily: 'Inter_500Medium' }]}>
            Sign Out
          </Text>
        </Pressable>
      </View>

      <Text style={[styles.version, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
        EcoHoops · Kids First. Always.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  heroSection: { alignItems: 'center', paddingVertical: 28, gap: 8 },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    alignItems: 'center', justifyContent: 'center', marginBottom: 4,
  },
  avatarText: { fontSize: 28, color: '#fff' },
  name: { fontSize: 22 },
  email: { fontSize: 14 },
  rolePill: {
    borderRadius: 20, borderWidth: 1,
    paddingHorizontal: 14, paddingVertical: 5, marginTop: 4,
  },
  roleText: { fontSize: 13 },
  section: { marginBottom: 24, gap: 10 },
  sectionLabel: { fontSize: 11, letterSpacing: 1 },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  playerJersey: {
    width: 38, height: 38, borderRadius: 9,
    alignItems: 'center', justifyContent: 'center',
  },
  playerNum: { fontSize: 14, color: '#fff' },
  playerName: { fontSize: 15 },
  playerTeam: { fontSize: 12, marginTop: 2 },
  teamDot: { width: 8, height: 8, borderRadius: 4 },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  menuIcon: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  menuLabel: { flex: 1, fontSize: 15 },
  version: { textAlign: 'center', fontSize: 12, marginTop: 8 },
});
