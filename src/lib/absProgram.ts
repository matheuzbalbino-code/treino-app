// Programa de abdômen e core em 3 fases.
// ADAPTAÇÃO: séries, repetições, tempos e descansos são adaptação — o app de
// referência não expôs o programa semana a semana em texto legível. A técnica
// e a progressão de cada exercício são verbatim do TECHNIQUE_MAP
// (src/lib/technique.ts) e aparecem na tela via getTechnique() no componente
// BlocoAbdominalCardio.

export interface ExercicioAbdominal {
  nome: string;
  series: number;
  reps: string;
  descansoSeg: number; // 0 = sem descanso (circuito: vá direto ao próximo exercício)
}

export interface FaseAbdominal {
  id: string;
  nome: string;
  semanas: string;
  desc: string;
  exercicios: ExercicioAbdominal[];
}

export const PROGRAMA_ABDOMINAL: FaseAbdominal[] = [
  {
    id: "ativacao",
    nome: "Fase 1 — Ativação",
    semanas: "Semanas 1–4",
    desc: "Contraia o abdômen com controle antes de buscar volume. Movimento lento, lombar sempre apoiada no chão.",
    exercicios: [
      { nome: "Prancha", series: 3, reps: "30 s", descansoSeg: 30 },
      { nome: "Abdominal Supra", series: 3, reps: "12", descansoSeg: 30 },
      { nome: "Elevação de Pernas", series: 3, reps: "10", descansoSeg: 30 },
      { nome: "Prancha Lateral", series: 2, reps: "20 s cada lado", descansoSeg: 30 },
    ],
  },
  {
    id: "volume",
    nome: "Fase 2 — Volume",
    semanas: "Semanas 5–8",
    desc: "Mais volume e mais tempo sob tensão. Aumente as repetições antes de avançar de fase.",
    exercicios: [
      { nome: "Abdominal Bicicleta", series: 3, reps: "12 cada lado", descansoSeg: 30 },
      { nome: "Crunch com Plaquinha", series: 3, reps: "12", descansoSeg: 30 },
      { nome: "Elevação de Joelhos", series: 3, reps: "12", descansoSeg: 30 },
      { nome: "Hollow Body Hold", series: 3, reps: "20 s", descansoSeg: 30 },
    ],
  },
  {
    id: "circuito",
    nome: "Fase 3 — Circuito",
    semanas: "Semanas 9–12",
    desc: "Os 4 exercícios em sequência, sem descanso entre eles. Descanse 60 s ao fim de cada volta e repita o circuito 3 vezes.",
    exercicios: [
      { nome: "Roda Abdominal", series: 3, reps: "8", descansoSeg: 0 },
      { nome: "Hollow Rock", series: 3, reps: "20 s", descansoSeg: 0 },
      { nome: "V-Sit", series: 3, reps: "20 s", descansoSeg: 0 },
      { nome: "Elevação de Pernas Suspensa", series: 3, reps: "8", descansoSeg: 0 },
    ],
  },
];