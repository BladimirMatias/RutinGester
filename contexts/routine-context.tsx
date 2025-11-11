import React, { createContext, useContext, useMemo, useState } from 'react';

export type ExerciseItem = {
  id: string;
  title: string;
  group: 'abs' | 'chest' | 'biceps' | 'glutes' | 'quadriceps' | 'calves';
};

export type ExerciseSettings = {
  // Repeticiones y series (para ejercicios de repeticiones)
  sets?: number;
  reps?: number;
  // Tiempos (para ejercicios cronometrados)
  workSeconds?: number;
  restSeconds?: number;
};

export type RoutineExercise = ExerciseItem & {
  settings: ExerciseSettings;
};

export type Routine = {
  id: string;
  name: string;
  exercises: RoutineExercise[];
};

type RoutineContextValue = {
  builder: RoutineExercise[]; // ejercicios seleccionados para la rutina en construcción (con ajustes)
  routines: Routine[]; // rutinas guardadas
  addToBuilder: (item: ExerciseItem) => void;
  updateBuilderExercise: (exerciseId: string, patch: Partial<ExerciseSettings>) => void;
  removeFromBuilder: (id: string) => void;
  removeExerciseFromRoutine: (routineId: string, exerciseId: string) => void;
  updateRoutineExercise: (routineId: string, exerciseId: string, patch: Partial<ExerciseSettings>) => void;
  clearBuilder: () => void;
  saveRoutine: (name?: string) => Routine | null;
  deleteRoutine: (id: string) => void;
  createRoutine: (name: string, exercises: ExerciseItem[]) => Routine;
};

const RoutineContext = createContext<RoutineContextValue | undefined>(undefined);

export function RoutineProvider({ children }: { children: React.ReactNode }) {
  const [builder, setBuilder] = useState<RoutineExercise[]>([]);
  const [routines, setRoutines] = useState<Routine[]>([]);

  const defaultSettingsFor = (item: ExerciseItem): ExerciseSettings => {
    // Heurística simple: si es plank o jump-rope, usar tiempo; por defecto series+reps
    if (item.id === 'plank' || item.id === 'jump-rope') {
      return { workSeconds: 30, restSeconds: 30, sets: 3 };
    }
    return { sets: 3, reps: 10, restSeconds: 60 };
  };

  const addToBuilder = (item: ExerciseItem) => {
    setBuilder((prev) =>
      prev.some((x) => x.id === item.id)
        ? prev
        : [...prev, { ...item, settings: defaultSettingsFor(item) }]
    );
  };
  const updateBuilderExercise = (exerciseId: string, patch: Partial<ExerciseSettings>) => {
    setBuilder((prev) =>
      prev.map((x) => (x.id === exerciseId ? { ...x, settings: { ...x.settings, ...patch } } : x))
    );
  };
  const removeFromBuilder = (id: string) => setBuilder((prev) => prev.filter((x) => x.id !== id));
  const removeExerciseFromRoutine = (routineId: string, exerciseId: string) => {
    setRoutines((prev) =>
      prev.map((r) =>
        r.id === routineId
          ? { ...r, exercises: r.exercises.filter((e) => e.id !== exerciseId) }
          : r
      )
    );
  };
  const updateRoutineExercise = (routineId: string, exerciseId: string, patch: Partial<ExerciseSettings>) => {
    setRoutines((prev) =>
      prev.map((r) =>
        r.id === routineId
          ? {
              ...r,
              exercises: r.exercises.map((e) =>
                e.id === exerciseId ? { ...e, settings: { ...e.settings, ...patch } } : e
              ),
            }
          : r
      )
    );
  };
  const clearBuilder = () => setBuilder([]);

  const saveRoutine = (name?: string): Routine | null => {
    if (builder.length === 0) return null;
    const routine: Routine = {
      id: Date.now().toString(),
      name: name || `Rutina ${routines.length + 1}`,
      exercises: builder,
    };
    setRoutines((prev) => [routine, ...prev]);
    clearBuilder();
    return routine;
  };

  const deleteRoutine = (id: string) => {
    setRoutines((prev) => prev.filter((r) => r.id !== id));
  };

  const createRoutine = (name: string, exercises: ExerciseItem[]): Routine => {
    const routine: Routine = {
      id: Date.now().toString(),
      name,
      exercises: exercises.map((e) => ({ ...e, settings: defaultSettingsFor(e) })),
    };
    setRoutines((prev) => [routine, ...prev]);
    return routine;
  };

  const value = useMemo(
    () => ({
      builder,
      routines,
      addToBuilder,
      updateBuilderExercise,
      removeFromBuilder,
      removeExerciseFromRoutine,
      updateRoutineExercise,
      clearBuilder,
      saveRoutine,
      deleteRoutine,
      createRoutine,
    }),
    [builder, routines]
  );
  return <RoutineContext.Provider value={value}>{children}</RoutineContext.Provider>;
}

export function useRoutine() {
  const ctx = useContext(RoutineContext);
  if (!ctx) throw new Error('useRoutine debe usarse dentro de RoutineProvider');
  return ctx;
}
