import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { AuthProvider, useAuth } from '@/contexts/auth-context';
import { RoutineProvider } from '@/contexts/routine-context';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { router } from 'expo-router';
import { Drawer } from 'expo-router/drawer';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import 'react-native-reanimated';
import LoginScreen from './login';

import { useColorScheme } from '@/hooks/use-color-scheme';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  function AppShell() {
    const { user, loading } = useAuth();
    // Log simple del estado; navegación se controla por el render condicional
    useEffect(() => {
      if (user) {
        console.log('[AppShell] user detected');
      } else {
        console.log('[AppShell] no user, showing login');
      }
    }, [user]);
    if (loading) {
      return <ThemedText style={{ padding: 24 }}>Cargando sesión...</ThemedText>;
    }
    if (!user) {
      return <LoginScreen />;
    }
    return (
      <Drawer
        screenOptions={{
          headerTitle: 'RutinGester',
        }}
        drawerContent={() => (
          <View style={styles.drawerContainer}>
            <ThemedText type="title" style={{ marginBottom: 12 }}>Menú</ThemedText>
            <Pressable onPress={() => router.replace({ pathname: '/(tabs)' })} style={({ pressed }) => [styles.drawerItem, pressed && { opacity: 0.8 }]}>
              <IconSymbol name="house.fill" size={20} color={styles.drawerIcon.color as string} />
              <ThemedText style={styles.drawerLabel}>Inicio</ThemedText>
            </Pressable>
            <Pressable onPress={() => router.replace({ pathname: '/(tabs)/routines' })} style={({ pressed }) => [styles.drawerItem, pressed && { opacity: 0.8 }]}>
              <IconSymbol name="list.bullet.rectangle.portrait" size={20} color={styles.drawerIcon.color as string} />
              <ThemedText style={styles.drawerLabel}>Mis Rutinas</ThemedText>
            </Pressable>
            <Pressable onPress={() => router.replace({ pathname: '/(tabs)/profile' })} style={({ pressed }) => [styles.drawerItem, pressed && { opacity: 0.8 }]}>
              <IconSymbol name="person.crop.circle" size={20} color={styles.drawerIcon.color as string} />
              <ThemedText style={styles.drawerLabel}>Perfil</ThemedText>
            </Pressable>
            <Pressable onPress={() => router.replace({ pathname: '/(tabs)/settings' })} style={({ pressed }) => [styles.drawerItem, pressed && { opacity: 0.8 }]}>
              <IconSymbol name="gearshape.fill" size={20} color={styles.drawerIcon.color as string} />
              <ThemedText style={styles.drawerLabel}>Configuración</ThemedText>
            </Pressable>
          </View>
        )}
      >
        <Drawer.Screen
          name="(tabs)"
          options={{
            drawerLabel: 'Inicio',
          }}
        />
        <Drawer.Screen
          name="modal"
          options={{
            drawerItemStyle: { display: 'none' },
            title: 'Modal',
          }}
        />
      </Drawer>
    );
  }

  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AuthProvider>
        <RoutineProvider>
        <AppShell />
        <StatusBar style="auto" />
        </RoutineProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  drawerContainer: {
    flex: 1,
    padding: 16,
    gap: 6,
  },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  drawerLabel: {
    fontWeight: '600',
  },
  drawerIcon: {
    color: '#4f46e5',
  },
});
