"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  Dumbbell,
  BookOpen,
  Info,
  Plus,
  Filter,
  X,
  Play,
  Pause,
  ArrowRightLeft,
} from "lucide-react";
import {
  MUSCLE_TRANSLATIONS,
  EQUIPMENT_TRANSLATIONS,
  LEVEL_TRANSLATIONS,
  EXERCISE_NAME_TRANSLATIONS,
  ExerciseItem,
  normalizeExerciseKey,
} from "../lib/exercises";
import { FichaStorage } from "../storage";
import { getTechnique } from "../lib/technique";
import { instrucoesDoExercicio } from "../lib/instrucoes";

interface BibliotecaExerciciosProps {
  fichas: FichaStorage[];
  onAdicionarAoTreino: (fichaId: string, exercicio: { id: string; nome: string; seriesPlanejadas: number }) => void;
}

const MUSCLE_FILTERS = [
  { key: "all", label: "Todos" },
  { key: "chest", label: "Peito" },
  { key: "lats", label: "Costas" },
  { key: "quadriceps", label: "Pernas" },
  { key: "shoulders", label: "Ombros" },
  { key: "biceps", label: "Bíceps" },
  { key: "triceps", label: "Tríceps" },
  { key: "abdominals", label: "Abdômen" },
  { key: "forearms", label: "Antebraço" },
];

const EQUIPMENT_FILTERS = [
  { key: "all", label: "Qualquer Equipamento" },
  { key: "barbell", label: "Barra" },
  { key: "dumbbell", label: "Halteres" },
  { key: "cable", label: "Polia/Cabo" },
  { key: "machine", label: "Máquina" },
  { key: "body only", label: "Peso do Corpo" },
  { key: "kettlebells", label: "Kettlebell" },
  { key: "bands", label: "Elástico" },
];

// Sinônimos PT -> termos da base em inglês (chaves já normalizadas, sem acento)
const SEARCH_SYNONYMS: Record<string, string[]> = {
  scott: ["preacher"],
  rosca: ["curl"],
  supino: ["bench press", "chest press"],
  crucifixo: ["fly", "flyes"],
  voador: ["pec deck", "butterfly", "fly"],
  "peck deck": ["pec deck", "butterfly"],
  puxada: ["pulldown", "pull-down"],
  remada: ["row"],
  agachamento: ["squat"],
  extensora: ["leg extension"],
  flexora: ["leg curl"],
  panturrilha: ["calf", "calves"],
  desenvolvimento: ["shoulder press", "overhead press", "military press"],
  elevacao: ["raise"],
  testa: ["skullcrusher", "lying triceps"],
  frances: ["overhead triceps", "french"],
  corda: ["rope", "pushdown"],
  polia: ["cable", "pulldown", "pushdown"],
  terra: ["deadlift"],
  stiff: ["romanian deadlift", "stiff-legged"],
  paralelas: ["dip", "dips"],
  abdominal: ["crunch", "sit-up", "plank"],
  prancha: ["plank"],
  encolhimento: ["shrug"],
};

export function BibliotecaExercicios({ fichas, onAdicionarAoTreino }: BibliotecaExerciciosProps) {
  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMuscle, setSelectedMuscle] = useState("all");
  const [selectedEquipment, setSelectedEquipment] = useState("all");
  const [visibleCount, setVisibleCount] = useState(24);

  // Modal de Demonstração
  const [selectedExercise, setSelectedExercise] = useState<ExerciseItem | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(true);

  // Modal de Adicionar ao Treino
  const [addingExercise, setAddingExercise] = useState<ExerciseItem | null>(null);
  const [targetFichaId, setTargetFichaId] = useState(fichas[0]?.id || "");
  const [seriesPlanejadas, setSeriesPlanejadas] = useState(3);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    fetch("/data/exercises.json")
      .then((res) => res.json())
      .then((data) => {
        setExercises(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Erro ao carregar exercícios:", err);
        setLoading(false);
      });
  }, []);

  // Efeito de loop animado para as 2 fotos do exercício (0.jpg e 1.jpg)
  useEffect(() => {
    if (!selectedExercise || !selectedExercise.images || selectedExercise.images.length < 2 || !isAnimating) {
      return;
    }
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev === 0 ? 1 : 0));
    }, 1200);
    return () => clearInterval(interval);
  }, [selectedExercise, isAnimating]);

  // Filtragem + relevância da busca
  // Pontuação: nome em PT começa com o termo > nome em PT contém >
  // nome original contém sinônimo > músculo. Empate mantém a ordem da base.
  const q = normalizeExerciseKey(searchQuery);
  const mappedTerms = q ? [q, ...(SEARCH_SYNONYMS[q] || [])] : [];

  const pontuacaoBusca = (ex: ExerciseItem): number => {
    if (!q) return 0;
    const ptName = normalizeExerciseKey(EXERCISE_NAME_TRANSLATIONS[ex.name] || ex.name);
    const enName = ex.name.toLowerCase();
    if (ptName.startsWith(q)) return 4;
    if (ptName.includes(q)) return 3;
    if (mappedTerms.some((term) => enName.includes(term))) return 2;
    if (ex.primaryMuscles.some((m) => mappedTerms.some((term) => m.toLowerCase() === term))) return 1;
    return -1;
  };

  const filteredExercises = exercises
    .map((ex, idx) => ({ ex, idx, score: pontuacaoBusca(ex) }))
    .filter(({ ex, score }) => {
      if (q && score < 0) return false;

      const matchesMuscle =
        selectedMuscle === "all" ||
        ex.primaryMuscles.some((m) => {
          if (selectedMuscle === "lats") {
            return ["lats", "middle back", "lower back", "traps"].includes(m);
          }
          if (selectedMuscle === "quadriceps") {
            return ["quadriceps", "hamstrings", "glutes", "calves", "adductors", "abductors"].includes(m);
          }
          return m === selectedMuscle;
        });

      const matchesEquipment =
        selectedEquipment === "all" ||
        (ex.equipment || "").toLowerCase().trim() === selectedEquipment.toLowerCase().trim();

      return matchesMuscle && matchesEquipment;
    })
    .sort((a, b) => b.score - a.score || a.idx - b.idx)
    .map(({ ex }) => ex);

  const displayedExercises = filteredExercises.slice(0, visibleCount);

  const getTranslatedName = (name: string) => {
    return EXERCISE_NAME_TRANSLATIONS[name] || name;
  };

  const getTranslatedMuscle = (muscle: string) => {
    return MUSCLE_TRANSLATIONS[muscle] || muscle;
  };

  const getTranslatedEquipment = (equipment: string | null) => {
    if (!equipment) return "Outro";
    return EQUIPMENT_TRANSLATIONS[equipment] || equipment;
  };

  const getTranslatedLevel = (level: string) => {
    return LEVEL_TRANSLATIONS[level] || level;
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header & Busca */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-2xl text-[var(--foreground)] flex items-center gap-2">
            <Dumbbell className="w-6 h-6 text-[var(--accent)]" />
            Biblioteca de Exercícios
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Explore 800+ exercícios com demonstrativos visuais passo a passo
          </p>
        </div>
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-[var(--muted)]" />
          <input
            type="text"
            placeholder="Buscar por nome (ex: Supino, Barra, Costa)..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setVisibleCount(24);
            }}
            className="w-full pl-10 pr-4 py-3 bg-[var(--card)] border border-[var(--card-border)] rounded-xl text-sm text-[var(--foreground)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
          />
        </div>
      </div>

      {/* Chips de Filtro por Grupo Muscular */}
      <div className="overflow-x-auto pb-2 no-scrollbar">
        <div className="flex gap-2 min-w-max">
          {MUSCLE_FILTERS.map((filter) => (
            <button
              key={filter.key}
              onClick={() => {
                setSelectedMuscle(filter.key);
                setVisibleCount(24);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                selectedMuscle === filter.key
                  ? "bg-[var(--accent)] text-white shadow-lg shadow-red-900/20"
                  : "bg-[var(--card)] text-[var(--muted)] border border-[var(--card-border)] hover:border-[var(--muted)]"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filtro Secundário por Equipamento */}
      <div className="flex items-center gap-3 bg-[var(--card)] border border-[var(--card-border)] p-3 rounded-xl">
        <Filter className="w-4 h-4 text-[var(--accent)] shrink-0" />
        <span className="text-xs font-semibold text-[var(--muted)] shrink-0">Equipamento:</span>
        <select
          value={selectedEquipment}
          onChange={(e) => {
            setSelectedEquipment(e.target.value);
            setVisibleCount(24);
          }}
          className="w-full bg-transparent text-xs font-medium text-[var(--foreground)] focus:outline-none cursor-pointer"
        >
          {EQUIPMENT_FILTERS.map((eq) => (
            <option key={eq.key} value={eq.key} className="bg-[var(--card)] text-[var(--foreground)]">
              {eq.label}
            </option>
          ))}
        </select>
      </div>

      {/* Listagem de Exercícios */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-[var(--muted)]">Carregando base de 800+ exercícios...</p>
        </div>
      ) : filteredExercises.length === 0 ? (
        <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[var(--card-border)] flex items-center justify-center mx-auto text-[var(--muted)]">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-lg text-[var(--foreground)]">Nenhum exercício encontrado</h3>
          <p className="text-sm text-[var(--muted)]">Tente buscar por outro termo ou alterar os filtros.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedExercises.map((ex) => {
              const translatedName = getTranslatedName(ex.name);
              const primaryImage = ex.images?.[0]
                ? `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${ex.images[0]}`
                : null;

              return (
                <div
                  key={ex.id}
                  className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[var(--accent)] transition-all group"
                >
                  <div className="relative h-48 bg-[#161920] flex items-center justify-center overflow-hidden">
                    <Dumbbell className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 text-[var(--muted)] opacity-40 animate-pulse" />
                    {primaryImage ? (
                      <img
                        src={primaryImage}
                        alt={translatedName}
                        loading="lazy"
                        className="relative h-full w-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
                        onError={(e) => {
                          // Fallback se imagem falhar
                          (e.target as HTMLElement).style.display = "none";
                        }}
                      />
                    ) : null}
                    <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 text-[10px] font-bold text-white uppercase tracking-wider">
                      {getTranslatedEquipment(ex.equipment)}
                    </div>
                    <div className="absolute top-3 right-3 bg-[var(--accent)]/90 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-bold text-white uppercase tracking-wider">
                      {getTranslatedLevel(ex.level)}
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h3 className="font-bold text-base text-[var(--foreground)] line-clamp-1">
                        {translatedName}
                      </h3>
                      {translatedName !== ex.name && (
                        <p className="text-xs text-[var(--muted)] line-clamp-1 italic">{ex.name}</p>
                      )}
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {ex.primaryMuscles.map((m) => (
                          <span
                            key={m}
                            className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[var(--card-border)] text-[var(--foreground)]"
                          >
                            {getTranslatedMuscle(m)}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-[var(--card-border)]">
                      <button
                        onClick={() => {
                          setSelectedExercise(ex);
                          setCurrentImageIndex(0);
                        }}
                        className="flex-1 py-2 px-3 rounded-xl bg-[var(--card-border)] hover:bg-[var(--accent)] hover:text-white text-xs font-semibold text-[var(--foreground)] transition-all flex items-center justify-center gap-1.5"
                      >
                        <Info className="w-3.5 h-3.5" />
                        Ver Execução
                      </button>
                      <button
                        onClick={() => setAddingExercise(ex)}
                        className="py-2 px-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-white transition-all flex items-center justify-center gap-1"
                        title="Adicionar ao Treino"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {visibleCount < filteredExercises.length && (
            <div className="text-center pt-4">
              <button
                onClick={() => setVisibleCount((prev) => prev + 24)}
                className="px-6 py-3 rounded-xl bg-[var(--card)] border border-[var(--card-border)] hover:border-[var(--accent)] text-xs font-bold text-[var(--foreground)] transition-all shadow-lg"
              >
                Carregar mais exercícios ({filteredExercises.length - visibleCount} restantes)
              </button>
            </div>
          )}
        </>
      )}

      {/* Modal / Gaveta de Demonstração da Execução (Grafite/Vermelho Sangue) */}
      {selectedExercise && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#161920] border border-[#262A34] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            {/* Header do Modal */}
            <div className="sticky top-0 bg-[#161920]/95 backdrop-blur-md border-b border-[#262A34] px-6 py-4 flex items-center justify-between z-10">
              <div>
                <span className="text-xs text-[var(--accent)] font-bold uppercase tracking-wider">
                  {getTranslatedEquipment(selectedExercise.equipment)} • {getTranslatedLevel(selectedExercise.level)}
                </span>
                <h2 className="font-extrabold text-xl text-[var(--foreground)]">
                  {getTranslatedName(selectedExercise.name)}
                </h2>
              </div>
              <button
                onClick={() => setSelectedExercise(null)}
                className="w-9 h-9 rounded-xl bg-[#262A34] flex items-center justify-center text-[var(--muted)] hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {(() => {
                const tech = getTechnique(getTranslatedName(selectedExercise.name)) || getTechnique(selectedExercise.name);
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
              {/* Demonstrativo Visual Animado (0.jpg e 1.jpg) */}
              <div className="space-y-3">
                <div className="relative h-72 sm:h-80 bg-[#161920] rounded-2xl overflow-hidden border border-[#262A34] flex items-center justify-center">
                  <Dumbbell className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 text-[var(--muted)] opacity-40 animate-pulse" />
                  {selectedExercise.images && selectedExercise.images.length > 0 ? (
                    <img
                      src={`https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${
                        selectedExercise.images[currentImageIndex] || selectedExercise.images[0]
                      }`}
                      alt={selectedExercise.name}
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
                  {selectedExercise.images && selectedExercise.images.length >= 2 && (
                    <div className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-black/80 backdrop-blur-md p-1.5 rounded-xl border border-white/10">
                      <button
                        onClick={() => setIsAnimating(!isAnimating)}
                        className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                          isAnimating ? "bg-[var(--accent)] text-white" : "bg-[#262A34] text-[var(--muted)]"
                        }`}
                        title={isAnimating ? "Pausar animação" : "Reproduzir animação"}
                      >
                        {isAnimating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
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

              {/* Músculos e Detalhes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#08090C] border border-[#262A34] p-4 rounded-2xl space-y-2">
                  <span className="text-xs text-[var(--muted)] uppercase font-semibold">Músculos Primários</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedExercise.primaryMuscles.map((m) => (
                      <span
                        key={m}
                        className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[var(--accent)]/20 text-[var(--accent)] border border-[var(--accent)]/30"
                      >
                        {getTranslatedMuscle(m)}
                      </span>
                    ))}
                  </div>
                </div>

                {selectedExercise.secondaryMuscles.length > 0 && (
                  <div className="bg-[#08090C] border border-[#262A34] p-4 rounded-2xl space-y-2">
                    <span className="text-xs text-[var(--muted)] uppercase font-semibold">Músculos Secundários</span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedExercise.secondaryMuscles.map((m) => (
                        <span
                          key={m}
                          className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#262A34] text-[var(--foreground)]"
                        >
                          {getTranslatedMuscle(m)}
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
                  {instrucoesDoExercicio(selectedExercise.id, selectedExercise.instructions).map((step, idx) => (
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

              {/* Botão de Adicionar ao Treino dentro do Modal */}
              <div className="pt-4 border-t border-[#262A34] flex gap-3">
                <button
                  onClick={() => setSelectedExercise(null)}
                  className="flex-1 py-3 px-4 rounded-xl bg-[#262A34] hover:bg-[#323743] text-sm font-semibold text-[var(--foreground)] transition-colors"
                >
                  Fechar
                </button>
                <button
                  onClick={() => {
                    const ex = selectedExercise;
                    setSelectedExercise(null);
                    setAddingExercise(ex);
                  }}
                  className="flex-1 py-3 px-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-sm font-bold text-white transition-colors flex items-center justify-center gap-2 shadow-lg shadow-red-900/30"
                >
                  <Plus className="w-4 h-4" />
                  Adicionar ao Treino
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal / Dialog para Adicionar ao Treino */}
      {addingExercise && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#161920] border border-[#262A34] rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs text-[var(--accent)] font-bold uppercase">Adicionar à Ficha</span>
                <h3 className="font-bold text-lg text-[var(--foreground)]">
                  {getTranslatedName(addingExercise.name)}
                </h3>
              </div>
              <button
                onClick={() => setAddingExercise(null)}
                className="w-8 h-8 rounded-xl bg-[#262A34] flex items-center justify-center text-[var(--muted)] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {successMessage && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-3 rounded-xl text-xs font-bold text-center">
                {successMessage}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--muted)] mb-1.5 uppercase">
                  Escolher Ficha de Destino
                </label>
                {fichas.length === 0 ? (
                  <p className="text-xs text-[var(--accent)]">Nenhuma ficha criada. Crie uma ficha primeiro.</p>
                ) : (
                  <select
                    value={targetFichaId}
                    onChange={(e) => setTargetFichaId(e.target.value)}
                    className="w-full bg-[#08090C] border border-[#262A34] rounded-xl px-4 py-3 text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
                  >
                    {fichas.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.nome}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--muted)] mb-1.5 uppercase">
                  Séries Planejadas
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={seriesPlanejadas}
                  onChange={(e) => setSeriesPlanejadas(Number(e.target.value))}
                  className="w-full bg-[#08090C] border border-[#262A34] rounded-xl px-4 py-3 text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] tabular-nums"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setAddingExercise(null)}
                className="flex-1 py-3 px-4 rounded-xl bg-[#262A34] text-xs font-semibold text-[var(--foreground)]"
              >
                Cancelar
              </button>
              <button
                disabled={fichas.length === 0}
                onClick={() => {
                  if (!targetFichaId) return;
                  onAdicionarAoTreino(targetFichaId, {
                    id: addingExercise.id,
                    nome: getTranslatedName(addingExercise.name),
                    seriesPlanejadas: seriesPlanejadas,
                  });
                  setSuccessMessage("Exercício adicionado com sucesso!");
                  setTimeout(() => {
                    setSuccessMessage("");
                    setAddingExercise(null);
                  }, 1200);
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-xs font-bold text-white transition-colors disabled:opacity-50"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
