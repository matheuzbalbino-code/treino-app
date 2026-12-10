export type NivelAtividade = "sedentario" | "moderado" | "ativo" | "muito_ativo";

export interface DadosUsuario {
  pesoAtual: number;
  pesoMeta: number;
  alturaCm: number | null;
  deficitDiario: number;
  nivelAtividade: NivelAtividade;
}

export const DADOS_PADRAO: DadosUsuario = {
  pesoAtual: 80,
  pesoMeta: 75,
  alturaCm: 175,
  deficitDiario: 500,
  nivelAtividade: "moderado",
};

export const NIVEIS_ATIVIDADE: {
  key: NivelAtividade;
  label: string;
  desc: string;
  fator: number;
}[] = [
  { key: "sedentario", label: "Sedentário", desc: "Pouco exercício", fator: 27 },
  { key: "moderado", label: "Moderado", desc: "4x/semana", fator: 33 },
  { key: "ativo", label: "Ativo", desc: "5–6x/semana", fator: 38 },
  { key: "muito_ativo", label: "Muito ativo", desc: "6–7x/semana + trabalho físico", fator: 42 },
];

export function calcularTDEE(pesoKg: number, nivel: NivelAtividade): number {
  const fator = NIVEIS_ATIVIDADE.find((n) => n.key === nivel)?.fator ?? 33;
  return Math.round(pesoKg * fator);
}

export function calcularMetaDiaria(tdee: number, deficit: number): number {
  return Math.max(1200, tdee - deficit);
}

export function calcularProteinaDiaria(pesoKg: number): number {
  return Math.round(pesoKg * 2);
}

export function calcularAguaDiariaMl(pesoKg: number): number {
  return Math.round(pesoKg * 35);
}

export function formatarLitros(ml: number): string {
  return (ml / 1000).toFixed(1).replace(".", ",") + " L";
}

export function calcularDiasParaMeta(
  pesoAtual: number,
  pesoMeta: number,
  deficit: number
): number {
  return Math.round((Math.max(0, pesoAtual - pesoMeta) * 7700) / Math.max(1, deficit));
}

export function calcularPerdaKgEmDias(deficit: number, dias: number): number {
  return (deficit * dias) / 7700;
}

export function calcularPesoEstimado(
  pesoAtual: number,
  deficit: number,
  dias: number
): number {
  return pesoAtual - calcularPerdaKgEmDias(deficit, dias);
}

export type ImpactoRefeicao = "positivo" | "neutro" | "negativo";

export function classificarImpactoRefeicao(
  kcalRefeicao: number,
  metaDiaria: number
): { impacto: ImpactoRefeicao; percentual: number; mensagem: string } {
  const percentual = metaDiaria > 0 ? Math.round((kcalRefeicao / metaDiaria) * 100) : 0;
  if (percentual <= 15) {
    return {
      impacto: "positivo",
      percentual,
      mensagem: "Cabe fácil no seu dia. Pode comer tranquilo.",
    };
  }
  if (percentual <= 30) {
    return {
      impacto: "neutro",
      percentual,
      mensagem: "Cabe no dia, mas compense cortando um carboidrato na próxima refeição.",
    };
  }
  return {
    impacto: "negativo",
    percentual,
    mensagem:
      "É uma parte grande da sua meta diária. Se comer, faça ser a refeição principal do dia e compense nas outras.",
  };
}