import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuth } from '@/contexts/auth-context';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

export default function SettingsScreen() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    // No navegamos: AppShell mostrará LoginScreen automáticamente
  };

  return (
    <ThemedView style={styles.container}>
      <Pressable onPress={() => router.replace('/(tabs)/profile')} style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.8 }]}>
        <IconSymbol name="chevron.left" size={20} color={styles.backIcon.color as string} />
        <ThemedText style={styles.backText}>Atrás</ThemedText>
      </Pressable>
      <ThemedText type="title" style={{ marginBottom: 12 }}>Configuración</ThemedText>
      <View style={styles.section}>
        <ThemedText type="subtitle">Cuenta</ThemedText>
        {user ? (
          <ThemedText style={styles.muted}>Conectado como {user.nombre} ({user.role})</ThemedText>
        ) : (
          <ThemedText style={styles.muted}>No hay sesión iniciada.</ThemedText>
        )}
        <Pressable onPress={handleLogout} style={({ pressed }) => [styles.logoutBtn, pressed && { opacity: 0.9 }]}>
          <IconSymbol name="gearshape.fill" size={20} color="#fff" />
          <ThemedText style={styles.logoutText}>Cerrar sesión</ThemedText>
        </Pressable>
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
  backBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(79,70,229,0.1)',
    marginBottom: 4,
  },
  backIcon: {
    color: '#4f46e5',
  },
  backText: {
    fontWeight: '600',
    color: '#4f46e5',
  },
  section: {
    gap: 10,
    paddingVertical: 8,
  },
  muted: {
    opacity: 0.7,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    paddingVertical: 12,
    justifyContent: 'center',
  },
  logoutText: {
    color: '#fff',
    fontWeight: '700',
  },
});
