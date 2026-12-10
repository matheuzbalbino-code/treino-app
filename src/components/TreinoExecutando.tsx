import React, { useState, useEffect, useMemo } from "react";
import { getTechnique } from "../lib/technique";
import { Info, Trophy, X } from "lucide-react";
import { FichaStorage, HistoricoSession, calculaVolumeTotal, calculaSeriesConcluidas } from "../storage";
import { calcularMelhores, ehRecorde, melhorDoExercicio, melhorEmExercicios, mesclarMelhores } from "../lib/pr";
import { DemonstrativoModal } from "./DemonstrativoModal";

interface TreinoExecutandoProps {
  ficha: FichaStorage;
  historico: HistoricoSession[];
  onVoltar: () => void;
  onTreinoConcluido: (session: {
    fichaId: string;
    fichaNome: string;
    volumeTotal: number;
    exercicios: any[];
  }) => void;
}

export const TreinoExecutando = ({
  ficha: fichaInicial,
  historico,
  onVoltar,
  onTreinoConcluido,
}: TreinoExecutandoProps) => {
  const [ficha, setFicha] = useState<FichaStorage>(fichaInicial);
  const [exercicioAtualIndex, setExercicioAtualIndex] = useState(0);
  const [mostrarDescanso, setMostrarDescanso] = useState(false);
  const [tempoDescanso, setTempoDescanso] = useState(90); // segundos padrão
  const [timerAtivo, setTimerAtivo] = useState(false);
  const [tempoRestante, setTempoRestante] = useState(0);

  // Modal de Demonstração visual
  const [demonstrativoModalOpen, setDemonstrativoModalOpen] = useState(false);
  const [prsDaSessao, setPrsDaSessao] = useState<
    Record<string, { carga: number; repeticoes: number; tipo: "carga" | "repeticoes" }>
  >({});
  const [ultimoPR, setUltimoPR] = useState<{
    exercicioNome: string;
    carga: number;
    repeticoes: number;
    tipo: "carga" | "repeticoes";
  } | null>(null);
  const melhoresAnteriores = useMemo(() => calcularMelhores(historico), [historico]);

  const exercicioAtual = ficha.exercicios[exercicioAtualIndex];
  const volumeAtual = calculaVolumeTotal(ficha.exercicios);
  const seriesConcluidasCount = exercicioAtual
    ? calculaSeriesConcluidas(exercicioAtual.series)
    : 0;

  // Lidar com alteração de carga ou repetições
  const handleAtualizarSerie = (
    serieId: string,
    campo: "carga" | "repeticoes",
    valor: number
  ) => {
    setFicha((prev) => ({
      ...prev,
      exercicios: prev.exercicios.map((ex) =>
        ex.id === exercicioAtual?.id
          ? {
              ...ex,
              series: ex.series.map((s) =>
                s.id === serieId ? { ...s, [campo]: valor } : s
              ),
            }
          : ex
      ),
    }));
  };

  // Lidar com conclusão de série
  const handleToggleSerie = (serieId: string) => {
    setFicha((prev) => {
      const novasFicha = {
        ...prev,
        exercicios: prev.exercicios.map((ex) =>
          ex.id === exercicioAtual?.id
            ? {
                ...ex,
                series: ex.series.map((s) =>
                  s.id === serieId ? { ...s, concluida: !s.concluida } : s
                ),
              }
            : ex
        ),
      };

      const serieModificada = novasFicha.exercicios
        .flatMap((ex) => ex.series)
        .find((s) => s.id === serieId);
      if (serieModificada?.concluida) {
        setMostrarDescanso(true);
        iniciarTimerDescanso();
        const exercicioDaSerie = novasFicha.exercicios.find((ex) =>
          ex.series.some((s) => s.id === serieId)
        );
        if (exercicioDaSerie) {
          const melhorHistorico = melhorDoExercicio(melhoresAnteriores, exercicioDaSerie);
          const melhorSessao = melhorEmExercicios(
            exercicioDaSerie.id,
            exercicioDaSerie.nome,
            prev.exercicios
          );
          const melhorAnterior = mesclarMelhores(melhorHistorico, melhorSessao);
          const tipo = ehRecorde(serieModificada, melhorAnterior);
          if (tipo) {
            const pr = { carga: serieModificada.carga, repeticoes: serieModificada.repeticoes, tipo };
            setPrsDaSessao((atual) => ({ ...atual, [serieId]: pr }));
            setUltimoPR({ exercicioNome: exercicioDaSerie.nome, ...pr });
          }
        }
      }

      return novasFicha;
    });
  };

  // Timer de descanso
  useEffect(() => {
    let interval: any = null;
    if (timerAtivo && tempoRestante > 0) {
      interval = setInterval(() => {
        setTempoRestante((prev) => {
          if (prev <= 1) {
            setTimerAtivo(false);
            if (typeof window !== "undefined" && navigator.vibrate) {
              navigator.vibrate([200, 100, 200]);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerAtivo, tempoRestante]);

  const iniciarTimerDescanso = (tempoCustom?: number) => {
    const t = tempoCustom || tempoDescanso;
    setTempoRestante(t);
    setTimerAtivo(true);
  };

  const pausarTimer = () => {
    setTimerAtivo(!timerAtivo);
  };

  const zerarTimer = () => {
    setTimerAtivo(false);
    setTempoRestante(tempoDescanso);
  };

  const minutos = Math.floor(tempoRestante / 60);
  const segundos = tempoRestante % 60;

  return (
    <div className="min-h-screen bg-[var(--background)] pb-24">
      {/* Header */}
      <header className="border-b border-[var(--card-border)] bg-[var(--card)] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 flex h-16 items-center justify-between">
          <button
            onClick={onVoltar}
            className="flex items-center gap-2 text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path d="M15 18l-6-6L3 9" />
            </svg>
            Sair do Treino
          </button>
          <div className="text-right">
            <h1 className="font-bold text-sm text-[var(--foreground)] truncate max-w-[150px]">
              {ficha.nome}
            </h1>
            <p className="text-[var(--accent)] text-xs tabular-nums font-semibold">
              Volume: {volumeAtual} kg
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto p-4 pt-6 space-y-6">
        {/* Navegação entre exercícios */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {ficha.exercicios.map((ex, idx) => {
            const concluido = ex.series.every((s) => s.concluida);
            const ativo = idx === exercicioAtualIndex;
            return (
              <button
                key={ex.id}
                onClick={() => setExercicioAtualIndex(idx)}
                className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 ${
                  ativo
                    ? "bg-[var(--accent)] text-white"
                    : concluido
                    ? "bg-[var(--card)] border border-[var(--card-border)] text-emerald-400"
                    : "bg-[var(--card)] border border-[var(--card-border)] text-[var(--muted)]"
                }`}
              >
                <span>{idx + 1}. {ex.nome}</span>
                {concluido && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>

        {/* Exercício Atual */}
        {exercicioAtual && (
          <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <span className="text-xs text-[var(--muted)] uppercase tracking-wider">
                  Exercício {exercicioAtualIndex + 1} de {ficha.exercicios.length}
                </span>
                <h2 className="font-bold text-2xl text-[var(--foreground)]">
                  {exercicioAtual.nome}
                </h2>
              </div>
              <button
                onClick={() => setDemonstrativoModalOpen(true)}
                className="py-2 px-3.5 rounded-xl bg-[#262A34] hover:bg-[var(--accent)] hover:text-white text-xs font-semibold text-[var(--foreground)] transition-all flex items-center gap-1.5 shadow-sm"
                title="Ver execução / Info"
              >
                <Info className="w-4 h-4 text-[var(--accent)] group-hover:text-white" />
                <span>Ver Execução</span>
              </button>
            </div>

                          {(() => {
                const tech = getTechnique(exercicioAtual.nome);
                if (!tech) return null;
                return (
                  <div className="mb-5 p-3.5 rounded-xl bg-[var(--background)] border border-[var(--card-border)] space-y-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">Técnica: </span>
                      <span className="text-xs text-[var(--foreground)]">{tech.technique}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Progressão: </span>
                      <span className="text-xs text-[var(--muted)]">{tech.progression}</span>
                    </div>
                  </div>
                );
              })()}

              {ultimoPR && (
                <div className="mb-5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/40 flex items-start gap-3">
                  <Trophy className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <div className="text-sm font-bold text-amber-300">Novo recorde pessoal!</div>
                    <div className="text-xs text-[var(--muted)]">
                      {ultimoPR.exercicioNome}: {ultimoPR.carga} kg × {ultimoPR.repeticoes} reps
                      {ultimoPR.tipo === "carga"
                        ? " — maior carga"
                        : " — mais repetições com a mesma carga"}
                    </div>
                  </div>
                  <button
                    onClick={() => setUltimoPR(null)}
                    aria-label="Fechar"
                    className="text-[var(--muted)] hover:text-[var(--foreground)]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Cabeçalho da tabela de séries */}
            <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mb-3 px-2">
              <div className="col-span-2 text-center">Série</div>
              <div className="col-span-4 text-center">Carga (kg)</div>
              <div className="col-span-4 text-center">Repetições</div>
              <div className="col-span-2 text-center">Feito</div>
            </div>

            <div className="space-y-3">
              {exercicioAtual.series.map((serie, sIdx) => (
                <div
                  key={serie.id}
                  className={`grid grid-cols-12 gap-2 items-center p-3 rounded-xl border transition-colors ${
                    serie.concluida
                      ? "bg-[var(--accent)]/10 border-[var(--accent)]/30"
                      : "bg-[var(--background)] border-[var(--card-border)]"
                  }`}
                >
                  <div className="col-span-2 text-center font-bold text-[var(--foreground)]">
                    #{sIdx + 1}
                  </div>
                  <div className="col-span-4 px-1">
                    <input
                      type="number"
                      inputMode="decimal"
                      value={serie.carga || ""}
                      onChange={(e) =>
                        handleAtualizarSerie(
                          serie.id,
                          "carga",
                          parseFloat(e.target.value) || 0
                        )
                      }
                      placeholder="0"
                      className="w-full bg-[var(--card)] border border-[var(--card-border)] rounded-lg py-2 px-3 text-center text-[var(--foreground)] font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                    />
                  </div>
                  <div className="col-span-4 px-1">
                    <input
                      type="number"
                      inputMode="numeric"
                      value={serie.repeticoes || ""}
                      onChange={(e) =>
                        handleAtualizarSerie(
                          serie.id,
                          "repeticoes",
                          parseInt(e.target.value) || 0
                        )
                      }
                      placeholder="0"
                      className="w-full bg-[var(--card)] border border-[var(--card-border)] rounded-lg py-2 px-3 text-center text-[var(--foreground)] font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                    />
                  </div>
                  <div className="col-span-2 flex justify-center">
                    <button
                      onClick={() => handleToggleSerie(serie.id)}
                      className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors ${
                        serie.concluida
                          ? "bg-[var(--accent)] text-white"
                          : "bg-[var(--card)] border border-[var(--card-border)] text-[var(--muted)] hover:border-[var(--accent)]"
                      }`}
                      aria-label="Concluir série"
                    >
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={3}
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {exercicioAtual.series.some((s) => prsDaSessao[s.id]) && (
              <div className="space-y-2">
                {exercicioAtual.series
                  .filter((s) => prsDaSessao[s.id])
                  .map((s) => {
                    const pr = prsDaSessao[s.id];
                    const numero = exercicioAtual.series.findIndex((x) => x.id === s.id) + 1;
                    return (
                      <div
                        key={s.id}
                        className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs"
                      >
                        <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
                        <span className="text-amber-300 font-semibold">
                          Recorde pessoal na série #{numero}: {pr.carga} kg × {pr.repeticoes} reps
                        </span>
                      </div>
                    );
                  })}
              </div>
            )}

            {/* Ações de navegação do exercício */}
            <div className="flex justify-between mt-6 pt-4 border-t border-[var(--card-border)]">
              <button
                disabled={exercicioAtualIndex === 0}
                onClick={() => setExercicioAtualIndex((prev) => Math.max(0, prev - 1))}
                className="px-4 py-2 rounded-xl text-sm font-medium bg-[var(--card-border)] text-[var(--foreground)] disabled:opacity-50"
              >
                Exercício Anterior
              </button>
              {exercicioAtualIndex < ficha.exercicios.length - 1 ? (
                <button
                  onClick={() => setExercicioAtualIndex((prev) => prev + 1)}
                  className="px-6 py-2 rounded-xl text-sm font-medium bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]"
                >
                  Próximo Exercício →
                </button>
              ) : (
                <button
                  onClick={() => {
                    onTreinoConcluido({
                      fichaId: ficha.id,
                      fichaNome: ficha.nome,
                      volumeTotal: volumeAtual,
                      exercicios: ficha.exercicios,
                    });
                  }}
                  className="px-6 py-2 rounded-xl text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-500"
                >
                  Concluir Treino 🏆
                </button>
              )}
            </div>
          </div>
        )}

        {/* Cronômetro de Descanso Flutuante */}
        {mostrarDescanso && (
          <div className="fixed bottom-20 left-4 right-4 max-w-md mx-auto bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-4 shadow-2xl z-50 animate-bounce-short">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">
                Cronômetro de Descanso
              </span>
              <button
                onClick={() => setMostrarDescanso(false)}
                className="text-[var(--muted)] hover:text-[var(--foreground)]"
              >
                ✕
              </button>
            </div>

            <div className="flex items-center justify-between mb-4">
              <div className="text-3xl font-extrabold text-[var(--foreground)] tabular-nums">
                {minutos}:{segundos < 10 ? `0${segundos}` : segundos}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setTempoRestante((prev) => Math.max(0, prev - 15))}
                  className="px-3 py-1.5 rounded-lg bg-[var(--card-border)] text-xs font-semibold text-[var(--foreground)]"
                >
                  -15s
                </button>
                <button
                  onClick={() => setTempoRestante((prev) => prev + 15)}
                  className="px-3 py-1.5 rounded-lg bg-[var(--card-border)] text-xs font-semibold text-[var(--foreground)]"
                >
                  +15s
                </button>
                <button
                  onClick={pausarTimer}
                  className="px-3 py-1.5 rounded-lg bg-[var(--accent)] text-xs font-semibold text-white"
                >
                  {timerAtivo ? "Pausar" : "Retomar"}
                </button>
              </div>
            </div>

            {/* Presets */}
            <div className="grid grid-cols-4 gap-2">
              {[60, 90, 120, 180].map((seg) => (
                <button
                  key={seg}
                  onClick={() => {
                    setTempoDescanso(seg);
                    iniciarTimerDescanso(seg);
                  }}
                  className={`py-1.5 rounded-lg text-xs font-semibold border ${
                    tempoDescanso === seg
                      ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
                      : "border-[var(--card-border)] text-[var(--muted)] hover:border-[var(--foreground)]"
                  }`}
                >
                  {seg}s
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Modal de Demonstração na Execução */}
        <DemonstrativoModal
          exerciseIdOrName={exercicioAtual?.id || exercicioAtual?.nome || ""}
          isOpen={demonstrativoModalOpen}
          onClose={() => setDemonstrativoModalOpen(false)}
        />
      </main>
    </div>
  );
};