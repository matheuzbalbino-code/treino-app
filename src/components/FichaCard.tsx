import React, { useState } from "react";
import { FichaStorage } from "../types";
import { formatarData } from "../storage";
import { Info, Dumbbell, Trophy } from "lucide-react";
import { melhorDoExercicio } from "../lib/pr";
import type { MelhorExercicio } from "../lib/pr";
import { DemonstrativoModal } from "./DemonstrativoModal";

interface FichaCardProps {
  ficha: FichaStorage;
  melhores?: Record<string, MelhorExercicio>;
  onExcluir: (id: string) => void;
  onEditar: (ficha: FichaStorage) => void;
  onIniciar: (ficha: FichaStorage) => void;
}

export const FichaCard = ({
  ficha,
  melhores,
  onExcluir,
  onEditar,
  onIniciar,
}: FichaCardProps) => {
  const totalExercicios = ficha.exercicios.length;
  const [exercicioDemonstrando, setExercicioDemonstrando] = useState<string | null>(null);

  return (
    <div className="group bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-5 hover:border-[var(--accent)] transition-all flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start mb-2">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--card-border)] text-[var(--accent)] mb-2">
              {ficha.grupoMuscular}
            </span>
            <h3 className="font-bold text-lg text-[var(--foreground)]">
              {ficha.nome}
            </h3>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onExcluir(ficha.id);
            }}
            className="text-[var(--muted)] hover:text-[var(--accent)] transition-colors p-1"
            aria-label="Excluir ficha"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Lista resumida de exercÃ­cios da ficha com botÃ£o de info */}
        <div className="space-y-1.5 my-3">
          {ficha.exercicios.map((ex) => (
            <div
              key={ex.id}
              className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-[var(--background)] border border-[var(--card-border)] text-xs text-[var(--foreground)]"
            >
              <span className="font-medium truncate max-w-[200px]">{ex.nome}</span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-[var(--muted)] font-bold tabular-nums">
                  {ex.seriesPlanejadas} sÃ©ries
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setExercicioDemonstrando(ex.id || ex.nome);
                  }}
                  className="p-1 hover:text-[var(--accent)] text-[var(--muted)] transition-colors"
                  title="Ver execuÃ§Ã£o"
                >
                  <Info className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-4 text-xs text-[var(--muted)] my-2">
          <span>{totalExercicios} exercÃ­cios</span>
          <span>â€¢</span>
          <span>Criado em {formatarData(ficha.criadoEm)}</span>
        </div>
      </div>

      <div className="flex gap-3 mt-4 pt-4 border-t border-[var(--card-border)]">
        <button
          onClick={() => onEditar(ficha)}
          className="flex-1 rounded-xl bg-[var(--card-border)] px-4 py-2.5 text-xs font-semibold text-[var(--foreground)] hover:bg-[#262A34] transition-colors"
        >
          Editar Ficha
        </button>
        <button
          onClick={() => onIniciar(ficha)}
          className="flex-1 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-white hover:bg-[var(--accent-hover)] transition-colors flex items-center justify-center gap-2 shadow-lg shadow-red-900/20"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <polygon points="5 3 19 12 5 21 5 3" />
          </svg>
          Iniciar Treino
        </button>
      </div>

      {exercicioDemonstrando && (
        <DemonstrativoModal
          exerciseIdOrName={exercicioDemonstrando}
          isOpen={!!exercicioDemonstrando}
          onClose={() => setExercicioDemonstrando(null)}
        />
      )}
    </div>
  );
};
