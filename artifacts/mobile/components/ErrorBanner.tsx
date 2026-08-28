import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';

interface ErrorBannerProps {
  message: string;
  onRetry: () => void;
  retrying?: boolean;
}

export function ErrorBanner({ message, onRetry, retrying = false }: ErrorBannerProps) {
  const colors = useColors();

  return (
    <View style={[styles.banner, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Feather name="wifi-off" size={16} color={colors.mutedForeground} />
      <Text
        style={[styles.message, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}
        numberOfLines={2}
      >
        {message}
      </Text>
      <Pressable
        onPress={onRetry}
        disabled={retrying}
        accessibilityRole="button"
        accessibilityLabel="Retry"
        style={({ pressed }) => [
          styles.retryBtn,
          { backgroundColor: colors.primary, opacity: pressed || retrying ? 0.7 : 1 },
        ]}
      >
        <Text style={[styles.retryText, { color: colors.primaryForeground, fontFamily: 'Inter_600SemiBold' }]}>
          {retrying ? 'Retrying…' : 'Retry'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  message: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  retryBtn: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  retryText: {
    fontSize: 13,
  },
});
