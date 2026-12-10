import { useState, useEffect } from "react";
import type {
  FichaStorage,
  Exercicio,
  Series,
  FichaTreino,
  HistoricoSession,
  RegistroPeso,
} from "./types";
import { DADOS_PADRAO } from "./lib/nutrition";
import type { DadosUsuario } from "./lib/nutrition";

export { FICAS_INICIAIS } from "./types";
export type { FichaStorage, Exercicio, Series, FichaTreino, HistoricoSession };

// Chaves do localStorage
const CHAVE_FAVORITAS = "treino_fichas";
const CHAVE_HISTORICO = "treino_historico";
const CHAVE_PESOS = "irontrack_pesos";
const CHAVE_PESO_INICIAL = "irontrack_peso_inicial";
const CHAVE_DADOS_USUARIO = "irontrack_dados_usuario";

// Hook para gerenciar Fichas no localStorage
export const useStorageFichas = () => {
  const [fichas, setFichasState] = useState<FichaStorage[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const item = localStorage.getItem(CHAVE_FAVORITAS);
      if (!item) {
        // Importar FICAS_INICIAIS dinamicamente ou usar direto
        return [];
      }
      return JSON.parse(item);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const item = localStorage.getItem(CHAVE_FAVORITAS);
      if (item) {
        setFichasState(JSON.parse(item));
      } else {
        // Carregar iniciais se vazio
        import("./types").then(({ FICAS_INICIAIS }) => {
          setFichasState(FICAS_INICIAIS);
          localStorage.setItem(CHAVE_FAVORITAS, JSON.stringify(FICAS_INICIAIS));
        });
      }
    } catch {
      import("./types").then(({ FICAS_INICIAIS }) => {
        setFichasState(FICAS_INICIAIS);
      });
    }
  }, []);

  const setFichas = (novasFichas: FichaStorage[]) => {
    setFichasState(novasFichas);
    if (typeof window !== "undefined") {
      localStorage.setItem(CHAVE_FAVORITAS, JSON.stringify(novasFichas));
    }
  };

  const addFicha = (ficha: FichaStorage) => {
    const atualizadas = [...fichas, ficha];
    setFichas(atualizadas);
  };

  const removeFicha = (id: string) => {
    const atualizadas = fichas.filter((f) => f.id !== id);
    setFichas(atualizadas);
  };

  const getFicha = (id: string) => fichas.find((f) => f.id === id);

  return {
    fichas,
    setFichas,
    addFicha,
    removeFicha,
    getFicha,
  };
};

// Hook para gerenciar HistÃ³rico no localStorage
export const useStorageHistorico = () => {
  const [historico, setHistoricoState] = useState<HistoricoSession[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const item = localStorage.getItem(CHAVE_HISTORICO);
      return item ? JSON.parse(item) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const item = localStorage.getItem(CHAVE_HISTORICO);
      if (item) {
        setHistoricoState(JSON.parse(item));
      }
    } catch {
      // ignore
    }
  }, []);

  const setHistorico = (novoHistorico: HistoricoSession[]) => {
    setHistoricoState(novoHistorico);
    if (typeof window !== "undefined") {
      localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(novoHistorico));
    }
  };

  const addSession = (session: HistoricoSession) => {
    const atualizadas = [session, ...historico];
    setHistorico(atualizadas);
  };

  const removeSession = (id: string) => {
    const atualizadas = historico.filter((s) => s.id !== id);
    setHistorico(atualizadas);
  };

  return {
    historico,
    setHistorico,
    addSession,
    removeSession,
  };
};

export const useStoragePesos = () => {
  const [pesos, setPesosState] = useState<RegistroPeso[]>(() => carregarPesos());

  useEffect(() => {
    setPesosState(carregarPesos());
  }, []);

  const setPesos = (novosPesos: RegistroPeso[]) => {
    setPesosState(novosPesos);
    salvarPesos(novosPesos);
  };

  const addPeso = (registro: RegistroPeso) => {
    const atualizados = [...pesos, registro];
    setPesos(atualizados);
  };

  const removePeso = (id: string) => {
    const atualizados = pesos.filter((p) => p.id !== id);
    setPesos(atualizados);
  };

  return {
    pesos,
    setPesos,
    addPeso,
    removePeso,
  };
};

export const carregarPesos = (): RegistroPeso[] => {
  if (typeof window === "undefined") return [];
  try {
    const item = localStorage.getItem(CHAVE_PESOS);
    return item ? JSON.parse(item) : [];
  } catch {
    return [];
  }
};

export const salvarPesos = (pesos: RegistroPeso[]): void => {
  if (typeof window !== "undefined") {
    localStorage.setItem(CHAVE_PESOS, JSON.stringify(pesos));
  }
};

export const carregarPesoInicial = (): number | null => {
  if (typeof window === "undefined") return null;
  try {
    const item = localStorage.getItem(CHAVE_PESO_INICIAL);
    if (!item) return null;
    const n = parseFloat(item);
    return Number.isNaN(n) ? null : n;
  } catch {
    return null;
  }
};

export const salvarPesoInicial = (peso: number | null): void => {
  if (typeof window === "undefined") return;
  if (peso === null) {
    localStorage.removeItem(CHAVE_PESO_INICIAL);
  } else {
    localStorage.setItem(CHAVE_PESO_INICIAL, String(peso));
  }
};

// FunÃ§Ãµes utilitÃ¡rias directas (para uso sem hooks)
export const carregarFichas = (): FichaStorage[] => {
  if (typeof window === "undefined") return [];
  try {
    const item = localStorage.getItem(CHAVE_FAVORITAS);
    return item ? JSON.parse(item) : [];
  } catch {
    return [];
  }
};

export const salvarFichas = (fichas: FichaStorage[]): void => {
  if (typeof window !== "undefined") {
    localStorage.setItem(CHAVE_FAVORITAS, JSON.stringify(fichas));
  }
};

export const carregarHistorico = (): HistoricoSession[] => {
  if (typeof window === "undefined") return [];
  try {
    const item = localStorage.getItem(CHAVE_HISTORICO);
    return item ? JSON.parse(item) : [];
  } catch {
    return [];
  }
};

export const salvarHistorico = (historico: HistoricoSession[]): void => {
  if (typeof window !== "undefined") {
    localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(historico));
  }
};

// FunÃ§Ãµes de cÃ¡lculo
export const calculaVolumeTotal = (exercicios: Exercicio[]): number => {
  let total = 0;
  for (const exercicio of exercicios) {
    for (const serie of exercicio.series) {
      if (serie.concluida && serie.carga > 0 && serie.repeticoes > 0) {
        total += serie.carga * serie.repeticoes;
      }
    }
  }
  return total;
};

export const calculaSeriesConcluidas = (items: Exercicio[] | Series[]): number => {
  let count = 0;
  for (const item of items) {
    if ("series" in item) {
      for (const serie of item.series) {
        if (serie.concluida) count++;
      }
    } else {
      if (item.concluida) count++;
    }
  }
  return count;
};

export const gerarId = (): string => {
  return Math.random().toString(36).substring(2, 11);
};

export const formatarData = (data: Date | string): string => {
  const d = new Date(data);
  return isNaN(d.getTime()) ? "" : d.toLocaleDateString("pt-BR");
};
export const carregarDadosUsuario = (): DadosUsuario => {
  if (typeof window === "undefined") return DADOS_PADRAO;
  try {
    const item = localStorage.getItem(CHAVE_DADOS_USUARIO);
    if (!item) return DADOS_PADRAO;
    const parsed = JSON.parse(item) as Partial<DadosUsuario>;
    return { ...DADOS_PADRAO, ...parsed };
  } catch {
    return DADOS_PADRAO;
  }
};

export const salvarDadosUsuario = (dados: DadosUsuario): void => {
  if (typeof window !== "undefined") {
    localStorage.setItem(CHAVE_DADOS_USUARIO, JSON.stringify(dados));
  }
};

export const useStorageDadosUsuario = () => {
  const [dados, setDadosState] = useState<DadosUsuario>(() => carregarDadosUsuario());

  useEffect(() => {
    setDadosState(carregarDadosUsuario());
  }, []);

  const setDados = (novosDados: DadosUsuario) => {
    setDadosState(novosDados);
    salvarDadosUsuario(novosDados);
  };

  return { dados, setDados };
};