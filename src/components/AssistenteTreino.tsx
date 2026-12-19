"use client";

import React, { useEffect, useState } from "react";
import { EXERCISE_NAME_TRANSLATIONS, normalizeExerciseKey, type ExerciseItem } from "../lib/exercises";
import {
  AVISO_EDUCATIVO,
  DIAS_OPCOES,
  LIMITACAO_OPCOES,
  LOCAL_OPCOES,
  NIVEL_OPCOES,
  OBJETIVOS_OPCOES,
  TEMPO_OPCOES,
  converterParaFichas,
  gerarFichas,
  type FichaGerada,
  type LimitacaoId,
  type LocalTreino,
  type Nivel,
  type Objetivo,
  type TempoTreino,
} from "../lib/workoutGenerator";
import {
  carregarDadosUsuario,
  carregarPesos,
  salvarDadosUsuario,
  type FichaStorage,
} from "../storage";

function montarCatalogoBase(): ExerciseItem[] {
  const entries = Object.entries(EXERCISE_NAME_TRANSLATIONS || {});
  return entries.map(([chave, nomePt], idx) => ({
    id: `ex-${idx + 1}`,
    nome: nomePt,
    nomeOriginal: chave,
    chaveNormalizada: normalizeExerciseKey(chave),
    grupoMuscular: "corpo inteiro",
    equipamento: "peso do corpo",
    nivel: "iniciante",
  })) as unknown as ExerciseItem[];
}
// Últimas respostas do quiz, pra abrir já preenchido na próxima vez
const CHAVE_QUIZ = "mdbfit-quiz-assistente";

interface RespostasQuiz {
  objetivo: Objetivo;
  nivel: Nivel;
  localTreino: LocalTreino;
  diasPorSemana: 3 | 4 | 5 | 6;
  tempoTreino: TempoTreino;
  limitacoes: LimitacaoId[];
}

function carregarRespostasQuiz(): Partial<RespostasQuiz> | null {
  try {
    const bruto = localStorage.getItem(CHAVE_QUIZ);
    if (!bruto) return null;
    const dados = JSON.parse(bruto) as Partial<RespostasQuiz>;
    return dados && typeof dados === "object" ? dados : null;
  } catch {
    return null;
  }
}

function salvarRespostasQuiz(respostas: RespostasQuiz) {
  try {
    localStorage.setItem(CHAVE_QUIZ, JSON.stringify(respostas));
  } catch {
    // sem armazenamento disponível: segue sem lembrar
  }
}

interface AssistenteTreinoProps {
  fichasExistentes?: FichaStorage[];
  onSalvar?: (novasFichas: FichaStorage[]) => void;
  onFechar?: () => void;
}

export function AssistenteTreino({
  onSalvar,
  onFechar,
}: AssistenteTreinoProps) {
  const [etapa, setEtapa] = useState<number>(1);
  const [pesoKg, setPesoKg] = useState<string>("");
  const [objetivo, setObjetivo] = useState<Objetivo>("hipertrofia");
  const [nivel, setNivel] = useState<Nivel>("intermediario");
  const [localTreino, setLocalTreino] = useState<LocalTreino>("academia");
  const [diasPorSemana, setDiasPorSemana] = useState<3 | 4 | 5 | 6>(4);
  const [tempoTreino, setTempoTreino] = useState<TempoTreino>(60);
  const [limitacoes, setLimitacoes] = useState<LimitacaoId[]>([]);
  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [fichasGeradas, setFichasGeradas] = useState<FichaGerada[]>([]);
  const [avisosGeracao, setAvisosGeracao] = useState<string[]>([]);

  useEffect(() => {
    let cancelado = false;
    fetch("/data/exercises.json")
      .then((res) => res.json())
      .then((data: ExerciseItem[]) => {
        if (!cancelado && Array.isArray(data) && data.length > 0) {
          setExercises(data);
        } else if (!cancelado) {
          setExercises(montarCatalogoBase());
        }
      })
      .catch(() => {
        if (!cancelado) setExercises(montarCatalogoBase());
      });

    const respostas = carregarRespostasQuiz();
    if (respostas) {
      if (OBJETIVOS_OPCOES.some((op) => op.id === respostas.objetivo)) {
        setObjetivo(respostas.objetivo as Objetivo);
      }
      if (NIVEL_OPCOES.some((op) => op.id === respostas.nivel)) {
        setNivel(respostas.nivel as Nivel);
      }
      if (LOCAL_OPCOES.some((op) => op.id === respostas.localTreino)) {
        setLocalTreino(respostas.localTreino as LocalTreino);
      }
      if (DIAS_OPCOES.some((op) => op.dias === respostas.diasPorSemana)) {
        setDiasPorSemana(respostas.diasPorSemana as 3 | 4 | 5 | 6);
      }
      if (TEMPO_OPCOES.some((op) => op.tempo === respostas.tempoTreino)) {
        setTempoTreino(respostas.tempoTreino as TempoTreino);
      }
      if (Array.isArray(respostas.limitacoes)) {
        setLimitacoes(
          respostas.limitacoes.filter((id) =>
            LIMITACAO_OPCOES.some((op) => op.id === id)
          )
        );
      }
    }

    const user = carregarDadosUsuario();
    if (user && typeof user.pesoAtual === "number" && user.pesoAtual > 0) {
      setPesoKg(String(user.pesoAtual));
      return;
    }
    const pesos = carregarPesos();
    if (Array.isArray(pesos) && pesos.length > 0) {
      const ultimo = pesos[pesos.length - 1];
      if (ultimo && typeof ultimo.peso === "number" && ultimo.peso > 0) {
        setPesoKg(String(ultimo.peso));
      }
    }
    return () => {
      cancelado = true;
    };
  }, []);

  function toggleLimitacao(id: LimitacaoId) {
    setLimitacoes((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleGerar() {
    const pesoNum = parseFloat(pesoKg.replace(",", "."));
    if (!Number.isNaN(pesoNum) && pesoNum > 0) {
      const atual = carregarDadosUsuario() || {
        nome: "Atleta",
        pesoAtual: pesoNum,
        pesoMeta: pesoNum,
        alturaCm: 175,
        idade: 30,
        sexo: "masculino" as const,
        nivelAtividade: "moderado" as const,
      };
      salvarDadosUsuario({
        ...atual,
        pesoAtual: pesoNum,
      });
    }

    const baseExercicios = exercises.length > 0 ? exercises : montarCatalogoBase();
    const resultado = gerarFichas(
      {
        objetivo,
        nivel,
        local: localTreino,
        diasPorSemana,
        tempoMin: tempoTreino,
        limitacoes,
      },
      baseExercicios
    );

    salvarRespostasQuiz({
      objetivo,
      nivel,
      localTreino,
      diasPorSemana,
      tempoTreino,
      limitacoes,
    });

    setFichasGeradas(resultado.fichas);
    setAvisosGeracao(resultado.avisos || []);
    setEtapa(4);
  }

  function handleSalvarFichas() {
    if (fichasGeradas.length === 0) return;
    const pesoNum = parseFloat(pesoKg.replace(",", "."));
    const convertidas = converterParaFichas(fichasGeradas, {
      pesoKg: Number.isNaN(pesoNum) || pesoNum <= 0 ? undefined : pesoNum,
      objetivo,
      nivel,
    });
    if (onSalvar) {
      onSalvar(convertidas);
    }
    onFechar?.();
  }

  return (
    <section className="space-y-6 rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-5 text-[var(--foreground)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--card-border)] pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            Assistente de Treino • Etapa {etapa} de 4
          </span>
          <h2 className="text-xl font-bold">Montar treino guiado</h2>
        </div>
        {onFechar && (
          <button
            type="button"
            onClick={onFechar}
            className="rounded-xl border border-[var(--card-border)] px-3 py-2 text-sm font-medium hover:opacity-80"
          >
            Voltar
          </button>
        )}
      </div>

      {etapa === 1 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold">
              Peso atual (kg) — sugestão inicial editável
            </label>
            <p className="text-xs text-[var(--muted)]">
              Usado apenas como referência inicial para estimar cargas e progressão; você pode alterar quando quiser.
            </p>
            <input
              type="number"
              step="0.1"
              min="20"
              max="350"
              value={pesoKg}
              onChange={(e) => setPesoKg(e.target.value)}
              placeholder="Ex.: 80"
              className="mt-2 w-full max-w-xs rounded-xl border border-[var(--card-border)] bg-[var(--background)] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold">Objetivo principal</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {OBJETIVOS_OPCOES.map((op) => (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setObjetivo(op.id)}
                  className={`rounded-xl border p-3 text-left transition ${
                    objetivo === op.id
                      ? "border-[var(--accent)] bg-[var(--accent)]/10"
                      : "border-[var(--card-border)]"
                  }`}
                >
                  <div className="text-sm font-semibold">{op.label}</div>
                  <div className="text-xs text-[var(--muted)]">{op.descricao}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => setEtapa(2)}
              className="rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
            >
              Próximo
            </button>
          </div>
        </div>
      )}

      {etapa === 2 && (
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-sm font-semibold">Nível de experiência</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {NIVEL_OPCOES.map((op) => (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setNivel(op.id)}
                  className={`rounded-xl border p-3 text-left transition ${
                    nivel === op.id
                      ? "border-[var(--accent)] bg-[var(--accent)]/10"
                      : "border-[var(--card-border)]"
                  }`}
                >
                  <div className="text-sm font-semibold">{op.label}</div>
                  <div className="text-xs text-[var(--muted)]">{op.descricao}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold">Local de treino</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {LOCAL_OPCOES.map((op) => (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setLocalTreino(op.id)}
                  className={`rounded-xl border p-3 text-left transition ${
                    localTreino === op.id
                      ? "border-[var(--accent)] bg-[var(--accent)]/10"
                      : "border-[var(--card-border)]"
                  }`}
                >
                  <div className="text-sm font-semibold">{op.label}</div>
                  <div className="text-xs text-[var(--muted)]">{op.descricao}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-between pt-2">
            <button
              type="button"
              onClick={() => setEtapa(1)}
              className="rounded-xl border border-[var(--card-border)] px-4 py-2 text-sm font-medium"
            >
              Voltar
            </button>
            <button
              type="button"
              onClick={() => setEtapa(3)}
              className="rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
            >
              Próximo
            </button>
          </div>
        </div>
      )}

      {etapa === 3 && (
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-sm font-semibold">Dias por semana</p>
            <div className="flex flex-wrap gap-2">
              {DIAS_OPCOES.map((op) => (
                <button
                  key={op.dias}
                  type="button"
                  onClick={() => setDiasPorSemana(op.dias)}
                  className={`rounded-xl border px-3 py-2 text-sm font-medium ${
                    diasPorSemana === op.dias
                      ? "border-[var(--accent)] bg-[var(--accent)]/10"
                      : "border-[var(--card-border)]"
                  }`}
                >
                  {op.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold">Tempo por sessão</p>
            <div className="flex flex-wrap gap-2">
              {TEMPO_OPCOES.map((op) => (
                <button
                  key={op.tempo}
                  type="button"
                  onClick={() => setTempoTreino(op.tempo)}
                  className={`rounded-xl border px-3 py-2 text-sm font-medium ${
                    tempoTreino === op.tempo
                      ? "border-[var(--accent)] bg-[var(--accent)]/10"
                      : "border-[var(--card-border)]"
                  }`}
                >
                  {op.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold">Limitações ou desconfortos (opcional)</p>
            <div className="flex flex-wrap gap-2">
              {LIMITACAO_OPCOES.map((op) => {
                const ativa = limitacoes.includes(op.id);
                return (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => toggleLimitacao(op.id)}
                    className={`rounded-xl border px-3 py-2 text-xs font-medium ${
                      ativa
                        ? "border-[var(--accent)] bg-[var(--accent)]/10"
                        : "border-[var(--card-border)]"
                    }`}
                  >
                    {op.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-between pt-2">
            <button
              type="button"
              onClick={() => setEtapa(2)}
              className="rounded-xl border border-[var(--card-border)] px-4 py-2 text-sm font-medium"
            >
              Voltar
            </button>
            <button
              type="button"
              onClick={handleGerar}
              className="rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
            >
              Gerar fichas
            </button>
          </div>
        </div>
      )}

      {etapa === 4 && (
        <div className="space-y-4">
          {avisosGeracao.length > 0 && (
            <div className="rounded-xl border border-[var(--card-border)] p-3 text-xs text-[var(--muted)]">
              {avisosGeracao.map((aviso, idx) => (
                <p key={idx}>{aviso}</p>
              ))}
            </div>
          )}

          <div className="space-y-3">
            {fichasGeradas.map((ficha, idx) => (
              <div
                key={`${ficha.nome}-${idx}`}
                className="rounded-xl border border-[var(--card-border)] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold">{ficha.nome}</h3>
                  <span className="text-xs text-[var(--muted)]">
                    ~{ficha.tempoEstimadoMin} min • {ficha.exercicios.length} exercícios
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">{ficha.descricao}</p>
                <ul className="mt-3 space-y-1 text-sm">
                  {ficha.exercicios.map((ex, i) => (
                    <li key={`${ex.id}-${i}`} className="flex justify-between gap-2">
                      <span>{ex.nome}</span>
                      <span className="text-xs text-[var(--muted)]">
                        {ex.series} séries • {ex.repeticoes} reps
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEtapa(1)}
              className="rounded-xl border border-[var(--card-border)] px-4 py-2 text-sm font-medium"
            >
              Ajustar respostas
            </button>
            <button
              type="button"
              onClick={handleSalvarFichas}
              className="rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
            >
              Salvar fichas
            </button>
          </div>
        </div>
      )}

      <p className="border-t border-[var(--card-border)] pt-3 text-xs text-[var(--muted)]">
        {AVISO_EDUCATIVO}
      </p>
    </section>
  );
}

export default AssistenteTreino;