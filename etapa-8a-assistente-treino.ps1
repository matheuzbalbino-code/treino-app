$p = "src/lib/workoutGenerator.ts"
$d = Split-Path $p -Parent; if (-not (Test-Path$d)) { New-Item -ItemType Directory -Path $d -Force \vert{} Out-Null }$c = @'
import type { ExerciseItem } from "./exercises";
import { EXERCISE_NAME_TRANSLATIONS, normalizeExerciseKey } from "./exercises";
import { getTechnique } from "./technique";
import type { FichaStorage, FichaTreino } from "../types";

export type Objetivo = "hipertrofia" | "definicao" | "forca" | "condicionamento";
export type Nivel = "iniciante" | "intermediario" | "avancado";
export type LocalTreino = "academia" | "casa";
export type TempoTreino = 30 | 45 | 60;
export type LimitacaoId = "joelho" | "ombro" | "lombar" | "punho";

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

export const QTD_EXERCICIOS_POR_TEMPO: Record<TempoTreino, number> = { 30: 4, 45: 5, 60: 6 };

export const OBJETIVOS_OPCOES: { id: Objetivo; label: string; descricao: string }[] = [
  { id: "hipertrofia", label: "Ganho de massa", descricao: "Músculos maiores com cargas progressivas." },
  { id: "definicao", label: "Perda de peso", descricao: "Queimar gordura mantendo a massa magra." },
  { id: "forca", label: "Força", descricao: "Cargas altas e poucas repetições." },
  { id: "condicionamento", label: "Condicionamento", descricao: "Resistência e ritmo em circuito." },
];

export const DIAS_OPCOES: { dias: 3 | 4 | 5 | 6; label: string; divisao: string }[] = [
  { dias: 3, label: "3x por semana", divisao: "ABC — Peito / Costas / Pernas" },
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

export interface RegraLimitacao {
  label: string;
  excluirMusculos: string[];
  excluirNomeContem: string[];
  aviso: string;
}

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
    excluirNomeCont
