export type ExerciseDef = {
  id: 'crunch' | 'plank' | 'bench-press' | 'push-up' | 'barbell-curl' | 'hammer-curl';
  title: string;
  group: 'abs' | 'chest' | 'biceps';
  imageUri: string;
  description: string;
};

export const EXERCISES: ExerciseDef[] = [
  {
    id: 'crunch',
    title: 'Crunch',
    group: 'abs',
    imageUri:
      'https://hips.hearstapps.com/hmg-prod/images/fitness-woman-doing-abs-crunches-royalty-free-image-579128718-1551795417.jpg?resize=640:*',
    description:
      'Acostado boca arriba, flexiona el tronco elevando los hombros. Mantén el core activado y evita tirar del cuello.',
  },
  {
    id: 'plank',
    title: 'Plancha',
    group: 'abs',
    imageUri: 'https://i.blogs.es/c77dd8/plancha1/840_560.jpeg',
    description:
      'Mantén el cuerpo en línea recta apoyado en antebrazos y puntas de pies. Activa abdomen y glúteos.',
  },
  {
    id: 'bench-press',
    title: 'Press banca',
    group: 'chest',
    imageUri:
      'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=1200&auto=format&fit=crop',
    description:
      'En banco plano, desciende la barra hacia el pecho y empuja hacia arriba con control. Escápulas retraídas.',
  },
  {
    id: 'push-up',
    title: 'Flexiones',
    group: 'chest',
    imageUri:
      'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=1200&auto=format&fit=crop',
    description:
      'Con manos al ancho de hombros, desciende el pecho hacia el suelo y empuja manteniendo el core firme.',
  },
  {
    id: 'barbell-curl',
    title: 'Curl con barra',
    group: 'biceps',
    imageUri:
      'https://www.titaniumstrength.es/blog/wp-content/uploads/2022/06/preacher-curl-variation.png',
    description:
      'De pie, flexiona los codos llevando la barra hacia los hombros. Evita balancear el torso.',
  },
  {
    id: 'hammer-curl',
    title: 'Curl martillo',
    group: 'biceps',
    imageUri:
      'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?q=80&w=1200&auto=format&fit=crop',
    description:
      'Sujeta mancuernas en agarre neutro y flexiona los codos. Enfocado en braquiorradial y bíceps.',
  },
];

export const EXERCISE_MAP = EXERCISES.reduce<Record<ExerciseDef['id'], ExerciseDef>>((acc, e) => {
  acc[e.id] = e;
  return acc;
}, {} as Record<ExerciseDef['id'], ExerciseDef>);

export function getExerciseById(id?: string | null) {
  if (!id) return undefined;
  return EXERCISE_MAP[id as ExerciseDef['id']];
}
