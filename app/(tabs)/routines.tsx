import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useRoutine } from '@/contexts/routine-context';
import { useTabHistory } from '@/contexts/tab-history-context';

export default function RoutinesScreen() {
  const { routines, builder } = useRoutine();
  const { previousTab } = useTabHistory();

  const handleCreate = () => {
    router.push('/(tabs)/exercise-library');
  };

  const handleOpenRoutine = (id: string) => {
    router.push({ pathname: '/(tabs)/routine/[id]', params: { id } });
  };

  return (
    <ThemedView style={styles.container}>
      {previousTab && previousTab !== '/(tabs)/routines' && (
        <Pressable onPress={() => router.replace(previousTab as any)} style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.8 }]}>
          <IconSymbol name="chevron.left" size={20} color={styles.backIcon.color as string} />
          <ThemedText style={styles.backText}>Atrás</ThemedText>
        </Pressable>
      )}
      <ThemedText type="title" style={{ marginTop: previousTab ? 4 : 0 }}>Mis Rutinas</ThemedText>

      <Pressable onPress={handleCreate} style={({ pressed }) => [styles.createButton, pressed && { opacity: 0.9 }]}>
        <IconSymbol name="plus.circle.fill" size={22} color="#ffffff" />
        <ThemedText style={styles.createButtonText}>Crear rutina</ThemedText>
      </Pressable>

      {builder.length > 0 && (
        <ThemedText style={{ opacity: 0.7, marginTop: 8 }}>
          Rutina en construcción: {builder.length} ejercicio(s) seleccionados
        </ThemedText>
      )}

      {routines.length === 0 ? (
        <ThemedView style={styles.emptyBox}>
          <ThemedText style={styles.emptyText}>Usuario sin rutinas</ThemedText>
          <ThemedText style={styles.emptyHint}>Toca "Crear rutina" para comenzar.</ThemedText>
        </ThemedView>
      ) : (
        <FlatList
          data={routines}
          keyExtractor={(item) => item.id}
            contentContainerStyle={{ gap: 12, paddingTop: 8 }}
          renderItem={({ item }) => (
            <Pressable onPress={() => handleOpenRoutine(item.id)} style={({ pressed }) => [styles.card, pressed && { opacity: 0.95 }]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <ThemedText type="subtitle" style={{ fontWeight: '700' }}>{item.name}</ThemedText>
                <ThemedText style={styles.muted}>{item.exercises.length} ej.</ThemedText>
              </View>
            </Pressable>
          )}
        />
      )}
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
  },
  backText: {
    fontWeight: '600',
    color: '#4f46e5',
  },
  backIcon: {
    color: '#4f46e5',
  },
  createButton: {
    marginTop: 4,
    backgroundColor: '#22c55e',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    // Sombra ligera
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  createButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16,
  },
  emptyBox: {
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(127,127,127,0.2)',
    alignItems: 'center',
    gap: 6,
  },
  emptyText: {
    fontWeight: '700',
  },
  emptyHint: {
    opacity: 0.7,
  },
  card: {
    gap: 6,
    padding: 16,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(127,127,127,0.2)',
  },
  muted: {
    opacity: 0.7,
  },
});
