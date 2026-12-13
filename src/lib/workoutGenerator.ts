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

export function gerarFichas(
  perfil: PerfilGerador,
  todosExercicios: ExerciseItem[]
): { fichas: FichaGerada[]; stats: EstatisticasBase; avisos: string[] } {
  const { validos, stats } = filtrarExerciciosValidos(todosExercicios);
  const regra = REGRAS_OBJETIVO[perfil.objetivo];
  const qtdExercicios = QTD_EXERCICIOS_POR_TEMPO[perfil.tempoMin];
  const maxRank = NIVEL_MAX_RANK[perfil.nivel];
  const series = regra.series[perfil.nivel];
  const avisos: string[] = perfil.limitacoes.map((id) => LIMITACOES[id].aviso);
  const letras = ["A", "B", "C", "D", "E", "F"];
  const dias = divisaoParaDias(perfil.diasPorSemana);

  const fichas: FichaGerada[] = dias.map((dia, indiceDia) => {
    const usados = new Set<string>();
    const slots = SLOTS_POR_TIPO[dia.tipo].slice(0, qtdExercicios);
    const exercicios: ExercicioGerado[] = [];

    for (const slot of slots) {
      const candidatos = ordenarCandidatos(
        validos.filter((ex) => {
          if (!ex.primaryMuscles.some((m) => slot.includes(m))) return false;
          if ((NIVEL_RANK[ex.level] ?? 1) > maxRank) return false;
          if (perfil.local === "casa" && !EQUIPAMENTOS_CASA.includes(ex.equipment as string)) return false;
          if (!passaLimitacoes(ex, perfil.limitacoes)) return false;
          return true;
        }),
        dia.variante
      );

      const escolhido = candidatos.find((c) => !usados.has(c.id));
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