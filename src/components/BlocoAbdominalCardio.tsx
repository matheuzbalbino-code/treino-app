"use client";

import { useEffect, useState } from "react";
import { Activity, ChevronDown, Flame } from "lucide-react";
import { PROGRAMA_ABDOMINAL } from "../lib/absProgram";
import { PLANO_SEMANAL_CARDIO } from "../lib/meals";
import { getTechnique } from "../lib/technique";

function indiceHoje(): number {
  return (new Date().getDay() + 6) % 7;
}

export function BlocoAbdominalCardio() {
  const [faseAberta, setFaseAberta] = useState<number>(0);
  const [semanaAberta, setSemanaAberta] = useState(false);
  const [hoje, setHoje] = useState<number>(0);

  useEffect(() => {
    setHoje(indiceHoje());
  }, []);

  const cardioHoje = PLANO_SEMANAL_CARDIO[hoje] ?? PLANO_SEMANAL_CARDIO[0];

  return (
    <div className="space-y-6">
      <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-1">
          <Activity className="w-5 h-5 text-[var(--accent)]" />
          <h3 className="font-bold text-lg text-[var(--foreground)]">Abdômen & Core</h3>
        </div>
        <p className="text-sm text-[var(--muted)] mb-4">
          Programa em 3 fases para fazer no fim do treino ou em dia separado, 2 a 3 vezes por semana.
        </p>
        <div className="space-y-3">
          {PROGRAMA_ABDOMINAL.map((fase, idx) => {
            const aberta = faseAberta === idx;
            return (
              <div key={fase.id} className="border border-[var(--card-border)] rounded-xl overflow-hidden">
                <button
                  onClick={() => setFaseAberta(aberta ? -1 : idx)}
                  className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[var(--card-border)]/40 transition-colors"
                >
                  <span>
                    <span className="block font-semibold text-sm text-[var(--foreground)]">{fase.nome}</span>
                    <span className="block text-xs text-[var(--muted)]">{fase.semanas}</span>
                  </span>
                  <ChevronDown className={`w-4 h-4 text-[var(--muted)] transition-transform ${aberta ? "rotate-180" : ""}`} />
                </button>
                {aberta && (
                  <div className="px-4 pb-4 space-y-3">
                    <p className="text-xs text-[var(--muted)]">{fase.desc}</p>
                    {fase.exercicios.map((ex) => {
                      const tecnica = getTechnique(ex.nome);
                      return (
                        <div key={ex.nome} className="border-t border-[var(--card-border)] pt-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-sm text-[var(--foreground)]">{ex.nome}</span>
                            <span className="text-xs font-bold text-[var(--accent)] whitespace-nowrap tabular-nums">
                              {ex.descansoSeg === 0 ? `${ex.series} voltas × ${ex.reps}` : `${ex.series} × ${ex.reps}`}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[var(--muted)]">
                            {ex.descansoSeg === 0 ? "Sem descanso — vá direto ao próximo exercício" : `Descanso de ${ex.descansoSeg} s entre as séries`}
                          </p>
                          {tecnica && (
                            <div className="mt-2 space-y-1">
                              <p className="text-xs text-[var(--muted)]">
                                <span className="font-semibold text-[var(--foreground)]">Técnica: </span>
                                {tecnica.technique}
                              </p>
                              <p className="text-xs text-[var(--muted)]">
                                <span className="font-semibold text-[var(--foreground)]">Progressão: </span>
                                {tecnica.progression}
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-1">
          <Flame className="w-5 h-5 text-[var(--accent)]" />
          <h3 className="font-bold text-lg text-[var(--foreground)]">Cardio de Hoje</h3>
        </div>
        <p className="text-sm text-[var(--muted)] mb-3">
          {cardioHoje.dia} — {cardioHoje.label}
        </p>
        <p className="font-semibold text-[var(--foreground)]">{cardioHoje.cardio}</p>
        <p className="text-xs text-[var(--muted)] mt-1">{cardioHoje.dica}</p>
        <button
          onClick={() => setSemanaAberta(!semanaAberta)}
          className="mt-4 w-full flex items-center justify-between px-3 py-2 rounded-xl border border-[var(--card-border)] text-sm font-semibold text-[var(--foreground)] hover:bg-[var(--card-border)]/40 transition-colors"
        >
          Semana completa
          <ChevronDown className={`w-4 h-4 text-[var(--muted)] transition-transform ${semanaAberta ? "rotate-180" : ""}`} />
        </button>
        {semanaAberta && (
          <div className="mt-3 space-y-2">
            {PLANO_SEMANAL_CARDIO.map((dia, idx) => (
              <div
                key={dia.dia}
                className={`flex items-start justify-between gap-2 rounded-xl px-3 py-2 border ${idx === hoje ? "border-[var(--accent)] bg-[var(--accent)]/10" : "border-[var(--card-border)]"}`}
              >
                <div>
                  <span className="text-xs font-bold text-[var(--foreground)]">
                    {dia.dia} — {dia.label}
                  </span>
                  <p className="text-xs text-[var(--muted)]">{dia.cardio}</p>
                </div>
                {idx === hoje && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--accent)] text-white whitespace-nowrap">
                    HOJE
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}