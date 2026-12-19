import type { ExerciseItem } from "./exercises";
import { EXERCISE_NAME_TRANSLATIONS } from "./exercises";
import { getTechnique } from "./technique";
import type { FichaStorage } from "../types";
import { carregarDadosUsuario } from "../storage";

export type Objetivo = "hipertrofia" | "definicao" | "forca" | "condicionamento";
export type Nivel = "iniciante" | "intermediario" | "avancado";
export type LocalTreino = "academia" | "casa";
export type TempoTreino = 30 | 45 | 60;
export type LimitacaoId = "joelho" | "ombro" | "lombar" | "punho";
export type TipoDia = "peito" | "costas" | "pernas" | "superiores" | "inferiores" | "empurrar" | "puxar";

export type GrupoMuscularFicha =
  | "Peito"
  | "Costas"
  | "Pernas"
  | "Ombros"
  | "Tríceps"
  | "Bíceps";

export interface PerfilGerador {
  objetivo: Objetivo;
  diasPorSemana: 3 | 4 | 5 | 6;
  tempoMin: TempoTreino;
  nivel: Nivel;
  local: LocalTreino;
  limitacoes: LimitacaoId[];
}

export interface RegraObjetivo {
  label: string;
  descricao: string;
  series: Record<Nivel, number>;
  repeticoes: string;
  descansoSeg: number;
  descansoLabel: string;
  incluirCardio: boolean;
}

export interface RegraLimitacao {
  label: string;
  excluirMusculos: string[];
  excluirNomeContem: string[];
  aviso: string;
}

export interface EstatisticasBase {
  total: number;
  validos: number;
  ignoradosSemMusculo: number;
  ignoradosSemEquipamento: number;
  ignoradosCategoria: number;
}

export interface ExercicioGerado {
  id: string;
  nome: string;
  nomeOriginal: string;
  musculo: string;
  equipamento: string;
  series: number;
  repeticoes: string;
  descansoSeg: number;
  descansoLabel: string;
  technique?: string;
  progression?: string;
  images?: string[];
  instructions?: string[];
}

export interface FichaGerada {
  nome: string;
  grupoMuscular: string;
  descricao: string;
  tempoEstimadoMin: number;
  exercicios: ExercicioGerado[];
}

export interface DiaTreino {
  tipo: TipoDia;
  variante: number;
  baseName: string;
  grupoMuscular: string;
}

export const REGRAS_OBJETIVO: Record<Objetivo, RegraObjetivo> = {
  hipertrofia: {
    label: "Ganho de massa / Hipertrofia",
    descricao: "Músculos maiores com cargas progressivas e descanso curto.",
    series: { iniciante: 3, intermediario: 4, avancado: 4 },
    repeticoes: "8-12",
    descansoSeg: 75,
    descansoLabel: "60-90 s",
    incluirCardio: false,
  },
  definicao: {
    label: "Perda de peso / Definição",
    descricao: "Mais repetições e pouco descanso para gastar mais energia.",
    series: { iniciante: 3, intermediario: 3, avancado: 3 },
    repeticoes: "12-15",
    descansoSeg: 45,
    descansoLabel: "45-60 s",
    incluirCardio: true,
  },
  forca: {
    label: "Força",
    descricao: "Cargas altas, poucas repetições e descanso longo.",
    series: { iniciante: 4, intermediario: 5, avancado: 5 },
    repeticoes: "4-6",
    descansoSeg: 150,
    descansoLabel: "2-3 min",
    incluirCardio: false,
  },
  condicionamento: {
    label: "Condicionamento",
    descricao: "Resistência e ritmo: repetições altas em formato de circuito.",
    series: { iniciante: 3, intermediario: 3, avancado: 3 },
    repeticoes: "15-20",
    descansoSeg: 30,
    descansoLabel: "30 s",
    incluirCardio: true,
  },
};

export const QTD_EXERCICIOS_POR_TEMPO: Record<TempoTreino, number> = {
  30: 4,
  45: 5,
  60: 6,
};

export const OBJETIVOS_OPCOES: { id: Objetivo; label: string; descricao: string }[] = [
  { id: "hipertrofia", label: "Ganho de massa", descricao: "Músculos maiores com cargas progressivas." },
  { id: "definicao", label: "Perda de peso", descricao: "Queimar gordura mantendo a massa magra." },
  { id: "forca", label: "Força", descricao: "Cargas altas e poucas repetições." },
  { id: "condicionamento", label: "Condicionamento", descricao: "Resistência e ritmo em circuito." },
];

export const DIAS_OPCOES: { dias: 3 | 4 | 5 | 6; label: string; divisao: string }[] = [
  { dias: 3, label: "3x por semana", divisao: "ABC - Peito / Costas / Pernas" },
  { dias: 4, label: "4x por semana", divisao: "Superiores / Inferiores (2x cada)" },
  { dias: 5, label: "5x por semana", divisao: "Empurrar / Puxar / Pernas + Sup / Inf" },
  { dias: 6, label: "6x por semana", divisao: "PPL duas vezes na semana" },
];

export const TEMPO_OPCOES: { tempo: TempoTreino; label: string; exercicios: number }[] = [
  { tempo: 30, label: "30 min por treino", exercicios: 4 },
  { tempo: 45, label: "45 min por treino", exercicios: 5 },
  { tempo: 60, label: "60 min por treino", exercicios: 6 },
];

export const NIVEL_OPCOES: { id: Nivel; label: string; descricao: string }[] = [
  { id: "iniciante", label: "Iniciante", descricao: "Pouco tempo de treino ou voltando agora. Só exercícios básicos." },
  { id: "intermediario", label: "Intermediário", descricao: "Já treina há alguns meses e domina os básicos." },
  { id: "avancado", label: "Avançado", descricao: "Treina há anos e busca exercícios mais exigentes." },
];

export const LOCAL_OPCOES: { id: LocalTreino; label: string; descricao: string }[] = [
  { id: "academia", label: "Academia completa", descricao: "Barra, halteres, polia, máquinas e peso do corpo." },
  { id: "casa", label: "Em casa / Halteres", descricao: "Só halteres, elástico, kettlebell e peso do corpo." },
];

export const LIMITACAO_OPCOES: { id: LimitacaoId; label: string }[] = [
  { id: "joelho", label: "Dor no joelho" },
  { id: "ombro", label: "Dor no ombro" },
  { id: "lombar", label: "Dor na lombar" },
  { id: "punho", label: "Dor no punho" },
];

export const LIMITACOES: Record<LimitacaoId, RegraLimitacao> = {
  joelho: {
    label: "Dor no joelho",
    excluirMusculos: [],
    excluirNomeContem: ["squat", "lunge", "leg press", "leg extension", "hack squat", "split squat", "bulgarian", "step up", "pistol"],
    aviso: "Agachamento, avanço e leg press foram removidos. Priorize posteriores, glúteos e panturrilha sem impacto no joelho.",
  },
  ombro: {
    label: "Dor no ombro",
    excluirMusculos: ["shoulders"],
    excluirNomeContem: ["shoulder press", "overhead press", "military press", "arnold press", "upright row", "dip"],
    aviso: "Exercícios com foco em ombros foram removidos. Se sentir dor em qualquer empurrar, reduza a carga.",
  },
  lombar: {
    label: "Dor na lombar",
    excluirMusculos: ["lower back"],
    excluirNomeContem: ["deadlift", "bent over", "good morning", "stiff", "romanian", "back extension", "hyperextension"],
    aviso: "Levantamento terra, stiff e remadas curvadas foram removidos. Prefira máquinas e polias com apoio.",
  },
  punho: {
    label: "Dor no punho",
    excluirMusculos: ["forearms"],
    excluirNomeContem: ["wrist", "pushup", "push-up", "plank", "dip", "barbell curl"],
    aviso: "Exercícios com apoio do punho ou barra foram removidos. Use halteres com pegada neutra quando possível.",
  },
};

export const AVISO_EDUCATIVO =
  "O assistente monta o treino com base em regras gerais e não substitui um educador físico. Se sentir dor, pare o exercício e procure um profissional.";

export const EQUIPAMENTOS_CASA = ["dumbbell", "body only", "bands", "kettlebells"];

export const NIVEL_RANK: Record<string, number> = { beginner: 0, intermediate: 1, expert: 2 };

export const NIVEL_MAX_RANK: Record<Nivel, number> = { iniciante: 0, intermediario: 1, avancado: 2 };

export const SLOTS_POR_TIPO: Record<TipoDia, string[][]> = {
  peito: [["chest"], ["chest"], ["triceps"], ["shoulders"], ["abdominals"], ["chest"]],
  costas: [["lats", "middle back"], ["lats", "middle back"], ["biceps"], ["traps"], ["lower back"], ["biceps"]],
  pernas: [["quadriceps"], ["hamstrings"], ["glutes"], ["calves"], ["abductors", "adductors"], ["quadriceps"]],
  superiores: [["chest"], ["lats", "middle back"], ["shoulders"], ["biceps"], ["triceps"], ["abdominals"]],
  inferiores: [["quadriceps"], ["hamstrings"], ["glutes"], ["calves"], ["abdominals"], ["glutes"]],
  empurrar: [["chest"], ["chest"], ["shoulders"], ["shoulders"], ["triceps"], ["triceps"]],
  puxar: [["lats", "middle back"], ["lats", "middle back"], ["traps"], ["biceps"], ["biceps"], ["forearms"]],
};

/**
 * Gabarito de treinos (aprovado em 18/12/2026).
 *
 * A estrutura de cada dia é fixa: 6 vagas por padrão de movimento, na ordem
 * dos padrões principais primeiro (o tempo de treino corta pelo fim da lista).
 * O nível muda qual exercício preenche a vaga:
 *   iniciante     -> máquinas e cabos guiados (postura segura)
 *   intermediario -> mistura máquina com exercício livre
 *   avancado      -> livres (barra e halteres)
 * O local muda o perfil dos candidatos:
 *   academia -> máquina, cabo, barra e halteres (nunca bola, elástico ou equilíbrio)
 *   casa     -> halteres, peso do corpo, elástico e kettlebell
 * Cada vaga tem uma lista ordenada de candidatos (ids da base de exercícios):
 * se o primeiro cair numa limitação do usuário ou já estiver no treino,
 * o gerador tenta o próximo da mesma vaga. Se a vaga esgotar, cai para a
 * seleção reserva por músculo (ver escolherReserva).
 * A variante 0 (A) e a variante 1 (B) são gabaritos diferentes, para o
 * treino nunca se repetir entre os dias. A vaga de abdômen gira a lista
 * conforme o dia da semana, para não repetir o mesmo exercício todo dia.
 */
type CandidatosPorNivel = Record<Nivel, string[]>;

interface VagaGabarito {
  /** Músculos da vaga, usados na seleção reserva se os candidatos esgotarem. */
  musculos: string[];
  academia: CandidatosPorNivel;
  casa: CandidatosPorNivel;
  /** Vaga de abdômen: a lista gira conforme o dia, para variar o exercício. */
  abdomen?: boolean;
}

const GABARITO: Record<TipoDia, [VagaGabarito[], VagaGabarito[]]> = {
  peito: [
    [
      { musculos: ["chest"], academia: { iniciante: ["Machine_Bench_Press", "Leverage_Chest_Press", "Cable_Chest_Press"], intermediario: ["Dumbbell_Bench_Press", "Machine_Bench_Press"], avancado: ["Barbell_Bench_Press_-_Medium_Grip", "Dumbbell_Bench_Press"] }, casa: { iniciante: ["Incline_Push-Up", "Bench_Press_-_With_Bands", "Dumbbell_Bench_Press"], intermediario: ["Pushups", "Dumbbell_Bench_Press"], avancado: ["Push-Ups_With_Feet_Elevated", "Dumbbell_Bench_Press", "Pushups"] } },
      { musculos: ["chest"], academia: { iniciante: ["Leverage_Incline_Chest_Press", "Smith_Machine_Incline_Bench_Press", "Incline_Cable_Chest_Press"], intermediario: ["Incline_Dumbbell_Press", "Leverage_Incline_Chest_Press"], avancado: ["Barbell_Incline_Bench_Press_-_Medium_Grip", "Incline_Dumbbell_Press"] }, casa: { iniciante: ["Incline_Dumbbell_Press", "Incline_Push-Up"], intermediario: ["Hammer_Grip_Incline_DB_Bench_Press", "Incline_Dumbbell_Press"], avancado: ["Incline_Dumbbell_Press", "Hammer_Grip_Incline_DB_Bench_Press"] } },
      { musculos: ["shoulders", "chest"], academia: { iniciante: ["Leverage_Shoulder_Press", "Smith_Machine_Overhead_Shoulder_Press", "Cable_Shoulder_Press"], intermediario: ["Seated_Dumbbell_Press", "Dumbbell_Shoulder_Press", "Leverage_Shoulder_Press"], avancado: ["Standing_Military_Press", "Barbell_Shoulder_Press", "Seated_Dumbbell_Press"] }, casa: { iniciante: ["Shoulder_Press_-_With_Bands", "Seated_Dumbbell_Press"], intermediario: ["Seated_Dumbbell_Press", "Arnold_Dumbbell_Press"], avancado: ["Handstand_Push-Ups", "Arnold_Dumbbell_Press", "Seated_Dumbbell_Press"] } },
      { musculos: ["triceps"], academia: { iniciante: ["Triceps_Pushdown_-_Rope_Attachment", "Triceps_Pushdown"], intermediario: ["Lying_Dumbbell_Tricep_Extension", "Triceps_Pushdown_-_Rope_Attachment"], avancado: ["EZ-Bar_Skullcrusher", "Lying_Dumbbell_Tricep_Extension", "Triceps_Pushdown"] }, casa: { iniciante: ["Band_Skull_Crusher", "Bench_Dips"], intermediario: ["Lying_Dumbbell_Tricep_Extension", "Band_Skull_Crusher"], avancado: ["Push-Ups_-_Close_Triceps_Position", "Lying_Dumbbell_Tricep_Extension"] } },
      { musculos: ["chest"], academia: { iniciante: ["Butterfly", "Flat_Bench_Cable_Flyes"], intermediario: ["Dumbbell_Flyes", "Butterfly"], avancado: ["Incline_Dumbbell_Flyes", "Dumbbell_Flyes"] }, casa: { iniciante: ["Cross_Over_-_With_Bands", "Dumbbell_Flyes"], intermediario: ["Dumbbell_Flyes", "Cross_Over_-_With_Bands"], avancado: ["Decline_Dumbbell_Flyes", "Dumbbell_Flyes"] } },
      { musculos: ["abdominals"], academia: { iniciante: ["Cable_Crunch", "Crunches", "Reverse_Crunch", "Plank", "Air_Bike", "Dead_Bug"], intermediario: ["Cable_Crunch", "Decline_Crunch", "Cable_Reverse_Crunch", "Russian_Twist", "Flat_Bench_Lying_Leg_Raise", "Ab_Crunch_Machine"], avancado: ["Hanging_Leg_Raise", "Cable_Crunch", "Decline_Crunch", "Russian_Twist", "Hanging_Pike", "Ab_Crunch_Machine"] }, casa: { iniciante: ["Crunches", "Reverse_Crunch", "Plank", "Air_Bike", "Dead_Bug", "Bent-Knee_Hip_Raise"], intermediario: ["Decline_Crunch", "Russian_Twist", "Flat_Bench_Lying_Leg_Raise", "Crunches", "Reverse_Crunch", "Plank"], avancado: ["Hanging_Leg_Raise", "Decline_Crunch", "Russian_Twist", "Hanging_Pike", "Flat_Bench_Lying_Leg_Raise", "Crunches"] }, abdomen: true },
    ],
    [
      { musculos: ["chest"], academia: { iniciante: ["Leverage_Decline_Chest_Press", "Smith_Machine_Decline_Press"], intermediario: ["Decline_Dumbbell_Bench_Press", "Leverage_Decline_Chest_Press"], avancado: ["Decline_Barbell_Bench_Press", "Decline_Dumbbell_Bench_Press"] }, casa: { iniciante: ["Dumbbell_Bench_Press_with_Neutral_Grip", "Incline_Push-Up"], intermediario: ["Decline_Dumbbell_Bench_Press", "Dumbbell_Bench_Press_with_Neutral_Grip"], avancado: ["Pushups_Close_and_Wide_Hand_Positions", "Decline_Dumbbell_Bench_Press"] } },
      { musculos: ["chest"], academia: { iniciante: ["Flat_Bench_Cable_Flyes", "Butterfly"], intermediario: ["Incline_Cable_Flye", "Dumbbell_Flyes"], avancado: ["Dumbbell_Flyes", "Incline_Cable_Flye"] }, casa: { iniciante: ["Dumbbell_Flyes", "Cross_Over_-_With_Bands"], intermediario: ["Incline_Dumbbell_Flyes", "Dumbbell_Flyes"], avancado: ["One-Arm_Flat_Bench_Dumbbell_Flye", "Incline_Dumbbell_Flyes"] } },
      { musculos: ["shoulders", "traps"], academia: { iniciante: ["Cable_Seated_Lateral_Raise", "Side_Lateral_Raise"], intermediario: ["Side_Lateral_Raise", "Cable_Seated_Lateral_Raise"], avancado: ["Seated_Side_Lateral_Raise", "Side_Lateral_Raise"] }, casa: { iniciante: ["Lateral_Raise_-_With_Bands", "Side_Lateral_Raise"], intermediario: ["Side_Lateral_Raise", "Lateral_Raise_-_With_Bands"], avancado: ["Seated_Side_Lateral_Raise", "Side_Lateral_Raise"] } },
      { musculos: ["triceps"], academia: { iniciante: ["Machine_Triceps_Extension", "Dip_Machine"], intermediario: ["Dip_Machine", "Machine_Triceps_Extension"], avancado: ["Parallel_Bar_Dip", "Dips_-_Triceps_Version", "Dip_Machine"] }, casa: { iniciante: ["Bench_Dips", "Body_Tricep_Press"], intermediario: ["Body_Tricep_Press", "Bench_Dips"], avancado: ["Dips_-_Triceps_Version", "Bench_Dips"] } },
      { musculos: ["chest"], academia: { iniciante: ["Cable_Chest_Press", "Machine_Bench_Press"], intermediario: ["Dumbbell_Bench_Press_with_Neutral_Grip", "Cable_Chest_Press"], avancado: ["Wide-Grip_Barbell_Bench_Press", "Dumbbell_Bench_Press_with_Neutral_Grip"] }, casa: { iniciante: ["Bench_Press_-_With_Bands", "Incline_Push-Up_Medium"], intermediario: ["Alternating_Floor_Press", "Bench_Press_-_With_Bands"], avancado: ["Clock_Push-Up", "Alternating_Floor_Press"] } },
      { musculos: ["abdominals"], academia: { iniciante: ["Cable_Crunch", "Crunches", "Reverse_Crunch", "Plank", "Air_Bike", "Dead_Bug"], intermediario: ["Cable_Crunch", "Decline_Crunch", "Cable_Reverse_Crunch", "Russian_Twist", "Flat_Bench_Lying_Leg_Raise", "Ab_Crunch_Machine"], avancado: ["Hanging_Leg_Raise", "Cable_Crunch", "Decline_Crunch", "Russian_Twist", "Hanging_Pike", "Ab_Crunch_Machine"] }, casa: { iniciante: ["Crunches", "Reverse_Crunch", "Plank", "Air_Bike", "Dead_Bug", "Bent-Knee_Hip_Raise"], intermediario: ["Decline_Crunch", "Russian_Twist", "Flat_Bench_Lying_Leg_Raise", "Crunches", "Reverse_Crunch", "Plank"], avancado: ["Hanging_Leg_Raise", "Decline_Crunch", "Russian_Twist", "Hanging_Pike", "Flat_Bench_Lying_Leg_Raise", "Crunches"] }, abdomen: true },
    ],
  ],
  costas: [
    [
      { musculos: ["lats"], academia: { iniciante: ["Wide-Grip_Lat_Pulldown", "Close-Grip_Front_Lat_Pulldown"], intermediario: ["Full_Range-Of-Motion_Lat_Pulldown", "Wide-Grip_Lat_Pulldown"], avancado: ["Pullups", "Chin-Up", "Wide-Grip_Lat_Pulldown"] }, casa: { iniciante: ["Chin-Up", "Pullups"], intermediario: ["Pullups", "Chin-Up"], avancado: ["Wide-Grip_Rear_Pull-Up", "Pullups"] } },
      { musculos: ["middle back", "lats"], academia: { iniciante: ["Seated_Cable_Rows", "Leverage_Iso_Row", "Leverage_High_Row"], intermediario: ["One-Arm_Dumbbell_Row", "Seated_Cable_Rows"], avancado: ["Bent_Over_Barbell_Row", "One-Arm_Dumbbell_Row", "Seated_Cable_Rows"] }, casa: { iniciante: ["Bent_Over_Two-Dumbbell_Row", "One-Arm_Dumbbell_Row"], intermediario: ["One-Arm_Dumbbell_Row", "Bent_Over_Two-Dumbbell_Row"], avancado: ["One-Arm_Kettlebell_Row", "One-Arm_Dumbbell_Row"] } },
      { musculos: ["lats", "chest"], academia: { iniciante: ["Straight-Arm_Pulldown", "Rope_Straight-Arm_Pulldown"], intermediario: ["Rope_Straight-Arm_Pulldown", "Straight-Arm_Pulldown"], avancado: ["Kneeling_High_Pulley_Row", "Straight-Arm_Pulldown"] }, casa: { iniciante: ["Bent-Arm_Dumbbell_Pullover", "Chin-Up"], intermediario: ["Straight-Arm_Dumbbell_Pullover", "Bent-Arm_Dumbbell_Pullover"], avancado: ["V-Bar_Pullup", "Straight-Arm_Dumbbell_Pullover"] } },
      { musculos: ["biceps"], academia: { iniciante: ["Standing_Biceps_Cable_Curl", "Machine_Bicep_Curl"], intermediario: ["Dumbbell_Alternate_Bicep_Curl", "Standing_Biceps_Cable_Curl"], avancado: ["Barbell_Curl", "Dumbbell_Alternate_Bicep_Curl", "Hammer_Curls"] }, casa: { iniciante: ["Dumbbell_Bicep_Curl", "Seated_Dumbbell_Curl"], intermediario: ["Dumbbell_Alternate_Bicep_Curl", "Hammer_Curls"], avancado: ["Incline_Dumbbell_Curl", "Dumbbell_Alternate_Bicep_Curl"] } },
      { musculos: ["traps"], academia: { iniciante: ["Cable_Shrugs", "Leverage_Shrug"], intermediario: ["Dumbbell_Shrug", "Cable_Shrugs"], avancado: ["Barbell_Shrug", "Dumbbell_Shrug"] }, casa: { iniciante: ["Dumbbell_Shrug", "Upright_Row_-_With_Bands"], intermediario: ["Standing_Dumbbell_Upright_Row", "Dumbbell_Shrug"], avancado: ["Kettlebell_Sumo_High_Pull", "Standing_Dumbbell_Upright_Row"] } },
      { musculos: ["lower back", "hamstrings", "glutes"], academia: { iniciante: ["Hyperextensions_Back_Extensions", "Pull_Through"], intermediario: ["Hyperextensions_Back_Extensions", "Reverse_Hyperextension"], avancado: ["Reverse_Hyperextension", "Hyperextensions_Back_Extensions"] }, casa: { iniciante: ["Hyperextensions_With_No_Hyperextension_Bench", "Butt_Lift_Bridge"], intermediario: ["Hyperextensions_With_No_Hyperextension_Bench", "Single_Leg_Glute_Bridge"], avancado: ["Single_Leg_Glute_Bridge", "Hyperextensions_With_No_Hyperextension_Bench"] } },
    ],
    [
      { musculos: ["lats"], academia: { iniciante: ["Close-Grip_Front_Lat_Pulldown", "V-Bar_Pulldown"], intermediario: ["V-Bar_Pulldown", "Close-Grip_Front_Lat_Pulldown"], avancado: ["V-Bar_Pullup", "Close-Grip_Front_Lat_Pulldown"] }, casa: { iniciante: ["V-Bar_Pullup", "Chin-Up"], intermediario: ["V-Bar_Pullup", "Chin-Up"], avancado: ["Chin-Up", "V-Bar_Pullup"] } },
      { musculos: ["middle back", "lats"], academia: { iniciante: ["Leverage_High_Row", "Seated_Cable_Rows"], intermediario: ["T-Bar_Row_with_Handle", "Leverage_High_Row"], avancado: ["Bent_Over_Two-Arm_Long_Bar_Row", "T-Bar_Row_with_Handle", "Leverage_High_Row"] }, casa: { iniciante: ["Dumbbell_Incline_Row", "Bent_Over_Two-Dumbbell_Row_With_Palms_In"], intermediario: ["Bent_Over_Two-Dumbbell_Row_With_Palms_In", "Dumbbell_Incline_Row"], avancado: ["Two-Arm_Kettlebell_Row", "Bent_Over_Two-Dumbbell_Row_With_Palms_In"] } },
      { musculos: ["middle back", "lats"], academia: { iniciante: ["Leverage_Iso_Row", "One-Arm_Dumbbell_Row"], intermediario: ["One-Arm_Dumbbell_Row", "Leverage_Iso_Row"], avancado: ["One-Arm_Long_Bar_Row", "One-Arm_Dumbbell_Row"] }, casa: { iniciante: ["One-Arm_Dumbbell_Row", "Dumbbell_Incline_Row"], intermediario: ["Alternating_Kettlebell_Row", "One-Arm_Dumbbell_Row"], avancado: ["One-Arm_Kettlebell_Row", "Alternating_Kettlebell_Row"] } },
      { musculos: ["biceps"], academia: { iniciante: ["Machine_Preacher_Curls", "Cable_Preacher_Curl"], intermediario: ["One_Arm_Dumbbell_Preacher_Curl", "Machine_Preacher_Curls"], avancado: ["Preacher_Curl", "One_Arm_Dumbbell_Preacher_Curl"] }, casa: { iniciante: ["Concentration_Curls", "Seated_Dumbbell_Curl"], intermediario: ["One_Arm_Dumbbell_Preacher_Curl", "Concentration_Curls"], avancado: ["Two-Arm_Dumbbell_Preacher_Curl", "One_Arm_Dumbbell_Preacher_Curl"] } },
      { musculos: ["shoulders"], academia: { iniciante: ["Cable_Rear_Delt_Fly", "Bent_Over_Low-Pulley_Side_Lateral"], intermediario: ["Face_Pull", "Cable_Rear_Delt_Fly"], avancado: ["Reverse_Flyes", "Face_Pull"] }, casa: { iniciante: ["Back_Flyes_-_With_Bands", "Reverse_Flyes"], intermediario: ["Reverse_Flyes", "Back_Flyes_-_With_Bands"], avancado: ["Bent_Over_Dumbbell_Rear_Delt_Raise_With_Head_On_Bench", "Reverse_Flyes"] } },
      { musculos: ["abdominals"], academia: { iniciante: ["Cable_Crunch", "Crunches", "Reverse_Crunch", "Plank", "Air_Bike", "Dead_Bug"], intermediario: ["Cable_Crunch", "Decline_Crunch", "Cable_Reverse_Crunch", "Russian_Twist", "Flat_Bench_Lying_Leg_Raise", "Ab_Crunch_Machine"], avancado: ["Hanging_Leg_Raise", "Cable_Crunch", "Decline_Crunch", "Russian_Twist", "Hanging_Pike", "Ab_Crunch_Machine"] }, casa: { iniciante: ["Crunches", "Reverse_Crunch", "Plank", "Air_Bike", "Dead_Bug", "Bent-Knee_Hip_Raise"], intermediario: ["Decline_Crunch", "Russian_Twist", "Flat_Bench_Lying_Leg_Raise", "Crunches", "Reverse_Crunch", "Plank"], avancado: ["Hanging_Leg_Raise", "Decline_Crunch", "Russian_Twist", "Hanging_Pike", "Flat_Bench_Lying_Leg_Raise", "Crunches"] }, abdomen: true },
    ],
  ],
  pernas: [
    [
      { musculos: ["quadriceps"], academia: { iniciante: ["Leg_Press", "Smith_Machine_Squat", "Leverage_Deadlift"], intermediario: ["Hack_Squat", "Leg_Press", "Leverage_Deadlift"], avancado: ["Barbell_Squat", "Hack_Squat", "Leverage_Deadlift"] }, casa: { iniciante: ["Bodyweight_Squat", "Goblet_Squat", "Squats_-_With_Bands"], intermediario: ["Goblet_Squat", "Dumbbell_Squat", "Bodyweight_Squat"], avancado: ["Front_Squats_With_Two_Kettlebells", "Goblet_Squat", "Dumbbell_Squat"] } },
      { musculos: ["quadriceps", "adductors", "abductors"], academia: { iniciante: ["Leg_Extensions", "Single-Leg_Leg_Extension", "Thigh_Abductor"], intermediario: ["Leg_Extensions", "Single-Leg_Leg_Extension", "Thigh_Abductor"], avancado: ["Leg_Extensions", "Single-Leg_Leg_Extension", "Thigh_Abductor"] }, casa: { iniciante: ["Hip_Flexion_with_Band", "Bodyweight_Squat"], intermediario: ["Dumbbell_Squat_To_A_Bench", "Hip_Flexion_with_Band"], avancado: ["Plie_Dumbbell_Squat", "Dumbbell_Squat_To_A_Bench"] } },
      { musculos: ["hamstrings"], academia: { iniciante: ["Lying_Leg_Curls", "Seated_Leg_Curl"], intermediario: ["Stiff-Legged_Dumbbell_Deadlift", "Lying_Leg_Curls"], avancado: ["Stiff-Legged_Barbell_Deadlift", "Romanian_Deadlift", "Lying_Leg_Curls"] }, casa: { iniciante: ["Stiff-Legged_Dumbbell_Deadlift", "Natural_Glute_Ham_Raise"], intermediario: ["Natural_Glute_Ham_Raise", "Stiff-Legged_Dumbbell_Deadlift"], avancado: ["Kettlebell_One-Legged_Deadlift", "Natural_Glute_Ham_Raise"] } },
      { musculos: ["quadriceps"], academia: { iniciante: ["Smith_Single-Leg_Split_Squat", "Dumbbell_Step_Ups", "Cable_Hip_Adduction"], intermediario: ["Dumbbell_Lunges", "Split_Squat_with_Dumbbells", "Cable_Hip_Adduction"], avancado: ["Barbell_Lunge", "Barbell_Walking_Lunge", "Cable_Hip_Adduction"] }, casa: { iniciante: ["Split_Squat_with_Dumbbells", "Dumbbell_Lunges"], intermediario: ["Dumbbell_Lunges", "Split_Squat_with_Dumbbells"], avancado: ["Dumbbell_Rear_Lunge", "Dumbbell_Lunges"] } },
      { musculos: ["calves"], academia: { iniciante: ["Seated_Calf_Raise", "Calf_Press"], intermediario: ["Standing_Calf_Raises", "Seated_Calf_Raise"], avancado: ["Standing_Barbell_Calf_Raise", "Standing_Calf_Raises"] }, casa: { iniciante: ["Calf_Raises_-_With_Bands", "Dumbbell_Seated_One-Leg_Calf_Raise"], intermediario: ["Standing_Dumbbell_Calf_Raise", "Calf_Raises_-_With_Bands"], avancado: ["Calf_Raise_On_A_Dumbbell", "Standing_Dumbbell_Calf_Raise"] } },
      { musculos: ["abdominals"], academia: { iniciante: ["Cable_Crunch", "Crunches", "Reverse_Crunch", "Plank", "Air_Bike", "Dead_Bug"], intermediario: ["Cable_Crunch", "Decline_Crunch", "Cable_Reverse_Crunch", "Russian_Twist", "Flat_Bench_Lying_Leg_Raise", "Ab_Crunch_Machine"], avancado: ["Hanging_Leg_Raise", "Cable_Crunch", "Decline_Crunch", "Russian_Twist", "Hanging_Pike", "Ab_Crunch_Machine"] }, casa: { iniciante: ["Crunches", "Reverse_Crunch", "Plank", "Air_Bike", "Dead_Bug", "Bent-Knee_Hip_Raise"], intermediario: ["Decline_Crunch", "Russian_Twist", "Flat_Bench_Lying_Leg_Raise", "Crunches", "Reverse_Crunch", "Plank"], avancado: ["Hanging_Leg_Raise", "Decline_Crunch", "Russian_Twist", "Hanging_Pike", "Flat_Bench_Lying_Leg_Raise", "Crunches"] }, abdomen: true },
    ],
    [
      { musculos: ["glutes", "hamstrings"], academia: { iniciante: ["Pull_Through", "Butt_Lift_Bridge", "Thigh_Abductor"], intermediario: ["Smith_Machine_Stiff-Legged_Deadlift", "Pull_Through"], avancado: ["Romanian_Deadlift", "Smith_Machine_Stiff-Legged_Deadlift", "Pull_Through"] }, casa: { iniciante: ["Hip_Extension_with_Bands", "Butt_Lift_Bridge"], intermediario: ["Butt_Lift_Bridge", "Single_Leg_Glute_Bridge"], avancado: ["Single_Leg_Glute_Bridge", "Hip_Extension_with_Bands"] } },
      { musculos: ["hamstrings"], academia: { iniciante: ["Seated_Leg_Curl", "Standing_Leg_Curl"], intermediario: ["Standing_Leg_Curl", "Seated_Leg_Curl"], avancado: ["Smith_Machine_Stiff-Legged_Deadlift", "Standing_Leg_Curl"] }, casa: { iniciante: ["Natural_Glute_Ham_Raise", "Stiff-Legged_Dumbbell_Deadlift"], intermediario: ["Stiff-Legged_Dumbbell_Deadlift", "Natural_Glute_Ham_Raise"], avancado: ["Natural_Glute_Ham_Raise", "Kettlebell_One-Legged_Deadlift"] } },
      { musculos: ["glutes", "abductors"], academia: { iniciante: ["Thigh_Abductor", "Pull_Through"], intermediario: ["One-Legged_Cable_Kickback", "Thigh_Abductor"], avancado: ["Pull_Through", "One-Legged_Cable_Kickback"] }, casa: { iniciante: ["Glute_Kickback", "Hip_Extension_with_Bands"], intermediario: ["Hip_Extension_with_Bands", "Glute_Kickback"], avancado: ["Step-up_with_Knee_Raise", "Glute_Kickback"] } },
      { musculos: ["quadriceps"], academia: { iniciante: ["Narrow_Stance_Leg_Press", "Leg_Press", "Leverage_Deadlift"], intermediario: ["Lying_Machine_Squat", "Narrow_Stance_Leg_Press", "Leverage_Deadlift"], avancado: ["Front_Barbell_Squat", "Lying_Machine_Squat", "Leverage_Deadlift"] }, casa: { iniciante: ["Plie_Dumbbell_Squat", "Bodyweight_Squat"], intermediario: ["Dumbbell_Squat", "Plie_Dumbbell_Squat"], avancado: ["Goblet_Squat", "Front_Squats_With_Two_Kettlebells"] } },
      { musculos: ["calves"], academia: { iniciante: ["Calf_Press_On_The_Leg_Press_Machine", "Calf_Press"], intermediario: ["Seated_Calf_Raise", "Calf_Press"], avancado: ["Standing_Dumbbell_Calf_Raise", "Smith_Machine_Calf_Raise"] }, casa: { iniciante: ["Dumbbell_Seated_One-Leg_Calf_Raise", "Calf_Raises_-_With_Bands"], intermediario: ["Calf_Raises_-_With_Bands", "Standing_Dumbbell_Calf_Raise"], avancado: ["Standing_Dumbbell_Calf_Raise", "Calf_Raise_On_A_Dumbbell"] } },
      { musculos: ["abdominals"], academia: { iniciante: ["Cable_Crunch", "Crunches", "Reverse_Crunch", "Plank", "Air_Bike", "Dead_Bug"], intermediario: ["Cable_Crunch", "Decline_Crunch", "Cable_Reverse_Crunch", "Russian_Twist", "Flat_Bench_Lying_Leg_Raise", "Ab_Crunch_Machine"], avancado: ["Hanging_Leg_Raise", "Cable_Crunch", "Decline_Crunch", "Russian_Twist", "Hanging_Pike", "Ab_Crunch_Machine"] }, casa: { iniciante: ["Crunches", "Reverse_Crunch", "Plank", "Air_Bike", "Dead_Bug", "Bent-Knee_Hip_Raise"], intermediario: ["Decline_Crunch", "Russian_Twist", "Flat_Bench_Lying_Leg_Raise", "Crunches", "Reverse_Crunch", "Plank"], avancado: ["Hanging_Leg_Raise", "Decline_Crunch", "Russian_Twist", "Hanging_Pike", "Flat_Bench_Lying_Leg_Raise", "Crunches"] }, abdomen: true },
    ],
  ],
  superiores: [
    [
      { musculos: ["chest"], academia: { iniciante: ["Machine_Bench_Press", "Leverage_Chest_Press", "Cable_Chest_Press"], intermediario: ["Dumbbell_Bench_Press", "Machine_Bench_Press"], avancado: ["Barbell_Bench_Press_-_Medium_Grip", "Dumbbell_Bench_Press"] }, casa: { iniciante: ["Incline_Push-Up", "Bench_Press_-_With_Bands", "Dumbbell_Bench_Press"], intermediario: ["Pushups", "Dumbbell_Bench_Press"], avancado: ["Push-Ups_With_Feet_Elevated", "Dumbbell_Bench_Press", "Pushups"] } },
      { musculos: ["lats"], academia: { iniciante: ["Wide-Grip_Lat_Pulldown", "Close-Grip_Front_Lat_Pulldown"], intermediario: ["Full_Range-Of-Motion_Lat_Pulldown", "Wide-Grip_Lat_Pulldown"], avancado: ["Pullups", "Chin-Up", "Wide-Grip_Lat_Pulldown"] }, casa: { iniciante: ["Chin-Up", "Pullups"], intermediario: ["Pullups", "Chin-Up"], avancado: ["Wide-Grip_Rear_Pull-Up", "Pullups"] } },
      { musculos: ["shoulders", "chest"], academia: { iniciante: ["Leverage_Shoulder_Press", "Smith_Machine_Overhead_Shoulder_Press", "Cable_Shoulder_Press"], intermediario: ["Seated_Dumbbell_Press", "Dumbbell_Shoulder_Press", "Leverage_Shoulder_Press"], avancado: ["Standing_Military_Press", "Barbell_Shoulder_Press", "Seated_Dumbbell_Press"] }, casa: { iniciante: ["Shoulder_Press_-_With_Bands", "Seated_Dumbbell_Press"], intermediario: ["Seated_Dumbbell_Press", "Arnold_Dumbbell_Press"], avancado: ["Handstand_Push-Ups", "Arnold_Dumbbell_Press", "Seated_Dumbbell_Press"] } },
      { musculos: ["middle back", "lats"], academia: { iniciante: ["Seated_Cable_Rows", "Leverage_Iso_Row", "Leverage_High_Row"], intermediario: ["One-Arm_Dumbbell_Row", "Seated_Cable_Rows"], avancado: ["Bent_Over_Barbell_Row", "One-Arm_Dumbbell_Row", "Seated_Cable_Rows"] }, casa: { iniciante: ["Bent_Over_Two-Dumbbell_Row", "One-Arm_Dumbbell_Row"], intermediario: ["One-Arm_Dumbbell_Row", "Bent_Over_Two-Dumbbell_Row"], avancado: ["One-Arm_Kettlebell_Row", "One-Arm_Dumbbell_Row"] } },
      { musculos: ["biceps"], academia: { iniciante: ["Standing_Biceps_Cable_Curl", "Machine_Bicep_Curl"], intermediario: ["Dumbbell_Alternate_Bicep_Curl", "Standing_Biceps_Cable_Curl"], avancado: ["Barbell_Curl", "Dumbbell_Alternate_Bicep_Curl", "Hammer_Curls"] }, casa: { iniciante: ["Dumbbell_Bicep_Curl", "Seated_Dumbbell_Curl"], intermediario: ["Dumbbell_Alternate_Bicep_Curl", "Hammer_Curls"], avancado: ["Incline_Dumbbell_Curl", "Dumbbell_Alternate_Bicep_Curl"] } },
      { musculos: ["triceps"], academia: { iniciante: ["Triceps_Pushdown_-_Rope_Attachment", "Triceps_Pushdown"], intermediario: ["Lying_Dumbbell_Tricep_Extension", "Triceps_Pushdown_-_Rope_Attachment"], avancado: ["EZ-Bar_Skullcrusher", "Lying_Dumbbell_Tricep_Extension", "Triceps_Pushdown"] }, casa: { iniciante: ["Band_Skull_Crusher", "Bench_Dips"], intermediario: ["Lying_Dumbbell_Tricep_Extension", "Band_Skull_Crusher"], avancado: ["Push-Ups_-_Close_Triceps_Position", "Lying_Dumbbell_Tricep_Extension"] } },
    ],
    [
      { musculos: ["chest"], academia: { iniciante: ["Leverage_Incline_Chest_Press", "Smith_Machine_Incline_Bench_Press", "Incline_Cable_Chest_Press"], intermediario: ["Incline_Dumbbell_Press", "Leverage_Incline_Chest_Press"], avancado: ["Barbell_Incline_Bench_Press_-_Medium_Grip", "Incline_Dumbbell_Press"] }, casa: { iniciante: ["Incline_Dumbbell_Press", "Incline_Push-Up"], intermediario: ["Hammer_Grip_Incline_DB_Bench_Press", "Incline_Dumbbell_Press"], avancado: ["Incline_Dumbbell_Press", "Hammer_Grip_Incline_DB_Bench_Press"] } },
      { musculos: ["lats"], academia: { iniciante: ["Close-Grip_Front_Lat_Pulldown", "V-Bar_Pulldown"], intermediario: ["V-Bar_Pulldown", "Close-Grip_Front_Lat_Pulldown"], avancado: ["V-Bar_Pullup", "Close-Grip_Front_Lat_Pulldown"] }, casa: { iniciante: ["V-Bar_Pullup", "Chin-Up"], intermediario: ["V-Bar_Pullup", "Chin-Up"], avancado: ["Chin-Up", "V-Bar_Pullup"] } },
      { musculos: ["shoulders", "traps"], academia: { iniciante: ["Cable_Seated_Lateral_Raise", "Side_Lateral_Raise"], intermediario: ["Side_Lateral_Raise", "Cable_Seated_Lateral_Raise"], avancado: ["Seated_Side_Lateral_Raise", "Side_Lateral_Raise"] }, casa: { iniciante: ["Lateral_Raise_-_With_Bands", "Side_Lateral_Raise"], intermediario: ["Side_Lateral_Raise", "Lateral_Raise_-_With_Bands"], avancado: ["Seated_Side_Lateral_Raise", "Side_Lateral_Raise"] } },
      { musculos: ["middle back", "lats"], academia: { iniciante: ["Leverage_High_Row", "Seated_Cable_Rows"], intermediario: ["T-Bar_Row_with_Handle", "Leverage_High_Row"], avancado: ["Bent_Over_Two-Arm_Long_Bar_Row", "T-Bar_Row_with_Handle", "Leverage_High_Row"] }, casa: { iniciante: ["Dumbbell_Incline_Row", "Bent_Over_Two-Dumbbell_Row_With_Palms_In"], intermediario: ["Bent_Over_Two-Dumbbell_Row_With_Palms_In", "Dumbbell_Incline_Row"], avancado: ["Two-Arm_Kettlebell_Row", "Bent_Over_Two-Dumbbell_Row_With_Palms_In"] } },
      { musculos: ["biceps"], academia: { iniciante: ["Machine_Preacher_Curls", "Cable_Preacher_Curl"], intermediario: ["One_Arm_Dumbbell_Preacher_Curl", "Machine_Preacher_Curls"], avancado: ["Preacher_Curl", "One_Arm_Dumbbell_Preacher_Curl"] }, casa: { iniciante: ["Concentration_Curls", "Seated_Dumbbell_Curl"], intermediario: ["One_Arm_Dumbbell_Preacher_Curl", "Concentration_Curls"], avancado: ["Two-Arm_Dumbbell_Preacher_Curl", "One_Arm_Dumbbell_Preacher_Curl"] } },
      { musculos: ["triceps"], academia: { iniciante: ["Machine_Triceps_Extension", "Dip_Machine"], intermediario: ["Dip_Machine", "Machine_Triceps_Extension"], avancado: ["Parallel_Bar_Dip", "Dips_-_Triceps_Version", "Dip_Machine"] }, casa: { iniciante: ["Bench_Dips", "Body_Tricep_Press"], intermediario: ["Body_Tricep_Press", "Bench_Dips"], avancado: ["Dips_-_Triceps_Version", "Bench_Dips"] } },
    ],
  ],
  inferiores: [
    [
      { musculos: ["quadriceps"], academia: { iniciante: ["Leg_Press", "Smith_Machine_Squat", "Leverage_Deadlift"], intermediario: ["Hack_Squat", "Leg_Press", "Leverage_Deadlift"], avancado: ["Barbell_Squat", "Hack_Squat", "Leverage_Deadlift"] }, casa: { iniciante: ["Bodyweight_Squat", "Goblet_Squat", "Squats_-_With_Bands"], intermediario: ["Goblet_Squat", "Dumbbell_Squat", "Bodyweight_Squat"], avancado: ["Front_Squats_With_Two_Kettlebells", "Goblet_Squat", "Dumbbell_Squat"] } },
      { musculos: ["quadriceps", "adductors", "abductors"], academia: { iniciante: ["Leg_Extensions", "Single-Leg_Leg_Extension", "Thigh_Abductor"], intermediario: ["Leg_Extensions", "Single-Leg_Leg_Extension", "Thigh_Abductor"], avancado: ["Leg_Extensions", "Single-Leg_Leg_Extension", "Thigh_Abductor"] }, casa: { iniciante: ["Hip_Flexion_with_Band", "Bodyweight_Squat"], intermediario: ["Dumbbell_Squat_To_A_Bench", "Hip_Flexion_with_Band"], avancado: ["Plie_Dumbbell_Squat", "Dumbbell_Squat_To_A_Bench"] } },
      { musculos: ["hamstrings"], academia: { iniciante: ["Lying_Leg_Curls", "Seated_Leg_Curl"], intermediario: ["Stiff-Legged_Dumbbell_Deadlift", "Lying_Leg_Curls"], avancado: ["Stiff-Legged_Barbell_Deadlift", "Romanian_Deadlift", "Lying_Leg_Curls"] }, casa: { iniciante: ["Stiff-Legged_Dumbbell_Deadlift", "Natural_Glute_Ham_Raise"], intermediario: ["Natural_Glute_Ham_Raise", "Stiff-Legged_Dumbbell_Deadlift"], avancado: ["Kettlebell_One-Legged_Deadlift", "Natural_Glute_Ham_Raise"] } },
      { musculos: ["quadriceps"], academia: { iniciante: ["Smith_Single-Leg_Split_Squat", "Dumbbell_Step_Ups", "Cable_Hip_Adduction"], intermediario: ["Dumbbell_Lunges", "Split_Squat_with_Dumbbells", "Cable_Hip_Adduction"], avancado: ["Barbell_Lunge", "Barbell_Walking_Lunge", "Cable_Hip_Adduction"] }, casa: { iniciante: ["Split_Squat_with_Dumbbells", "Dumbbell_Lunges"], intermediario: ["Dumbbell_Lunges", "Split_Squat_with_Dumbbells"], avancado: ["Dumbbell_Rear_Lunge", "Dumbbell_Lunges"] } },
      { musculos: ["calves"], academia: { iniciante: ["Seated_Calf_Raise", "Calf_Press"], intermediario: ["Standing_Calf_Raises", "Seated_Calf_Raise"], avancado: ["Standing_Barbell_Calf_Raise", "Standing_Calf_Raises"] }, casa: { iniciante: ["Calf_Raises_-_With_Bands", "Dumbbell_Seated_One-Leg_Calf_Raise"], intermediario: ["Standing_Dumbbell_Calf_Raise", "Calf_Raises_-_With_Bands"], avancado: ["Calf_Raise_On_A_Dumbbell", "Standing_Dumbbell_Calf_Raise"] } },
      { musculos: ["abdominals"], academia: { iniciante: ["Cable_Crunch", "Crunches", "Reverse_Crunch", "Plank", "Air_Bike", "Dead_Bug"], intermediario: ["Cable_Crunch", "Decline_Crunch", "Cable_Reverse_Crunch", "Russian_Twist", "Flat_Bench_Lying_Leg_Raise", "Ab_Crunch_Machine"], avancado: ["Hanging_Leg_Raise", "Cable_Crunch", "Decline_Crunch", "Russian_Twist", "Hanging_Pike", "Ab_Crunch_Machine"] }, casa: { iniciante: ["Crunches", "Reverse_Crunch", "Plank", "Air_Bike", "Dead_Bug", "Bent-Knee_Hip_Raise"], intermediario: ["Decline_Crunch", "Russian_Twist", "Flat_Bench_Lying_Leg_Raise", "Crunches", "Reverse_Crunch", "Plank"], avancado: ["Hanging_Leg_Raise", "Decline_Crunch", "Russian_Twist", "Hanging_Pike", "Flat_Bench_Lying_Leg_Raise", "Crunches"] }, abdomen: true },
    ],
    [
      { musculos: ["glutes", "hamstrings"], academia: { iniciante: ["Pull_Through", "Butt_Lift_Bridge", "Thigh_Abductor"], intermediario: ["Smith_Machine_Stiff-Legged_Deadlift", "Pull_Through"], avancado: ["Romanian_Deadlift", "Smith_Machine_Stiff-Legged_Deadlift", "Pull_Through"] }, casa: { iniciante: ["Hip_Extension_with_Bands", "Butt_Lift_Bridge"], intermediario: ["Butt_Lift_Bridge", "Single_Leg_Glute_Bridge"], avancado: ["Single_Leg_Glute_Bridge", "Hip_Extension_with_Bands"] } },
      { musculos: ["hamstrings"], academia: { iniciante: ["Seated_Leg_Curl", "Standing_Leg_Curl"], intermediario: ["Standing_Leg_Curl", "Seated_Leg_Curl"], avancado: ["Smith_Machine_Stiff-Legged_Deadlift", "Standing_Leg_Curl"] }, casa: { iniciante: ["Natural_Glute_Ham_Raise", "Stiff-Legged_Dumbbell_Deadlift"], intermediario: ["Stiff-Legged_Dumbbell_Deadlift", "Natural_Glute_Ham_Raise"], avancado: ["Natural_Glute_Ham_Raise", "Kettlebell_One-Legged_Deadlift"] } },
      { musculos: ["glutes", "abductors"], academia: { iniciante: ["Thigh_Abductor", "Pull_Through"], intermediario: ["One-Legged_Cable_Kickback", "Thigh_Abductor"], avancado: ["Pull_Through", "One-Legged_Cable_Kickback"] }, casa: { iniciante: ["Glute_Kickback", "Hip_Extension_with_Bands"], intermediario: ["Hip_Extension_with_Bands", "Glute_Kickback"], avancado: ["Step-up_with_Knee_Raise", "Glute_Kickback"] } },
      { musculos: ["quadriceps"], academia: { iniciante: ["Narrow_Stance_Leg_Press", "Leg_Press", "Leverage_Deadlift"], intermediario: ["Lying_Machine_Squat", "Narrow_Stance_Leg_Press", "Leverage_Deadlift"], avancado: ["Front_Barbell_Squat", "Lying_Machine_Squat", "Leverage_Deadlift"] }, casa: { iniciante: ["Plie_Dumbbell_Squat", "Bodyweight_Squat"], intermediario: ["Dumbbell_Squat", "Plie_Dumbbell_Squat"], avancado: ["Goblet_Squat", "Front_Squats_With_Two_Kettlebells"] } },
      { musculos: ["calves"], academia: { iniciante: ["Calf_Press_On_The_Leg_Press_Machine", "Calf_Press"], intermediario: ["Seated_Calf_Raise", "Calf_Press"], avancado: ["Standing_Dumbbell_Calf_Raise", "Smith_Machine_Calf_Raise"] }, casa: { iniciante: ["Dumbbell_Seated_One-Leg_Calf_Raise", "Calf_Raises_-_With_Bands"], intermediario: ["Calf_Raises_-_With_Bands", "Standing_Dumbbell_Calf_Raise"], avancado: ["Standing_Dumbbell_Calf_Raise", "Calf_Raise_On_A_Dumbbell"] } },
      { musculos: ["abdominals"], academia: { iniciante: ["Cable_Crunch", "Crunches", "Reverse_Crunch", "Plank", "Air_Bike", "Dead_Bug"], intermediario: ["Cable_Crunch", "Decline_Crunch", "Cable_Reverse_Crunch", "Russian_Twist", "Flat_Bench_Lying_Leg_Raise", "Ab_Crunch_Machine"], avancado: ["Hanging_Leg_Raise", "Cable_Crunch", "Decline_Crunch", "Russian_Twist", "Hanging_Pike", "Ab_Crunch_Machine"] }, casa: { iniciante: ["Crunches", "Reverse_Crunch", "Plank", "Air_Bike", "Dead_Bug", "Bent-Knee_Hip_Raise"], intermediario: ["Decline_Crunch", "Russian_Twist", "Flat_Bench_Lying_Leg_Raise", "Crunches", "Reverse_Crunch", "Plank"], avancado: ["Hanging_Leg_Raise", "Decline_Crunch", "Russian_Twist", "Hanging_Pike", "Flat_Bench_Lying_Leg_Raise", "Crunches"] }, abdomen: true },
    ],
  ],
  empurrar: [
    [
      { musculos: ["chest"], academia: { iniciante: ["Machine_Bench_Press", "Leverage_Chest_Press", "Cable_Chest_Press"], intermediario: ["Dumbbell_Bench_Press", "Machine_Bench_Press"], avancado: ["Barbell_Bench_Press_-_Medium_Grip", "Dumbbell_Bench_Press"] }, casa: { iniciante: ["Incline_Push-Up", "Bench_Press_-_With_Bands", "Dumbbell_Bench_Press"], intermediario: ["Pushups", "Dumbbell_Bench_Press"], avancado: ["Push-Ups_With_Feet_Elevated", "Dumbbell_Bench_Press", "Pushups"] } },
      { musculos: ["chest"], academia: { iniciante: ["Leverage_Incline_Chest_Press", "Smith_Machine_Incline_Bench_Press", "Incline_Cable_Chest_Press"], intermediario: ["Incline_Dumbbell_Press", "Leverage_Incline_Chest_Press"], avancado: ["Barbell_Incline_Bench_Press_-_Medium_Grip", "Incline_Dumbbell_Press"] }, casa: { iniciante: ["Incline_Dumbbell_Press", "Incline_Push-Up"], intermediario: ["Hammer_Grip_Incline_DB_Bench_Press", "Incline_Dumbbell_Press"], avancado: ["Incline_Dumbbell_Press", "Hammer_Grip_Incline_DB_Bench_Press"] } },
      { musculos: ["shoulders", "chest"], academia: { iniciante: ["Leverage_Shoulder_Press", "Smith_Machine_Overhead_Shoulder_Press", "Cable_Shoulder_Press"], intermediario: ["Seated_Dumbbell_Press", "Dumbbell_Shoulder_Press", "Leverage_Shoulder_Press"], avancado: ["Standing_Military_Press", "Barbell_Shoulder_Press", "Seated_Dumbbell_Press"] }, casa: { iniciante: ["Shoulder_Press_-_With_Bands", "Seated_Dumbbell_Press"], intermediario: ["Seated_Dumbbell_Press", "Arnold_Dumbbell_Press"], avancado: ["Handstand_Push-Ups", "Arnold_Dumbbell_Press", "Seated_Dumbbell_Press"] } },
      { musculos: ["shoulders", "traps"], academia: { iniciante: ["Cable_Seated_Lateral_Raise", "Side_Lateral_Raise"], intermediario: ["Side_Lateral_Raise", "Cable_Seated_Lateral_Raise"], avancado: ["Seated_Side_Lateral_Raise", "Side_Lateral_Raise"] }, casa: { iniciante: ["Lateral_Raise_-_With_Bands", "Side_Lateral_Raise"], intermediario: ["Side_Lateral_Raise", "Lateral_Raise_-_With_Bands"], avancado: ["Seated_Side_Lateral_Raise", "Side_Lateral_Raise"] } },
      { musculos: ["triceps"], academia: { iniciante: ["Triceps_Pushdown_-_Rope_Attachment", "Triceps_Pushdown"], intermediario: ["Lying_Dumbbell_Tricep_Extension", "Triceps_Pushdown_-_Rope_Attachment"], avancado: ["EZ-Bar_Skullcrusher", "Lying_Dumbbell_Tricep_Extension", "Triceps_Pushdown"] }, casa: { iniciante: ["Band_Skull_Crusher", "Bench_Dips"], intermediario: ["Lying_Dumbbell_Tricep_Extension", "Band_Skull_Crusher"], avancado: ["Push-Ups_-_Close_Triceps_Position", "Lying_Dumbbell_Tricep_Extension"] } },
      { musculos: ["triceps"], academia: { iniciante: ["Cable_Rope_Overhead_Triceps_Extension", "Triceps_Overhead_Extension_with_Rope"], intermediario: ["Seated_Triceps_Press", "Cable_Rope_Overhead_Triceps_Extension"], avancado: ["Standing_Overhead_Barbell_Triceps_Extension", "Seated_Triceps_Press"] }, casa: { iniciante: ["Standing_Dumbbell_Triceps_Extension", "Band_Skull_Crusher"], intermediario: ["Seated_Triceps_Press", "Standing_Dumbbell_Triceps_Extension"], avancado: ["One_Arm_Pronated_Dumbbell_Triceps_Extension", "Seated_Triceps_Press"] } },
    ],
    [
      { musculos: ["chest"], academia: { iniciante: ["Leverage_Decline_Chest_Press", "Smith_Machine_Decline_Press"], intermediario: ["Decline_Dumbbell_Bench_Press", "Leverage_Decline_Chest_Press"], avancado: ["Decline_Barbell_Bench_Press", "Decline_Dumbbell_Bench_Press"] }, casa: { iniciante: ["Dumbbell_Bench_Press_with_Neutral_Grip", "Incline_Push-Up"], intermediario: ["Decline_Dumbbell_Bench_Press", "Dumbbell_Bench_Press_with_Neutral_Grip"], avancado: ["Pushups_Close_and_Wide_Hand_Positions", "Decline_Dumbbell_Bench_Press"] } },
      { musculos: ["chest"], academia: { iniciante: ["Flat_Bench_Cable_Flyes", "Butterfly"], intermediario: ["Incline_Cable_Flye", "Dumbbell_Flyes"], avancado: ["Dumbbell_Flyes", "Incline_Cable_Flye"] }, casa: { iniciante: ["Dumbbell_Flyes", "Cross_Over_-_With_Bands"], intermediario: ["Incline_Dumbbell_Flyes", "Dumbbell_Flyes"], avancado: ["One-Arm_Flat_Bench_Dumbbell_Flye", "Incline_Dumbbell_Flyes"] } },
      { musculos: ["shoulders", "chest"], academia: { iniciante: ["Smith_Machine_Overhead_Shoulder_Press", "Cable_Shoulder_Press"], intermediario: ["Arnold_Dumbbell_Press", "Smith_Machine_Overhead_Shoulder_Press"], avancado: ["Seated_Barbell_Military_Press", "Arnold_Dumbbell_Press"] }, casa: { iniciante: ["Seated_Dumbbell_Press", "Shoulder_Press_-_With_Bands"], intermediario: ["Arnold_Dumbbell_Press", "Seated_Dumbbell_Press"], avancado: ["Standing_Dumbbell_Press", "Arnold_Dumbbell_Press"] } },
      { musculos: ["shoulders", "traps"], academia: { iniciante: ["Side_Lateral_Raise", "Cable_Seated_Lateral_Raise"], intermediario: ["Seated_Side_Lateral_Raise", "Side_Lateral_Raise"], avancado: ["Cable_Seated_Lateral_Raise", "Seated_Side_Lateral_Raise"] }, casa: { iniciante: ["Side_Lateral_Raise", "Lateral_Raise_-_With_Bands"], intermediario: ["Seated_Side_Lateral_Raise", "Side_Lateral_Raise"], avancado: ["One-Arm_Incline_Lateral_Raise", "Seated_Side_Lateral_Raise"] } },
      { musculos: ["triceps"], academia: { iniciante: ["Machine_Triceps_Extension", "Dip_Machine"], intermediario: ["Dip_Machine", "Machine_Triceps_Extension"], avancado: ["Parallel_Bar_Dip", "Dips_-_Triceps_Version", "Dip_Machine"] }, casa: { iniciante: ["Bench_Dips", "Body_Tricep_Press"], intermediario: ["Body_Tricep_Press", "Bench_Dips"], avancado: ["Dips_-_Triceps_Version", "Bench_Dips"] } },
      { musculos: ["triceps"], academia: { iniciante: ["Triceps_Pushdown_-_V-Bar_Attachment", "Reverse_Grip_Triceps_Pushdown"], intermediario: ["Tricep_Dumbbell_Kickback", "Triceps_Pushdown_-_V-Bar_Attachment"], avancado: ["Decline_EZ_Bar_Triceps_Extension", "Tricep_Dumbbell_Kickback"] }, casa: { iniciante: ["Body_Tricep_Press", "Bench_Dips"], intermediario: ["Tricep_Dumbbell_Kickback", "Body_Tricep_Press"], avancado: ["Tate_Press", "Tricep_Dumbbell_Kickback"] } },
    ],
  ],
  puxar: [
    [
      { musculos: ["lats"], academia: { iniciante: ["Wide-Grip_Lat_Pulldown", "Close-Grip_Front_Lat_Pulldown"], intermediario: ["Full_Range-Of-Motion_Lat_Pulldown", "Wide-Grip_Lat_Pulldown"], avancado: ["Pullups", "Chin-Up", "Wide-Grip_Lat_Pulldown"] }, casa: { iniciante: ["Chin-Up", "Pullups"], intermediario: ["Pullups", "Chin-Up"], avancado: ["Wide-Grip_Rear_Pull-Up", "Pullups"] } },
      { musculos: ["middle back", "lats"], academia: { iniciante: ["Seated_Cable_Rows", "Leverage_Iso_Row", "Leverage_High_Row"], intermediario: ["One-Arm_Dumbbell_Row", "Seated_Cable_Rows"], avancado: ["Bent_Over_Barbell_Row", "One-Arm_Dumbbell_Row", "Seated_Cable_Rows"] }, casa: { iniciante: ["Bent_Over_Two-Dumbbell_Row", "One-Arm_Dumbbell_Row"], intermediario: ["One-Arm_Dumbbell_Row", "Bent_Over_Two-Dumbbell_Row"], avancado: ["One-Arm_Kettlebell_Row", "One-Arm_Dumbbell_Row"] } },
      { musculos: ["lats", "chest"], academia: { iniciante: ["Straight-Arm_Pulldown", "Rope_Straight-Arm_Pulldown"], intermediario: ["Rope_Straight-Arm_Pulldown", "Straight-Arm_Pulldown"], avancado: ["Kneeling_High_Pulley_Row", "Straight-Arm_Pulldown"] }, casa: { iniciante: ["Bent-Arm_Dumbbell_Pullover", "Chin-Up"], intermediario: ["Straight-Arm_Dumbbell_Pullover", "Bent-Arm_Dumbbell_Pullover"], avancado: ["V-Bar_Pullup", "Straight-Arm_Dumbbell_Pullover"] } },
      { musculos: ["traps"], academia: { iniciante: ["Cable_Shrugs", "Leverage_Shrug"], intermediario: ["Dumbbell_Shrug", "Cable_Shrugs"], avancado: ["Barbell_Shrug", "Dumbbell_Shrug"] }, casa: { iniciante: ["Dumbbell_Shrug", "Upright_Row_-_With_Bands"], intermediario: ["Standing_Dumbbell_Upright_Row", "Dumbbell_Shrug"], avancado: ["Kettlebell_Sumo_High_Pull", "Standing_Dumbbell_Upright_Row"] } },
      { musculos: ["biceps"], academia: { iniciante: ["Standing_Biceps_Cable_Curl", "Machine_Bicep_Curl"], intermediario: ["Dumbbell_Alternate_Bicep_Curl", "Standing_Biceps_Cable_Curl"], avancado: ["Barbell_Curl", "Dumbbell_Alternate_Bicep_Curl", "Hammer_Curls"] }, casa: { iniciante: ["Dumbbell_Bicep_Curl", "Seated_Dumbbell_Curl"], intermediario: ["Dumbbell_Alternate_Bicep_Curl", "Hammer_Curls"], avancado: ["Incline_Dumbbell_Curl", "Dumbbell_Alternate_Bicep_Curl"] } },
      { musculos: ["biceps"], academia: { iniciante: ["Cable_Hammer_Curls_-_Rope_Attachment", "Hammer_Curls"], intermediario: ["Hammer_Curls", "Cable_Hammer_Curls_-_Rope_Attachment"], avancado: ["Cross_Body_Hammer_Curl", "Hammer_Curls"] }, casa: { iniciante: ["Hammer_Curls", "Alternate_Hammer_Curl"], intermediario: ["Alternate_Hammer_Curl", "Hammer_Curls"], avancado: ["Cross_Body_Hammer_Curl", "Alternate_Hammer_Curl"] } },
    ],
    [
      { musculos: ["lats"], academia: { iniciante: ["Close-Grip_Front_Lat_Pulldown", "V-Bar_Pulldown"], intermediario: ["V-Bar_Pulldown", "Close-Grip_Front_Lat_Pulldown"], avancado: ["V-Bar_Pullup", "Close-Grip_Front_Lat_Pulldown"] }, casa: { iniciante: ["V-Bar_Pullup", "Chin-Up"], intermediario: ["V-Bar_Pullup", "Chin-Up"], avancado: ["Chin-Up", "V-Bar_Pullup"] } },
      { musculos: ["middle back", "lats"], academia: { iniciante: ["Leverage_High_Row", "Seated_Cable_Rows"], intermediario: ["T-Bar_Row_with_Handle", "Leverage_High_Row"], avancado: ["Bent_Over_Two-Arm_Long_Bar_Row", "T-Bar_Row_with_Handle", "Leverage_High_Row"] }, casa: { iniciante: ["Dumbbell_Incline_Row", "Bent_Over_Two-Dumbbell_Row_With_Palms_In"], intermediario: ["Bent_Over_Two-Dumbbell_Row_With_Palms_In", "Dumbbell_Incline_Row"], avancado: ["Two-Arm_Kettlebell_Row", "Bent_Over_Two-Dumbbell_Row_With_Palms_In"] } },
      { musculos: ["middle back", "lats"], academia: { iniciante: ["Leverage_Iso_Row", "One-Arm_Dumbbell_Row"], intermediario: ["One-Arm_Dumbbell_Row", "Leverage_Iso_Row"], avancado: ["One-Arm_Long_Bar_Row", "One-Arm_Dumbbell_Row"] }, casa: { iniciante: ["One-Arm_Dumbbell_Row", "Dumbbell_Incline_Row"], intermediario: ["Alternating_Kettlebell_Row", "One-Arm_Dumbbell_Row"], avancado: ["One-Arm_Kettlebell_Row", "Alternating_Kettlebell_Row"] } },
      { musculos: ["shoulders"], academia: { iniciante: ["Cable_Rear_Delt_Fly", "Bent_Over_Low-Pulley_Side_Lateral"], intermediario: ["Face_Pull", "Cable_Rear_Delt_Fly"], avancado: ["Reverse_Flyes", "Face_Pull"] }, casa: { iniciante: ["Back_Flyes_-_With_Bands", "Reverse_Flyes"], intermediario: ["Reverse_Flyes", "Back_Flyes_-_With_Bands"], avancado: ["Bent_Over_Dumbbell_Rear_Delt_Raise_With_Head_On_Bench", "Reverse_Flyes"] } },
      { musculos: ["biceps"], academia: { iniciante: ["Machine_Preacher_Curls", "Cable_Preacher_Curl"], intermediario: ["One_Arm_Dumbbell_Preacher_Curl", "Machine_Preacher_Curls"], avancado: ["Preacher_Curl", "One_Arm_Dumbbell_Preacher_Curl"] }, casa: { iniciante: ["Concentration_Curls", "Seated_Dumbbell_Curl"], intermediario: ["One_Arm_Dumbbell_Preacher_Curl", "Concentration_Curls"], avancado: ["Two-Arm_Dumbbell_Preacher_Curl", "One_Arm_Dumbbell_Preacher_Curl"] } },
      { musculos: ["forearms"], academia: { iniciante: ["Cable_Wrist_Curl", "Palms-Up_Dumbbell_Wrist_Curl_Over_A_Bench"], intermediario: ["Palms-Up_Dumbbell_Wrist_Curl_Over_A_Bench", "Cable_Wrist_Curl"], avancado: ["Finger_Curls", "Palms-Up_Dumbbell_Wrist_Curl_Over_A_Bench"] }, casa: { iniciante: ["Seated_Dumbbell_Palms-Up_Wrist_Curl", "Palms-Up_Dumbbell_Wrist_Curl_Over_A_Bench"], intermediario: ["Palms-Up_Dumbbell_Wrist_Curl_Over_A_Bench", "Seated_Dumbbell_Palms-Up_Wrist_Curl"], avancado: ["Seated_One-Arm_Dumbbell_Palms-Up_Wrist_Curl", "Palms-Up_Dumbbell_Wrist_Curl_Over_A_Bench"] } },
    ],
  ],
};

export function divisaoParaDias(diasPorSemana: 3 | 4 | 5 | 6): DiaTreino[] {
  if (diasPorSemana === 3) {
    return [
      { tipo: "peito", variante: 0, baseName: "Peito e Tríceps", grupoMuscular: "Peito" },
      { tipo: "costas", variante: 0, baseName: "Costas e Bíceps", grupoMuscular: "Costas" },
      { tipo: "pernas", variante: 0, baseName: "Pernas", grupoMuscular: "Pernas" },
    ];
  }
  if (diasPorSemana === 4) {
    return [
      { tipo: "superiores", variante: 0, baseName: "Superiores A", grupoMuscular: "Superiores" },
      { tipo: "inferiores", variante: 0, baseName: "Inferiores A", grupoMuscular: "Inferiores" },
      { tipo: "superiores", variante: 1, baseName: "Superiores B", grupoMuscular: "Superiores" },
      { tipo: "inferiores", variante: 1, baseName: "Inferiores B", grupoMuscular: "Inferiores" },
    ];
  }
  if (diasPorSemana === 5) {
    return [
      { tipo: "empurrar", variante: 0, baseName: "Empurrar", grupoMuscular: "Peito / Ombros / Tríceps" },
      { tipo: "puxar", variante: 0, baseName: "Puxar", grupoMuscular: "Costas / Bíceps" },
      { tipo: "pernas", variante: 0, baseName: "Pernas", grupoMuscular: "Pernas" },
      { tipo: "superiores", variante: 1, baseName: "Superiores", grupoMuscular: "Superiores" },
      { tipo: "inferiores", variante: 1, baseName: "Inferiores", grupoMuscular: "Inferiores" },
    ];
  }
  return [
    { tipo: "empurrar", variante: 0, baseName: "Empurrar A", grupoMuscular: "Peito / Ombros / Tríceps" },
    { tipo: "puxar", variante: 0, baseName: "Puxar A", grupoMuscular: "Costas / Bíceps" },
    { tipo: "pernas", variante: 0, baseName: "Pernas A", grupoMuscular: "Pernas" },
    { tipo: "empurrar", variante: 1, baseName: "Empurrar B", grupoMuscular: "Peito / Ombros / Tríceps" },
    { tipo: "puxar", variante: 1, baseName: "Puxar B", grupoMuscular: "Costas / Bíceps" },
    { tipo: "pernas", variante: 1, baseName: "Pernas B", grupoMuscular: "Pernas" },
  ];
}

export function ordenarCandidatos(lista: ExerciseItem[], variante: number): ExerciseItem[] {
  const copia = [...lista];
  copia.sort((a, b) => {
    const nivelDiff = (NIVEL_RANK[a.level] ?? 1) - (NIVEL_RANK[b.level] ?? 1);
    if (nivelDiff !== 0) return nivelDiff;
    const chaveA = `${a.id}-${variante}`;
    const chaveB = `${b.id}-${variante}`;
    return chaveA.localeCompare(chaveB);
  });
  return copia;
}

export function passaLimitacoes(ex: ExerciseItem, limitacoes: LimitacaoId[]): boolean {
  const nomeLower = (ex.name || "").toLowerCase();
  const musculos = (ex.primaryMuscles || []).map((m) => m.toLowerCase());

  for (const id of limitacoes) {
    const regra = LIMITACOES[id];
    if (!regra) continue;
    if (regra.excluirMusculos.some((m) => musculos.includes(m.toLowerCase()))) {
      return false;
    }
    if (regra.excluirNomeContem.some((termo) => nomeLower.includes(termo.toLowerCase()))) {
      return false;
    }
  }
  return true;
}

function normalizarGrupoMuscular(grupo: string): GrupoMuscularFicha {
  const texto = (grupo || "").toLowerCase();
  if (texto.includes("peito")) return "Peito";
  if (texto.includes("costas") || texto.includes("puxar")) return "Costas";
  if (texto.includes("perna") || texto.includes("inferior")) return "Pernas";
  if (texto.includes("tríceps") || texto.includes("triceps")) return "Tríceps";
  if (texto.includes("bíceps") || texto.includes("biceps")) return "Bíceps";
  if (texto.includes("ombro")) return "Ombros";
  return "Peito";
}

export function filtrarExerciciosValidos(todos: ExerciseItem[]): {
  validos: ExerciseItem[];
  stats: EstatisticasBase;
} {
  let ignoradosSemMusculo = 0;
  let ignoradosSemEquipamento = 0;
  let ignoradosCategoria = 0;

  const validos = todos.filter((ex) => {
    if (!ex.primaryMuscles || ex.primaryMuscles.length === 0) {
      ignoradosSemMusculo++;
      return false;
    }
    if (!ex.equipment) {
      ignoradosSemEquipamento++;
      return false;
    }
    if (ex.category && ex.category !== "strength") {
      ignoradosCategoria++;
      return false;
    }
    return true;
  });

  const stats: EstatisticasBase = {
    total: todos.length,
    validos: validos.length,
    ignoradosSemMusculo,
    ignoradosSemEquipamento,
    ignoradosCategoria,
  };

  return { validos, stats };
}

/**
 * O exercício pode entrar no local escolhido?
 * Casa: só halteres, peso do corpo, elástico e kettlebell.
 * Academia: nunca bola suíça, elástico, medicine ball, foam roll ou
 * exercício de equilíbrio — em academia completa, quem treina usa
 * máquina, cabo, barra e halteres.
 */
function equipamentoPermitidoNoLocal(ex: ExerciseItem, local: LocalTreino): boolean {
  const equipamento = (ex.equipment || "").toLowerCase();
  if (local === "casa") {
    return EQUIPAMENTOS_CASA.includes(equipamento);
  }
  if (["exercise ball", "bands", "medicine ball", "foam roll"].includes(equipamento)) {
    return false;
  }
  const nome = (ex.name || "").toLowerCase();
  if (nome.includes("balance") || nome.includes("bosu") || nome.includes(" band") || nome.startsWith("band ")) {
    return false;
  }
  return true;
}

/**
 * Ordem de preferência de equipamento na seleção reserva, por local e nível:
 * iniciante prefere guiado, avançado prefere livre.
 */
function prioridadeEquipamento(equipamento: string, perfil: PerfilGerador): number {
  const ordemAcademia: Record<Nivel, string[]> = {
    iniciante: ["machine", "cable", "body only", "dumbbell", "e-z curl bar", "barbell", "other"],
    intermediario: ["dumbbell", "machine", "cable", "barbell", "body only", "e-z curl bar", "other"],
    avancado: ["barbell", "dumbbell", "body only", "e-z curl bar", "cable", "machine", "other"],
  };
  const ordemCasa: Record<Nivel, string[]> = {
    iniciante: ["body only", "bands", "dumbbell", "kettlebells"],
    intermediario: ["dumbbell", "body only", "kettlebells", "bands"],
    avancado: ["dumbbell", "kettlebells", "body only", "bands"],
  };
  const ordem = perfil.local === "casa" ? ordemCasa[perfil.nivel] : ordemAcademia[perfil.nivel];
  const indice = ordem.indexOf((equipamento || "").toLowerCase());
  return indice === -1 ? ordem.length : indice;
}

/**
 * Seleção reserva: quando todos os candidatos da vaga caem numa limitação
 * (ou já estão no treino), escolhe o melhor exercício do mesmo músculo,
 * respeitando local, teto de nível e limitações, sem repetir usados.
 */
function escolherReserva(
  vaga: VagaGabarito,
  perfil: PerfilGerador,
  validos: ExerciseItem[],
  usados: Set<string>
): ExerciseItem | undefined {
  const maxRank = NIVEL_MAX_RANK[perfil.nivel];
  const candidatos = validos.filter((ex) => {
    if (usados.has(ex.id)) return false;
    if (!ex.primaryMuscles.some((m) => vaga.musculos.includes(m))) return false;
    if ((NIVEL_RANK[ex.level] ?? 1) > maxRank) return false;
    if (!equipamentoPermitidoNoLocal(ex, perfil.local)) return false;
    if (!passaLimitacoes(ex, perfil.limitacoes)) return false;
    return true;
  });
  candidatos.sort((a, b) => {
    const equipDiff =
      prioridadeEquipamento(a.equipment as string, perfil) -
      prioridadeEquipamento(b.equipment as string, perfil);
    if (equipDiff !== 0) return equipDiff;
    const nivelDiff = (NIVEL_RANK[a.level] ?? 1) - (NIVEL_RANK[b.level] ?? 1);
    if (nivelDiff !== 0) return nivelDiff;
    return a.name.localeCompare(b.name);
  });
  return candidatos[0];
}

function escolherDaVaga(
  vaga: VagaGabarito,
  perfil: PerfilGerador,
  indiceDia: number,
  porId: Map<string, ExerciseItem>,
  validos: ExerciseItem[],
  usados: Set<string>
): ExerciseItem | undefined {
  let candidatos = vaga[perfil.local][perfil.nivel];
  if (vaga.abdomen && candidatos.length > 1) {
    // Rodízio do abdômen: cada dia da semana começa num ponto da lista,
    // para nunca repetir o mesmo exercício de abdômen a semana inteira.
    const giro = indiceDia % candidatos.length;
    candidatos = [...candidatos.slice(giro), ...candidatos.slice(0, giro)];
  }
  for (const id of candidatos) {
    if (usados.has(id)) continue;
    const ex = porId.get(id);
    if (!ex) continue;
    if (!equipamentoPermitidoNoLocal(ex, perfil.local)) continue;
    if (!passaLimitacoes(ex, perfil.limitacoes)) continue;
    return ex;
  }
  return escolherReserva(vaga, perfil, validos, usados);
}

export function gerarFichas(
  perfil: PerfilGerador,
  todosExercicios: ExerciseItem[]
): { fichas: FichaGerada[]; stats: EstatisticasBase; avisos: string[] } {
  const { validos, stats } = filtrarExerciciosValidos(todosExercicios);
  const porId = new Map(validos.map((ex) => [ex.id, ex]));
  const regra = REGRAS_OBJETIVO[perfil.objetivo];
  const qtdExercicios = QTD_EXERCICIOS_POR_TEMPO[perfil.tempoMin];
  const series = regra.series[perfil.nivel];
  const avisos: string[] = perfil.limitacoes.map((id) => LIMITACOES[id].aviso);
  const letras = ["A", "B", "C", "D", "E", "F"];
  const dias = divisaoParaDias(perfil.diasPorSemana);

  const fichas: FichaGerada[] = dias.map((dia, indiceDia) => {
    const usados = new Set<string>();
    const vagas = GABARITO[dia.tipo][dia.variante === 1 ? 1 : 0].slice(0, qtdExercicios);
    const exercicios: ExercicioGerado[] = [];

    for (const vaga of vagas) {
      const escolhido = escolherDaVaga(vaga, perfil, indiceDia, porId, validos, usados);
      if (!escolhido) continue;
      usados.add(escolhido.id);

      const nomePt = EXERCISE_NAME_TRANSLATIONS[escolhido.name] || escolhido.name;
      const tecnica = getTechnique(nomePt);
      exercicios.push({
        id: escolhido.id,
        nome: nomePt,
        nomeOriginal: escolhido.name,
        images: escolhido.images,
        instructions: escolhido.instructions,
        musculo: escolhido.primaryMuscles[0],
        equipamento: escolhido.equipment as string,
        series,
        repeticoes: regra.repeticoes,
        descansoSeg: regra.descansoSeg,
        descansoLabel: regra.descansoLabel,
        technique: tecnica?.technique,
        progression: tecnica?.progression,
      });
    }

    if (exercicios.length < 3) {
      avisos.push(
        "Treino " +
          letras[indiceDia] +
          " ficou com só " +
          exercicios.length +
          " exercícios com os filtros escolhidos. Ajuste o local ou as limitações para mais opções."
      );
    }

    const tempoEstimadoMin = Math.max(
      15,
      Math.round((exercicios.length * series * (regra.descansoSeg + 35)) / 60)
    );

    return {
      nome: "Treino " + letras[indiceDia] + " - " + dia.baseName,
      grupoMuscular: dia.grupoMuscular,
      descricao:
        regra.label +
        " • " +
        series +
        "x" +
        regra.repeticoes +
        " • Descanso " +
        regra.descansoLabel,
      tempoEstimadoMin,
      exercicios,
    };
  });

  return { fichas, stats, avisos };
}

function novoId(): string {
  return Math.random().toString(36).substring(2, 11) + Date.now().toString(36).slice(-4);
}

function calcularCargaSugeridaKg(pesoKg: number | undefined, equipamento: string, objetivo: Objetivo, nivel: Nivel): number {
  if (!pesoKg || pesoKg <= 0) return 0;
  const eq = equipamento.toLowerCase();
  if (eq.includes("peso do corpo") || eq.includes("body weight") || eq.includes("bodyweight") || eq.includes("body only")) return 0;

  const fatorBase =
    nivel === "iniciante" ? 0.22 :
    nivel === "intermediario" ? 0.35 : 0.48;

  const fatorObjetivo =
    objetivo === "forca" ? 1.15 :
    objetivo === "definicao" ? 0.85 : 1.0;

  const fatorEquip =
    eq.includes("barra") || eq.includes("barbell") ? 1.0 :
    eq.includes("halter") || eq.includes("dumbbell") ? 0.45 :
    eq.includes("maquina") || eq.includes("máquina") || eq.includes("machine") || eq.includes("polia") || eq.includes("cable") ? 0.65 : 0.5;

  const bruto = pesoKg * fatorBase * fatorObjetivo * fatorEquip;
  const arredondado = Math.round(bruto / 2.5) * 2.5;
  return Math.max(2.5, arredondado);
}

export function converterParaFichas(
  fichas: FichaGerada[],
  contexto?: { pesoKg?: number; objetivo: Objetivo; nivel: Nivel }
): FichaStorage[] {
  return fichas.map((f) => ({
    id: novoId(),
    nome: f.nome,
    grupoMuscular: normalizarGrupoMuscular(f.grupoMuscular),
    criadoEm: new Date(),
    exercicios: f.exercicios.map((ex) => {
      const repsMin = parseInt(ex.repeticoes.split("-")[0], 10) || 10;
      const cargaSugerida = contexto
        ? calcularCargaSugeridaKg(contexto.pesoKg, ex.equipamento, contexto.objetivo, contexto.nivel)
        : 0;
      return {
        id: ex.id,
        nome: ex.nome,
        seriesPlanejadas: ex.series,
        technique: ex.technique,
        progression: ex.progression,
        images: ex.images,
        instructions: ex.instructions,
        series: Array.from({ length: ex.series }, () => ({
          id: novoId(),
          carga: cargaSugerida,
          repeticoes: repsMin,
          concluida: false,
        })),
      };
    }),
  }));
}
