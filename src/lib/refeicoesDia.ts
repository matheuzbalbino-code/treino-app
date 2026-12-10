import { useState, useEffect } from "react";

import { hojeISO } from "./checklist";

export interface RefeicaoConsumida {
  id: string;
  categoriaId: string;
  nome: string;
  kcal: number;
  proteina: number;
  carbo: number;
}

export type RefeicoesDiaRegistro = Record<string, RefeicaoConsumida[]>;

export const CHAVE_REFEICOES_DIA = "irontrack_refeicoes_dia";

export function carregarTodasRefeicoesDia(): RefeicoesDiaRegistro {
  if (typeof window === "undefined") return {};
  try {
    const item = localStorage.getItem(CHAVE_REFEICOES_DIA);
    if (!item) return {};
    const parsed = JSON.parse(item) as RefeicoesDiaRegistro;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function salvarTodasRefeicoesDia(registro: RefeicoesDiaRegistro): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(CHAVE_REFEICOES_DIA, JSON.stringify(registro));
  }
}

export function carregarRefeicoesDia(dataISO: string): RefeicaoConsumida[] {
  return carregarTodasRefeicoesDia()[dataISO] ?? [];
}

export function somarDia(
  lista: RefeicaoConsumida[]
): { kcal: number; proteina: number; carbo: number } {
  return lista.reduce(
    (acc, r) => ({
      kcal: acc.kcal + (r.kcal || 0),
      proteina: acc.proteina + (r.proteina || 0),
      carbo: acc.carbo + (r.carbo || 0),
    }),
    { kcal: 0, proteina: 0, carbo: 0 }
  );
}

export const useRefeicoesDia = () => {
  const [todos, setTodosState] = useState<RefeicoesDiaRegistro>(() => carregarTodasRefeicoesDia());

  useEffect(() => {
    setHoje(hojeISO());
    setTodosState(carregarTodasRefeicoesDia());
  }, []);

  const [hoje, setHoje] = useState("");
  const lista = hoje ? (todos[hoje] ?? []) : [];

  const salvarLista = (novaLista: RefeicaoConsumida[]) => { if (!hoje) return novaLista;
    const novos = { ...todos, [hoje]: novaLista };
    setTodosState(novos);
    salvarTodasRefeicoesDia(novos);
    return novaLista;
  };

  const adicionar = (ref: RefeicaoConsumida) => {
    if (lista.some((r) => r.id === ref.id)) return lista;
    return salvarLista([...lista, ref]);
  };

  const remover = (id: string) => salvarLista(lista.filter((r) => r.id !== id));

  const limparDia = () => salvarLista([]);

  return {
    lista,
    adicionar,
    remover,
    limparDia,
    totais: somarDia(lista),
    todos,
  };
};