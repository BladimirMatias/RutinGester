import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { getExerciseById } from '@/constants/exercises';
import { useRoutine } from '@/contexts/routine-context';
import { router, useLocalSearchParams } from 'expo-router';
import { FlatList, Image, Pressable, StyleSheet, View } from 'react-native';

export default function RoutineDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { routines, deleteRoutine, removeExerciseFromRoutine } = useRoutine();
  const routine = routines.find((r) => r.id === id);

  if (!routine) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText type="title">Rutina no encontrada</ThemedText>
        <Pressable onPress={() => router.replace('/(tabs)/routines')} style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}>
          <IconSymbol name="chevron.left" size={22} color={styles.backIcon.color as string} />
          <ThemedText style={styles.backText}>Volver</ThemedText>
        </Pressable>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.headerRow}>
        <Pressable onPress={() => router.replace('/(tabs)/routines')} style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}>
          <IconSymbol name="chevron.left" size={22} color={styles.backIcon.color as string} />
          <ThemedText style={styles.backText}>Volver</ThemedText>
        </Pressable>
        <ThemedText type="title" style={{ flex: 1, textAlign: 'right' }}>{routine.name}</ThemedText>
      </View>
      <Pressable
        onPress={() => {
          if (id) {
            deleteRoutine(id);
            router.replace('/(tabs)/routines');
          }
        }}
        style={({ pressed }) => [styles.deleteButton, pressed && { opacity: 0.9 }]}
      >
        <ThemedText style={styles.deleteButtonText}>Eliminar rutina</ThemedText>
      </Pressable>
      <FlatList
        data={routine.exercises}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: 14, paddingTop: 12 }}
        renderItem={({ item }) => {
          const full = getExerciseById(item.id);
          return (
            <ThemedView style={styles.exerciseCard}>
              <Image source={{ uri: full?.imageUri }} style={styles.imageThumb} />
              <View style={styles.exerciseContent}>
                <View style={styles.titleRow}>
                  <ThemedText type="subtitle" style={styles.exerciseTitle}>{item.title}</ThemedText>
                  <ThemedText style={styles.groupBadge}>{item.group.toUpperCase()}</ThemedText>
                </View>
                {full?.description && (
                  <ThemedText style={styles.description} numberOfLines={2}>{full.description}</ThemedText>
                )}
                <View style={styles.actionsRow}>
                  <Pressable onPress={() => id && removeExerciseFromRoutine(id, item.id)} style={({ pressed }) => [styles.removePill, pressed && { opacity: 0.75 }]}>
                    <ThemedText style={styles.removePillText}>Quitar</ThemedText>
                  </Pressable>
                </View>
              </View>
            </ThemedView>
          );
        }}
      />
      <Pressable
        onPress={() => router.replace('/(tabs)/routines')}
        style={({ pressed }) => [styles.saveReturnButton, pressed && { opacity: 0.9 }]}
      >
        <IconSymbol name="checkmark.circle.fill" size={22} color="#fff" />
        <ThemedText style={styles.saveReturnText}>Guardar y volver</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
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
  card: {
    gap: 6,
    padding: 16,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(127,127,127,0.2)',
  },
  exerciseCard: {
    flexDirection: 'row',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'rgba(79,70,229,0.05)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(127,127,127,0.25)',
  },
  imageThumb: {
    width: 96,
    height: '100%',
  },
  exerciseContent: {
    flex: 1,
    padding: 12,
    gap: 6,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  exerciseTitle: {
    fontWeight: '700',
  },
  groupBadge: {
    fontSize: 12,
    fontWeight: '700',
    backgroundColor: 'rgba(79,70,229,0.12)',
    color: '#4f46e5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  description: {
    fontSize: 12,
    opacity: 0.8,
    lineHeight: 16,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  removePill: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(239,68,68,0.12)',
  },
  removePillText: {
    color: '#ef4444',
    fontWeight: '700',
  },
  deleteButton: {
    marginTop: 12,
    backgroundColor: '#ef4444',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  muted: {
    opacity: 0.7,
  },
  saveReturnButton: {
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#4f46e5',
    paddingVertical: 14,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  saveReturnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
});
