import type { FichaStorage } from "../types";

export const MUSCLE_TRANSLATIONS: Record<string, string> = {
  chest: "Peito",
  lats: "Costas",
  "middle back": "Costas",
  "lower back": "Costas",
  traps: "Costas",
  quadriceps: "Pernas",
  hamstrings: "Pernas",
  glutes: "Pernas",
  calves: "Pernas",
  adductors: "Pernas",
  abductors: "Pernas",
  shoulders: "Ombros",
  biceps: "Bíceps",
  triceps: "Tríceps",
  abdominals: "Abdômen",
  forearms: "Antebraço",
  neck: "Pescoço",
};

export const EQUIPMENT_TRANSLATIONS: Record<string, string> = {
  barbell: "Barra",
  dumbbell: "Halteres",
  cable: "Polia/Cabo",
  machine: "Máquina",
  "body only": "Peso do Corpo",
  kettlebells: "Kettlebell",
  bands: "Elástico",
  "e-z curl bar": "Barra W",
  "foam roll": "Foam Roller",
  "medicine ball": "Medicine Ball",
  "exercise ball": "Bola Suiça",
  other: "Outro",
};

export const LEVEL_TRANSLATIONS: Record<string, string> = {
  beginner: "Iniciante",
  intermediate: "Intermediário",
  expert: "Avançado",
};

export const EXERCISE_NAME_TRANSLATIONS: Record<string, string> = {
  "Barbell Bench Press": "Supino Reto com Barra",
  "Dumbbell Bench Press": "Supino Reto com Halteres",
  "Barbell Squat": "Agachamento com Barra",
  "Deadlift": "Levantamento Terra",
  "Lat Pulldown": "Puxada Alta (Pulldown)",
  "Pullup": "Barra Fixa (Pullup)",
  "Pushup": "Flexão de Braço",
  "Triceps Pushdown": "Tríceps Corda / Polia",
  "Barbell Curl": "Rosca Direta com Barra",
  "Dumbbell Bicep Curl": "Rosca Direta com Halteres",
  "Leg Press": "Leg Press 45º",
  "Seated Cable Row": "Remada Baixa na Polia",
  "Shoulder Press": "Desenvolvimento para Ombros",
  "Lateral Raise": "Elevação Lateral",
  "Dumbbell Lateral Raise": "Elevação Lateral com Halteres",
  "Plank": "Prancha Abdominal",
  "Crunch": "Abdominal Supra",
  "Standing Calf Raise": "Elevação de Panturrilha em Pé",
  "Seated Calf Raise": "Elevação de Panturrilha Sentado",
  "Leg Extension": "Cadeira Extensora",
  "Leg Curl": "Mesa Flexora",
  "Chest Fly": "Crucifixo para Peito",
  "Dumbbell Fly": "Crucifixo com Halteres",
  "Incline Bench Press": "Supino Inclinado",
  "Decline Bench Press": "Supino Declinado",
  "Skullcrusher": "Tríceps Testa com Barra W",
  "Preacher Curl": "Rosca Scott",
  "Hammer Curl": "Rosca Martelo",
  "Romanian Deadlift": "Stiff / Levantamento Romeno",
  "Bulgarian Split Squat": "Agachamento Búlgaro",
};

export interface ExerciseItem {
  id: string;
  name: string;
  force: string | null;
  level: string;
  mechanic: string | null;
  equipment: string | null;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  instructions: string[];
  category: string;
  images: string[];
}

export function normalizeExerciseKey(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, " ");
}