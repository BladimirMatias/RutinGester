import React, { createContext, useContext, useMemo, useState } from 'react';

export type ExerciseItem = {
  id: string;
  title: string;
  group: 'abs' | 'chest' | 'biceps';
};

export type Routine = {
  id: string;
  name: string;
  exercises: ExerciseItem[];
};

type RoutineContextValue = {
  builder: ExerciseItem[]; // ejercicios seleccionados para la rutina en construcción
  routines: Routine[]; // rutinas guardadas
  addToBuilder: (item: ExerciseItem) => void;
  removeFromBuilder: (id: string) => void;
  removeExerciseFromRoutine: (routineId: string, exerciseId: string) => void;
  clearBuilder: () => void;
  saveRoutine: (name?: string) => Routine | null;
  deleteRoutine: (id: string) => void;
  createRoutine: (name: string, exercises: ExerciseItem[]) => Routine;
};

const RoutineContext = createContext<RoutineContextValue | undefined>(undefined);

export function RoutineProvider({ children }: { children: React.ReactNode }) {
  const [builder, setBuilder] = useState<ExerciseItem[]>([]);
  const [routines, setRoutines] = useState<Routine[]>([]);

  const addToBuilder = (item: ExerciseItem) => {
    setBuilder((prev) => (prev.some((x) => x.id === item.id) ? prev : [...prev, item]));
  };
  const removeFromBuilder = (id: string) => setBuilder((prev) => prev.filter((x) => x.id !== id));
  const removeExerciseFromRoutine = (routineId: string, exerciseId: string) => {
    setRoutines((prev) => prev.map(r => r.id === routineId ? { ...r, exercises: r.exercises.filter(e => e.id !== exerciseId) } : r));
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
      exercises,
    };
    setRoutines((prev) => [routine, ...prev]);
    return routine;
  };

  const value = useMemo(
    () => ({ builder, routines, addToBuilder, removeFromBuilder, removeExerciseFromRoutine, clearBuilder, saveRoutine, deleteRoutine, createRoutine }),
    [builder, routines]
  );
  return <RoutineContext.Provider value={value}>{children}</RoutineContext.Provider>;
}

export function useRoutine() {
  const ctx = useContext(RoutineContext);
  if (!ctx) throw new Error('useRoutine debe usarse dentro de RoutineProvider');
  return ctx;
}
