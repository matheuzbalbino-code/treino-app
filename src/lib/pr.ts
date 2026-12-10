import type { Exercicio, HistoricoSession, Series } from "../types";

export interface MelhorExercicio {
  exercicioId: string;
  nome: string;
  cargaMax: number;
  repsNaCargaMax: number;
}

export interface PRDetalhe {
  exercicioId: string;
  exercicioNome: string;
  carga: number;
  repeticoes: number;
  tipo: "carga" | "repeticoes";
}

export function melhorDeSeries(
  exercicioId: string,
  nome: string,
  series: Series[]
): MelhorExercicio | null {
  let melhor: MelhorExercicio | null = null;
  for (const serie of series) {
    if (!serie.concluida || serie.repeticoes <= 0) continue;
    if (
      !melhor ||
      serie.carga > melhor.cargaMax ||
      (serie.carga === melhor.cargaMax && serie.repeticoes > melhor.repsNaCargaMax)
    ) {
      melhor = { exercicioId, nome, cargaMax: serie.carga, repsNaCargaMax: serie.repeticoes };
    }
  }
  return melhor;
}

export function mesclarMelhores(
  a: MelhorExercicio | null,
  b: MelhorExercicio | null
): MelhorExercicio | null {
  if (!a) return b;
  if (!b) return a;
  if (b.cargaMax > a.cargaMax) return b;
  if (b.cargaMax === a.cargaMax && b.repsNaCargaMax > a.repsNaCargaMax) return b;
  return a;
}

export function calcularMelhores(
  historico: HistoricoSession[]
): Record<string, MelhorExercicio> {
  const mapa: Record<string, MelhorExercicio> = {};
  for (const sessao of historico) {
    for (const ex of sessao.exercicios ?? []) {
      const melhor = melhorDeSeries(ex.id, ex.nome, ex.series ?? []);
      if (melhor) {
        mapa[ex.id] = mesclarMelhores(mapa[ex.id] ?? null, melhor) as MelhorExercicio;
      }
    }
  }
  return mapa;
}

export function melhorEmExercicios(
  exercicioId: string,
  nome: string,
  exercicios: Exercicio[]
): MelhorExercicio | null {
  let melhor: MelhorExercicio | null = null;
  for (const ex of exercicios) {
    if (ex.id !== exercicioId && ex.nome !== nome) continue;
    melhor = mesclarMelhores(melhor, melhorDeSeries(ex.id, ex.nome, ex.series ?? []));
  }
  return melhor;
}

export function melhorDoExercicio(
  melhores: Record<string, MelhorExercicio>,
  exercicio: { id: string; nome: string }
): MelhorExercicio | null {
  if (melhores[exercicio.id]) return melhores[exercicio.id];
  const porNome = Object.values(melhores).find((m) => m.nome === exercicio.nome);
  return porNome ?? null;
}

export function ehRecorde(
  serie: Series,
  melhorAnterior: MelhorExercicio | null
): "carga" | "repeticoes" | null {
  if (!serie.concluida || serie.repeticoes <= 0) return null;
  if (!melhorAnterior) return null;
  if (serie.carga > melhorAnterior.cargaMax && serie.carga > 0) return "carga";
  if (serie.carga === melhorAnterior.cargaMax && serie.repeticoes > melhorAnterior.repsNaCargaMax) {
    return "repeticoes";
  }
  return null;
}

export function marcarSessoesComPR(
  historico: HistoricoSession[]
): Map<string, PRDetalhe[]> {
  const ordenadas = [...historico].sort(
    (a, b) => new Date(a.dataConclusao).getTime() - new Date(b.dataConclusao).getTime()
  );
  const melhores: Record<string, MelhorExercicio> = {};
  const resultado = new Map<string, PRDetalhe[]>();

  for (const sessao of ordenadas) {
    const prs: PRDetalhe[] = [];
    for (const ex of sessao.exercicios ?? []) {
      for (const serie of ex.series ?? []) {
        if (!serie.concluida) continue;
        const anterior = melhores[ex.id] ?? null;
        const tipo = ehRecorde(serie, anterior);
        if (tipo) {
          const detalhe: PRDetalhe = {
            exercicioId: ex.id,
            exercicioNome: ex.nome,
            carga: serie.carga,
            repeticoes: serie.repeticoes,
            tipo,
          };
          const existente = prs.find((p) => p.exercicioId === ex.id);
          if (!existente) {
            prs.push(detalhe);
          } else if (
            serie.carga > existente.carga ||
            (serie.carga === existente.carga && serie.repeticoes > existente.repeticoes)
          ) {
            Object.assign(existente, detalhe);
          }
        }
        const melhorSerie = melhorDeSeries(ex.id, ex.nome, [serie]);
        if (melhorSerie) {
          melhores[ex.id] = mesclarMelhores(melhores[ex.id] ?? null, melhorSerie) as MelhorExercicio;
        }
      }
    }
    if (prs.length > 0) resultado.set(sessao.id, prs);
  }

  return resultado;
}