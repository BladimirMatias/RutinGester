import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { EXERCISES } from '@/constants/exercises';
import { useRoutine } from '@/contexts/routine-context';
import { router } from 'expo-router';
import { FlatList, ImageBackground, Pressable, StyleSheet, View } from 'react-native';

// Centralized EXERCISES from constants ensures same images and titles across app

export default function ExerciseLibraryScreen() {
  const { builder, saveRoutine } = useRoutine();
  return (
    <ThemedView style={styles.container}>
      <View style={styles.headerRow}>
        <Pressable onPress={() => router.replace('/(tabs)/routines')} style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}>
          <IconSymbol name="chevron.left" size={22} color={styles.backIcon.color as string} />
          <ThemedText style={styles.backText}>Volver</ThemedText>
        </Pressable>
        <ThemedText type="title" style={styles.headerTitle}>Selecciona un ejercicio</ThemedText>
      </View>
      {builder.length > 0 && (
        <Pressable
          onPress={() => {
            const created = saveRoutine();
            if (created) router.replace({ pathname: '/(tabs)/routine/[id]', params: { id: created.id } });
          }}
          style={({ pressed }) => [styles.saveButton, pressed && { opacity: 0.9 }]}
        >
          <IconSymbol name="plus.circle.fill" size={20} color="#fff" />
          <ThemedText style={styles.saveButtonText}>Guardar rutina ({builder.length})</ThemedText>
        </Pressable>
      )}
      <FlatList
        data={EXERCISES}
        numColumns={2}
        keyExtractor={(item) => item.id}
        columnWrapperStyle={{ gap: 12 }}
        contentContainerStyle={{ gap: 12, paddingTop: 8 }}
        renderItem={({ item }) => (
          <ExerciseCard
            title={item.title}
            imageUri={item.imageUri}
            onPress={() => router.push({ pathname: '/(tabs)/exercise/[id]', params: { id: item.id } })}
          />
        )}
      />
    </ThemedView>
  );
}

function ExerciseCard({ title, imageUri, onPress }: { title: string; imageUri: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.95 }]}>
      <ImageBackground source={{ uri: imageUri }} style={styles.cardImage} imageStyle={styles.cardImageRadius}>
        <View style={styles.cardOverlay} />
        <View style={styles.cardContent}>
          <ThemedText style={styles.cardTitle}>{title}</ThemedText>
        </View>
      </ImageBackground>
    </Pressable>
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
    marginBottom: 12,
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
  headerTitle: {
    flex: 1,
    textAlign: 'center',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  card: {
    flex: 1,
    height: 140,
  },
  cardImage: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  cardImageRadius: {
    borderRadius: 12,
  },
  cardOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: 12,
  },
  cardContent: {
    padding: 12,
  },
  cardTitle: {
    color: 'white',
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
