export type Series = {
  id: string;
  carga: number; // em kg
  repeticoes: number;
  concluida: boolean;
};

export type Exercicio = {
  id: string;
  nome: string;
  seriesPlanejadas: number;
  technique?: string;
  progression?: string;
  series: Series[];
};

export type FichaTreino = {
  id: string;
  nome: string;
  grupoMuscular:
    | "Peito"
    | "Tríceps"
    | "Costas"
    | "Bíceps"
    | "Pernas"
    | "Ombros";
  exercicios: Exercicio[];
  criadoEm: Date;
};

export type FichaStorage = FichaTreino & {
  id: string;
};

export type HistoricoSession = {
  id: string;
  fichaId: string;
  fichaNome: string;
  dataConclusao: Date;
  volumeTotal: number;
  exercicios: Exercicio[];
};

export type RegistroPeso = {
  id: string;
  data: string;
  peso: number;
};

export const FICAS_INICIAIS: FichaStorage[] = [
  {
    id: "ficha-a",
    nome: "Treino A - Peito/Tríceps",
    grupoMuscular: "Peito",
    exercicios: [
      {
        id: "Barbell_Bench_Press_-_Medium_Grip",
        nome: "Supino Reto com Barra",
        seriesPlanejadas: 4,
        series: [
          { id: "s1", carga: 0, repeticoes: 0, concluida: false },
          { id: "s2", carga: 0, repeticoes: 0, concluida: false },
          { id: "s3", carga: 0, repeticoes: 0, concluida: false },
          { id: "s4", carga: 0, repeticoes: 0, concluida: false },
        ],
      },
      {
        id: "Triceps_Pushdown_-_Rope_Attachment",
        nome: "Tríceps Corda / Polia",
        seriesPlanejadas: 3,
        series: [
          { id: "s5", carga: 0, repeticoes: 0, concluida: false },
          { id: "s6", carga: 0, repeticoes: 0, concluida: false },
          { id: "s7", carga: 0, repeticoes: 0, concluida: false },
        ],
      },
    ],
    criadoEm: new Date(),
  },
  {
    id: "ficha-b",
    nome: "Treino B - Costas/Bíceps",
    grupoMuscular: "Costas",
    exercicios: [
      {
        id: "Bent_Over_Barbell_Row",
        nome: "Remada Curvada com Barra",
        seriesPlanejadas: 4,
        series: [
          { id: "s8", carga: 0, repeticoes: 0, concluida: false },
          { id: "s9", carga: 0, repeticoes: 0, concluida: false },
          { id: "s10", carga: 0, repeticoes: 0, concluida: false },
          { id: "s11", carga: 0, repeticoes: 0, concluida: false },
        ],
      },
      {
        id: "Dumbbell_Bicep_Curl",
        nome: "Rosca Direta com Halteres",
        seriesPlanejadas: 3,
        series: [
          { id: "s12", carga: 0, repeticoes: 0, concluida: false },
          { id: "s13", carga: 0, repeticoes: 0, concluida: false },
          { id: "s14", carga: 0, repeticoes: 0, concluida: false },
        ],
      },
    ],
    criadoEm: new Date(),
  },
  {
    id: "ficha-c",
    nome: "Treino C - Pernas/Ombros",
    grupoMuscular: "Pernas",
    exercicios: [
      {
        id: "Leg_Press",
        nome: "Leg Press 45º",
        seriesPlanejadas: 4,
        series: [
          { id: "s15", carga: 0, repeticoes: 0, concluida: false },
          { id: "s16", carga: 0, repeticoes: 0, concluida: false },
          { id: "s17", carga: 0, repeticoes: 0, concluida: false },
          { id: "s18", carga: 0, repeticoes: 0, concluida: false },
        ],
      },
      {
        id: "Cable_Seated_Lateral_Raise",
        nome: "Elevação Lateral",
        seriesPlanejadas: 3,
        series: [
          { id: "s19", carga: 0, repeticoes: 0, concluida: false },
          { id: "s20", carga: 0, repeticoes: 0, concluida: false },
          { id: "s21", carga: 0, repeticoes: 0, concluida: false },
        ],
      },
    ],
    criadoEm: new Date(),
  },
];