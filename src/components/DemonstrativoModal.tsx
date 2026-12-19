"use client";

import React, { useState, useEffect } from "react";
import { X, Play, Pause, ArrowRightLeft, Dumbbell, BookOpen } from "lucide-react";
import { getTechnique } from "../lib/technique";
import { instrucoesDoExercicio } from "../lib/instrucoes";
import {
  MUSCLE_TRANSLATIONS,
  EQUIPMENT_TRANSLATIONS,
  LEVEL_TRANSLATIONS,
  EXERCISE_NAME_TRANSLATIONS,
  ExerciseItem,
} from "../lib/exercises";

interface DemonstrativoModalProps {
  exerciseIdOrName: string;
  isOpen: boolean;
  onClose: () => void;
}

export function DemonstrativoModal({
  exerciseIdOrName,
  isOpen,
  onClose,
}: DemonstrativoModalProps) {
  const [exercise, setExercise] = useState<ExerciseItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(true);

  useEffect(() => {
    if (!isOpen || !exerciseIdOrName) return;

    setLoading(true);
    fetch("/data/exercises.json")
      .then((res) => res.json())
      .then((data: ExerciseItem[]) => {
        // Busca por id exato primeiro, ou por id normalizado, ou por nome
        let found = data.find((e) => e.id === exerciseIdOrName);
        if (!found) {
          const query = exerciseIdOrName.toLowerCase();
          found = data.find(
            (e) =>
              e.name.toLowerCase() === query ||
              (EXERCISE_NAME_TRANSLATIONS[e.name] &&
                EXERCISE_NAME_TRANSLATIONS[e.name].toLowerCase() === query)
          );
        }
        if (!found) {
          // Busca parcial se não achar exato
          const query = exerciseIdOrName.toLowerCase();
          found = data.find(
            (e) =>
              e.name.toLowerCase().includes(query) ||
              (EXERCISE_NAME_TRANSLATIONS[e.name] &&
                EXERCISE_NAME_TRANSLATIONS[e.name].toLowerCase().includes(query))
          );
        }
        setExercise(found || null);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Erro ao carregar dados do exercício:", err);
        setLoading(false);
      });
  }, [isOpen, exerciseIdOrName]);

  // Efeito de loop de animação
  useEffect(() => {
    if (!exercise || !exercise.images || exercise.images.length < 2 || !isAnimating) {
      return;
    }
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev === 0 ? 1 : 0));
    }, 1200);
    return () => clearInterval(interval);
  }, [exercise, isAnimating]);

  if (!isOpen) return null;

  const translatedName = exercise
    ? EXERCISE_NAME_TRANSLATIONS[exercise.name] || exercise.name
    : exerciseIdOrName;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#161920] border border-[#262A34] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        {/* Header do Modal */}
        <div className="sticky top-0 bg-[#161920]/95 backdrop-blur-md border-b border-[#262A34] px-6 py-4 flex items-center justify-between z-10">
          <div>
            {exercise && (
              <span className="text-xs text-[var(--accent)] font-bold uppercase tracking-wider">
                {EQUIPMENT_TRANSLATIONS[exercise.equipment || ""] || exercise.equipment} •{" "}
                {LEVEL_TRANSLATIONS[exercise.level] || exercise.level}
              </span>
            )}
            <h2 className="font-extrabold text-xl text-[var(--foreground)]">
              {translatedName}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-[#262A34] flex items-center justify-center text-[var(--muted)] hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {loading ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm text-[var(--muted)]">Carregando demonstrativo...</p>
            </div>
          ) : !exercise ? (
            <div className="py-12 text-center space-y-3">
              <Dumbbell className="w-12 h-12 text-[var(--muted)] mx-auto" />
              <h3 className="font-bold text-lg text-[var(--foreground)]">
                Exercício não encontrado no banco
              </h3>
              <p className="text-sm text-[var(--muted)]">
                Não localizamos demonstração cadastrada para &ldquo;{exerciseIdOrName}&rdquo;.
              </p>
            </div>
          ) : (
            <>
              {/* Demonstrativo Visual Animado */}
              <div className="space-y-3">
                <div className="relative h-72 sm:h-80 bg-[#161920] rounded-2xl overflow-hidden border border-[#262A34] flex items-center justify-center">
                  <Dumbbell className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 text-[var(--muted)] opacity-40 animate-pulse" />
                  {exercise.images && exercise.images.length > 0 ? (
                    <img
                      src={`https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${
                        exercise.images[currentImageIndex] || exercise.images[0]
                      }`}
                      alt={exercise.name}
                      className="relative h-full w-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = "none";
                      }}
                    />
                  ) : null}

                  {/* Badge de Posição */}
                  <div className="absolute bottom-3 left-3 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-xs font-bold text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-ping" />
                    {currentImageIndex === 0 ? "Posição Inicial" : "Posição Final (Contração)"}
                  </div>

                  {/* Controles de Animação */}
                  {exercise.images && exercise.images.length >= 2 && (
                    <div className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-black/80 backdrop-blur-md p-1.5 rounded-xl border border-white/10">
                      <button
                        onClick={() => setIsAnimating(!isAnimating)}
                        className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                          isAnimating
                            ? "bg-[var(--accent)] text-white"
                            : "bg-[#262A34] text-[var(--muted)]"
                        }`}
                        title={isAnimating ? "Pausar animação" : "Reproduzir animação"}
                      >
                        {isAnimating ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        onClick={() => {
                          setIsAnimating(false);
                          setCurrentImageIndex((prev) => (prev === 0 ? 1 : 0));
                        }}
                        className="p-2 rounded-lg bg-[#262A34] text-[var(--muted)] hover:text-white transition-colors"
                        title="Alternar manualmente"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {(() => {
                const tech = getTechnique(translatedName);
                if (!tech) return null;
                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-[#08090C] border border-[#262A34] rounded-2xl p-4">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)] block mb-1">Técnica</span>
                      <p className="text-xs text-[var(--foreground)] leading-relaxed">{tech.technique}</p>
                    </div>
                    <div className="bg-[#08090C] border border-[#262A34] rounded-2xl p-4">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block mb-1">Progressão</span>
                      <p className="text-xs text-[var(--foreground)] leading-relaxed">{tech.progression}</p>
                    </div>
                  </div>
                );
              })()}

              {/* Músculos e Detalhes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#08090C] border border-[#262A34] p-4 rounded-2xl space-y-2">
                  <span className="text-xs text-[var(--muted)] uppercase font-semibold">
                    Músculos Primários
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {exercise.primaryMuscles.map((m) => (
                      <span
                        key={m}
                        className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[var(--accent)]/20 text-[var(--accent)] border border-[var(--accent)]/30"
                      >
                        {MUSCLE_TRANSLATIONS[m] || m}
                      </span>
                    ))}
                  </div>
                </div>

                {exercise.secondaryMuscles.length > 0 && (
                  <div className="bg-[#08090C] border border-[#262A34] p-4 rounded-2xl space-y-2">
                    <span className="text-xs text-[var(--muted)] uppercase font-semibold">
                      Músculos Secundários
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {exercise.secondaryMuscles.map((m) => (
                        <span
                          key={m}
                          className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#262A34] text-[var(--foreground)]"
                        >
                          {MUSCLE_TRANSLATIONS[m] || m}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Passo a Passo da Execução */}
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-[var(--foreground)] uppercase tracking-wider flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[var(--accent)]" />
                  Passo a Passo da Execução
                </h4>
                <div className="space-y-2.5">
                  {instrucoesDoExercicio(exercise.id, exercise.instructions).map((step, idx) => (
                    <div
                      key={idx}
                      className="bg-[#08090C] border border-[#262A34] p-3.5 rounded-xl flex gap-3 text-sm text-[var(--foreground)]"
                    >
                      <span className="w-6 h-6 rounded-lg bg-[var(--accent)] text-white font-bold text-xs flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <p className="leading-relaxed">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          <div className="pt-4 border-t border-[#262A34]">
            <button
              onClick={onClose}
              className="w-full py-3 px-4 rounded-xl bg-[#262A34] hover:bg-[#323743] text-sm font-semibold text-[var(--foreground)] transition-colors"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
