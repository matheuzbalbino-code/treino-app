import React, { useState, useEffect } from "react";
import { FichaStorage, gerarId } from "../storage";

interface FichaFormProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  fichaEditando?: FichaStorage;
  onSalvar: (ficha: FichaStorage) => void;
  onCancelar: () => void;
}

export const FichaForm = ({
  isOpen,
  setIsOpen,
  fichaEditando,
  onSalvar,
  onCancelar,
}: FichaFormProps) => {
  const [nome, setNome] = useState(fichaEditando?.nome || "");
  const [grupoMuscular, setGrupoMuscular] = useState<
    "Peito" | "Tríceps" | "Costas" | "Bíceps" | "Pernas" | "Ombros"
  >(fichaEditando?.grupoMuscular || "Peito");

  const [exercicios, setExercicios] = useState<
    Array<{
      nome: string;
      seriesPlanejadas: number;
    }>
  >(
    fichaEditando
      ? fichaEditando.exercicios.map((ex) => ({
          nome: ex.nome,
          seriesPlanejadas: ex.seriesPlanejadas,
        }))
      : [
          { nome: "Supino Reto com Barra", seriesPlanejadas: 4 },
          { nome: "Tríceps Corda / Polia", seriesPlanejadas: 3 },
        ]
  );

    useEffect(() => {
    if (!isOpen) return;
    if (fichaEditando) {
      setNome(fichaEditando.nome);
      setGrupoMuscular(fichaEditando.grupoMuscular);
      setExercicios(
        fichaEditando.exercicios.map((ex) => ({
          nome: ex.nome,
          seriesPlanejadas: ex.seriesPlanejadas,
        }))
      );
    } else {
      setNome("");
      setGrupoMuscular("Peito");
      setExercicios([{ nome: "", seriesPlanejadas: 3 }]);
    }
  }, [isOpen, fichaEditando?.id]);

  if (!isOpen) return null;

  const handleAdicionarExercicio = () => {
    setExercicios((prev) => [...prev, { nome: "", seriesPlanejadas: 3 }]);
  };

  const handleRemoverExercicio = (index: number) => {
    setExercicios((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (!nome.trim()) return;

    const novaFicha: FichaStorage = {
      id: fichaEditando?.id || gerarId(),
      nome: nome.trim(),
      grupoMuscular,
      exercicios: exercicios.map((ex, idx) => ({
        id: `ex-${idx}-${Date.now()}`,
        nome: ex.nome.trim() || `Exercício ${idx + 1}`,
        seriesPlanejadas: ex.seriesPlanejadas,
        series: Array.from({ length: Math.max(1, ex.seriesPlanejadas) }, (_, sIdx) => ({
          id: `s-${idx}-${sIdx}-${Date.now()}`,
          carga: 0,
          repeticoes: 0,
          concluida: false,
        })),
      })),
      criadoEm: fichaEditando ? fichaEditando.criadoEm : new Date(),
    };

    onSalvar(novaFicha);
    setIsOpen(false);
  };

  const grupos: Array<"Peito" | "Tríceps" | "Costas" | "Bíceps" | "Pernas" | "Ombros"> = [
    "Peito",
    "Costas",
    "Pernas",
    "Ombros",
    "Tríceps",
    "Bíceps",
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl w-full max-w-lg p-6 my-8">
        <h2 className="font-bold text-xl text-[var(--foreground)] mb-6">
          {fichaEditando ? "Editar Ficha de Treino" : "Nova Ficha de Treino"}
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--muted)] mb-2">
              Nome do Treino
            </label>
            <input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Treino A - Peito e Tríceps"
              className="w-full bg-[var(--background)] border border-[var(--card-border)] rounded-xl py-2.5 px-3.5 text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--muted)] mb-2">
              Grupo Muscular Principal
            </label>
            <div className="grid grid-cols-3 gap-2">
              {grupos.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGrupoMuscular(g)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                    grupoMuscular === g
                      ? "bg-[var(--accent)] border-[var(--accent)] text-white"
                      : "bg-[var(--background)] border-[var(--card-border)] text-[var(--muted)] hover:border-[var(--foreground)]"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-[var(--muted)]">
                Exercícios ({exercicios.length})
              </label>
              <button
                type="button"
                onClick={handleAdicionarExercicio}
                className="text-xs text-[var(--accent)] hover:underline font-semibold"
              >
                + Adicionar Exercício
              </button>
            </div>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {exercicios.map((ex, idx) => (
                <div
                  key={idx}
                  className="flex gap-2 items-center bg-[var(--background)] p-3 rounded-xl border border-[var(--card-border)]"
                >
                  <input
                    value={ex.nome}
                    onChange={(e) =>
                      setExercicios(
                        exercicios.map((item, i) =>
                          i === idx ? { ...item, nome: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Nome do exercício"
                    className="flex-1 bg-[var(--card)] border border-[var(--card-border)] rounded-lg py-1.5 px-3 text-sm text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  />
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-[var(--muted)]">Séries:</span>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={ex.seriesPlanejadas}
                      onChange={(e) =>
                        setExercicios(
                          exercicios.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  seriesPlanejadas: parseInt(e.target.value) || 1,
                                }
                              : item
                          )
                        )
                      }
                      className="w-14 bg-[var(--card)] border border-[var(--card-border)] rounded-lg py-1.5 px-2 text-sm text-center text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoverExercicio(idx)}
                    className="text-[var(--muted)] hover:text-red-500 p-1"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            type="button"
            onClick={onCancelar}
            className="flex-1 rounded-xl bg-[var(--card-border)] py-2.5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--card)]"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="flex-1 rounded-xl bg-[var(--accent)] py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
          >
            Salvar Ficha
          </button>
        </div>
      </div>
    </div>
  );
};