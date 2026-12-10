import { useState, useEffect } from "react";

export interface ChecklistDia {
  creatina: boolean;
  agua: boolean;
  calorias: boolean;
  caloriasAuto: boolean;
}

export type ChecklistRegistro = Record<string, ChecklistDia>;

export const CHAVE_CHECKLIST = "irontrack_checklist";

export const DIA_VAZIO: ChecklistDia = {
  creatina: false,
  agua: false,
  calorias: false,
  caloriasAuto: false,
};

export function hojeISO(): string {
  const d = new Date();
  const ano = d.getFullYear();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function paraISO(d: Date): string {
  const ano = d.getFullYear();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

export function carregarChecklistTodos(): ChecklistRegistro {
  if (typeof window === "undefined") return {};
  try {
    const item = localStorage.getItem(CHAVE_CHECKLIST);
    if (!item) return {};
    const parsed = JSON.parse(item) as Record<string, Partial<ChecklistDia>>;
    const out: ChecklistRegistro = {};
    for (const [data, dia] of Object.entries(parsed)) {
      out[data] = { ...DIA_VAZIO, ...dia };
    }
    return out;
  } catch {
    return {};
  }
}

export function salvarChecklistTodos(registro: ChecklistRegistro): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(CHAVE_CHECKLIST, JSON.stringify(registro));
  }
}

export function carregarChecklistDia(dataISO: string): ChecklistDia {
  return carregarChecklistTodos()[dataISO] ?? { ...DIA_VAZIO };
}

export function salvarChecklistDia(dataISO: string, dia: ChecklistDia): void {
  const todos = carregarChecklistTodos();
  todos[dataISO] = dia;
  salvarChecklistTodos(todos);
}

export function alternarItemChecklist(dataISO: string, item: "creatina" | "agua"): ChecklistDia {
  const dia = carregarChecklistDia(dataISO);
  const novo: ChecklistDia = { ...dia, [item]: !dia[item] };
  salvarChecklistDia(dataISO, novo);
  return novo;
}

export function sincronizarCaloriasChecklist(dataISO: string, atingiu: boolean): ChecklistDia {
  const dia = carregarChecklistDia(dataISO);
  const novo: ChecklistDia = { ...dia, calorias: atingiu, caloriasAuto: true };
  salvarChecklistDia(dataISO, novo);
  return novo;
}

export function diaCompleto(dia: ChecklistDia): boolean {
  return dia.creatina && dia.agua && dia.calorias;
}

export function calcularSequencia(registro: ChecklistRegistro): number {
  const data = new Date();
  data.setHours(0, 0, 0, 0);
  if (!diaCompleto(registro[hojeISO()] ?? DIA_VAZIO)) {
    data.setDate(data.getDate() - 1);
  }
  let seq = 0;
  for (;;) {
    const dia = registro[paraISO(data)] ?? DIA_VAZIO;
    if (!diaCompleto(dia)) break;
    seq += 1;
    data.setDate(data.getDate() - 1);
  }
  return seq;
}

export const useStorageChecklist = () => {
  const [todos, setTodosState] = useState<ChecklistRegistro>(() => carregarChecklistTodos());

  useEffect(() => {
    setHoje(hojeISO());
    setTodosState(carregarChecklistTodos());
  }, []);

  const [hoje, setHoje] = useState("");
  const diaHoje = hoje ? (todos[hoje] ?? { ...DIA_VAZIO }) : { ...DIA_VAZIO };

  const salvarDia = (dataISO: string, dia: ChecklistDia) => {
    const novos = { ...todos, [dataISO]: dia };
    setTodosState(novos);
    salvarChecklistTodos(novos);
  };

  const alternar = (item: "creatina" | "agua") => { if (!hoje) return;
    salvarDia(hoje, { ...diaHoje, [item]: !diaHoje[item] });
  };

  return {
    hoje: diaHoje,
    todos,
    alternar,
    salvarDia,
    sequencia: hoje ? calcularSequencia(todos) : 0,
  };
};