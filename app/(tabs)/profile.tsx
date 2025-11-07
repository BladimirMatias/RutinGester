import { Image, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuth } from '@/contexts/auth-context';
import { useTabHistory } from '@/contexts/tab-history-context';
import { router } from 'expo-router';

export default function ProfileScreen() {
  const { previousTab } = useTabHistory();
  const { user } = useAuth();
  return (
    <ThemedView style={styles.container}>
      <View style={styles.topRow}>
        <Pressable onPress={() => router.push('/(tabs)/settings')} style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.85 }]}>
          <IconSymbol name="gearshape.fill" size={20} color={styles.iconBtnIcon.color as string} />
        </Pressable>
        {previousTab && previousTab !== '/(tabs)/profile' && (
          <Pressable onPress={() => router.replace(previousTab as any)} style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.8 }]}>
            <IconSymbol name="chevron.left" size={20} color={styles.backIcon.color as string} />
            <ThemedText style={styles.backText}>Atrás</ThemedText>
          </Pressable>
        )}
      </View>
      <View style={styles.headerBlock}>
        <Image source={{ uri: user?.avatarUri || 'https://i.pravatar.cc/256' }} style={styles.avatar} />
        <ThemedText type="title" style={styles.name}>{(user?.nombre || 'Usuario') + ' ' + (user?.apellido || '')}</ThemedText>
        <ThemedText style={styles.roleChip}>{(user?.role || 'cliente').toUpperCase()}</ThemedText>
        {user?.email ? (
          <ThemedText style={styles.muted}>{user.email}</ThemedText>
        ) : user?.telefono ? (
          <ThemedText style={styles.muted}>{user.telefono}</ThemedText>
        ) : null}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(79,70,229,0.1)',
  },
  iconBtnIcon: {
    color: '#4f46e5',
  },
  backBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(79,70,229,0.1)',
  },
  backText: {
    fontWeight: '600',
    color: '#4f46e5',
  },
  backIcon: { color: '#4f46e5' },
  headerBlock: {
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  name: { marginTop: 4 },
  roleChip: {
    fontSize: 12,
    fontWeight: '700',
    backgroundColor: 'rgba(79,70,229,0.12)',
    color: '#4f46e5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  muted: { opacity: 0.7 },
});
