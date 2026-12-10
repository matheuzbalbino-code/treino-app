"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles, ChevronLeft, ChevronRight, Check, X,
  Dumbbell, Clock, Target, AlertTriangle, Save, RotateCcw,
} from "lucide-react";
import type { ExerciseItem } from "../lib/exercises";
import {
  gerarFichas, converterParaFichas, AVISO_EDUCATIVO, REGRAS_OBJETIVO,
  OBJETIVOS_OPCOES, DIAS_OPCOES, TEMPO_OPCOES, NIVEL_OPCOES,
  LOCAL_OPCOES, LIMITACAO_OPCOES, LIMITACOES,
} from "../lib/workoutGenerator";
import type {
  PerfilGerador, Objetivo, Nivel, LocalTreino, TempoTreino,
  LimitacaoId, FichaGerada, EstatisticasBase,
} from "../lib/workoutGenerator";
import type { FichaStorage } from "../storage";
import { useStorageDadosUsuario } from "../storage";

interface AssistenteTreinoProps {
  fichasExistentes: FichaStorage[];
  onSalvar: (fichas: FichaStorage[]) => void;
  onFechar: () => void;
}

const TITULOS_PASSOS = [
  "Qual é o seu objetivo?",
  "Quantos dias por semana?",
  "Quanto tempo por treino?",
  "Qual é o seu nível?",
  "Onde você treina?",
  "Alguma limitação ou lesão?",
];

function Opcao({
  selecionado, onClick, titulo, subtitulo,
}: {
  selecionado: boolean; onClick: () => void; titulo: string; subtitulo?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "w-full text-left rounded-2xl border p-4 transition-all " +
        (selecionado
          ? "border-[var(--accent)] bg-[var(--accent)]/10 shadow-lg shadow-red-900/20"
          : "border-[var(--card-border)] bg-[var(--card)] hover:border-[var(--muted)]")
      }
    >
      <span className="flex items-center justify-between gap-2">
        <span className="font-bold text-base text-[var(--foreground)]">{titulo}</span>
        {selecionado && (
          <span className="w-6 h-6 rounded-full bg-[var(--accent)] flex items-center justify-center shrink-0">
            <Check className="w-4 h-4 text-white" />
          </span>
        )}
      </span>
      {subtitulo && <span className="block text-sm text-[var(--muted)] mt-1">{subtitulo}</span>}
    </button>
  );
}
export function AssistenteTreino({ fichasExistentes, onSalvar, onFechar }: AssistenteTreinoProps) {
  const { dados } = useStorageDadosUsuario();
  const [passo, setPasso] = useState(0);
  const [objetivo, setObjetivo] = useState<Objetivo>(dados.pesoAtual > dados.pesoMeta ? "definicao" : "hipertrofia");
  const [dias, setDias] = useState<3 | 4 | 5 | 6>(3);
  const [tempo, setTempo] = useState<TempoTreino>(45);
  const [nivel, setNivel] = useState<Nivel>("iniciante");
  const [local, setLocal] = useState<LocalTreino>("academia");
  const [limitacoes, setLimitacoes] = useState<LimitacaoId[]>([]);
  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroCarregar, setErroCarregar] = useState(false);
  const [resultado, setResultado] = useState<{ fichas: FichaGerada[]; stats: EstatisticasBase; avisos: string[] } | null>(null);
  const [salvo, setSalvo] = useState(false);

  const carregarExercicios = () => {
    setCarregando(true);
    setErroCarregar(false);
    fetch("/data/exercises.json")
      .then((res) => res.json())
      .then((data) => { setExercises(data); setCarregando(false); })
      .catch(() => { setErroCarregar(true); setCarregando(false); });
  };

  useEffect(() => { carregarExercicios(); }, []);

  const toggleLimitacao = (id: LimitacaoId) => {
    setLimitacoes((atuais) => (atuais.includes(id) ? atuais.filter((l) => l !== id) : [...atuais, id]));
  };

  const handleGerar = () => {
    setResultado(gerarFichas({ objetivo, diasPorSemana: dias, tempoMin: tempo, nivel, local, limitacoes }, exercises));
    setPasso(6);
  };

  const handleSalvar = () => {
    if (!resultado) return;
    const fichas = converterParaFichas(resultado.fichas);
    const nomesExistentes = new Set(fichasExistentes.map((f) => f.nome));
    const fichasFinais = fichas.map((f) => {
      let nome = f.nome;
      let n = 2;
      while (nomesExistentes.has(nome)) { nome = f.nome + " (" + n + ")"; n++; }
      nomesExistentes.add(nome);
      return { ...f, nome };
    });
    onSalvar(fichasFinais);
    setSalvo(true);
  };

  const regra = REGRAS_OBJETIVO[objetivo];

  if (carregando) {
    return (
      <div className="min-h-screen pb-24 bg-[var(--background)] flex items-center justify-center">
        <div className="text-center space-y-3 px-4">
          <div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-[var(--muted)]">Carregando base de exercícios...</p>
        </div>
      </div>
    );
  }

  if (erroCarregar) {
    return (
      <div className="min-h-screen pb-24 bg-[var(--background)] flex items-center justify-center">
        <div className="text-center space-y-4 px-4 max-w-sm">
          <h2 className="font-bold text-xl text-[var(--foreground)]">Não consegui carregar os exercícios</h2>
          <p className="text-sm text-[var(--muted)]">Verifique sua conexão e tente novamente.</p>
          <button type="button" onClick={carregarExercicios} className="px-6 py-2.5 rounded-xl bg-[var(--accent)] text-white font-semibold text-sm">
            Tentar novamente
          </button>
          <button type="button" onClick={onFechar} className="block mx-auto text-sm text-[var(--muted)] underline">
            Voltar para Treinos
          </button>
        </div>
      </div>
    );
  }

  if (salvo) {
    return (
      <div className="min-h-screen pb-24 bg-[var(--background)] flex items-center justify-center">
        <div className="text-center space-y-4 px-4 max-w-sm">
          <div className="w-16 h-16 rounded-full bg-[var(--accent)] flex items-center justify-center mx-auto">
            <Check className="w-8 h-8 text-white" />
          </div>
          <h2 className="font-bold text-xl text-[var(--foreground)]">Treino salvo nas Minhas Fichas!</h2>
          <p className="text-sm text-[var(--muted)]">
            Suas fichas já aparecem na aba Treinos. Você pode editar cada uma, trocar exercícios e começar a treinar agora mesmo.
          </p>
          <button type="button" onClick={onFechar} className="px-6 py-2.5 rounded-xl bg-[var(--accent)] text-white font-semibold text-sm">
            Voltar para Treinos
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 bg-[var(--background)]">
      <header className="border-b border-[var(--card-border)] bg-[var(--card)] sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent)] flex items-center justify-center shadow-lg shadow-red-900/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight text-[var(--foreground)]">Assistente de Treino</h1>
              <p className="text-xs text-[var(--muted)]">
                {passo < 6 ? "Passo " + (passo + 1) + " de 6" : "Revise seu treino antes de salvar"}
              </p>
            </div>
          </div>
          <button type="button" onClick={onFechar} aria-label="Fechar assistente" className="w-10 h-10 rounded-xl bg-[var(--card-border)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)]">
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 pt-6 space-y-6">
        {passo < 6 && (
          <div className="flex gap-1.5">
            {TITULOS_PASSOS.map((_, i) => (
              <div key={i} className={"h-1.5 flex-1 rounded-full " + (i <= passo ? "bg-[var(--accent)]" : "bg-[var(--card-border)]")} />
            ))}
          </div>
        )}

        {passo === 0 && (
          <div className="space-y-4">
            <h2 className="font-bold text-2xl text-[var(--foreground)]">{TITULOS_PASSOS[0]}</h2>
            {OBJETIVOS_OPCOES.map((op) => (
              <Opcao key={op.id} selecionado={objetivo === op.id} onClick={() => setObjetivo(op.id)} titulo={op.label} subtitulo={op.descricao} />
            ))}
          </div>
        )}

        {passo === 1 && (
          <div className="space-y-4">
            <h2 className="font-bold text-2xl text-[var(--foreground)]">{TITULOS_PASSOS[1]}</h2>
            {DIAS_OPCOES.map((op) => (
              <Opcao key={op.dias} selecionado={dias === op.dias} onClick={() => setDias(op.dias)} titulo={op.label} subtitulo={op.divisao} />
            ))}
          </div>
        )}

        {passo === 2 && (
          <div className="space-y-4">
            <h2 className="font-bold text-2xl text-[var(--foreground)]">{TITULOS_PASSOS[2]}</h2>
            <p className="text-sm text-[var(--muted)]">
              O tempo define quantos exercícios cabem em cada treino: 30 min são 4 exercícios, 45 min são 5 e 60 min são 6.
            </p>
            {TEMPO_OPCOES.map((op) => (
              <Opcao key={op.tempo} selecionado={tempo === op.tempo} onClick={() => setTempo(op.tempo)} titulo={op.label} subtitulo={op.exercicios + " exercícios por treino"} />
            ))}
          </div>
        )}

        {passo === 3 && (
          <div className="space-y-4">
            <h2 className="font-bold text-2xl text-[var(--foreground)]">{TITULOS_PASSOS[3]}</h2>
            {NIVEL_OPCOES.map((op) => (
              <Opcao key={op.id} selecionado={nivel === op.id} onClick={() => setNivel(op.id)} titulo={op.label} subtitulo={op.descricao} />
            ))}
          </div>
        )}

        {passo === 4 && (
          <div className="space-y-4">
            <h2 className="font-bold text-2xl text-[var(--foreground)]">{TITULOS_PASSOS[4]}</h2>
            {LOCAL_OPCOES.map((op) => (
              <Opcao key={op.id} selecionado={local === op.id} onClick={() => setLocal(op.id)} titulo={op.label} subtitulo={op.descricao} />
            ))}
          </div>
        )}

        {passo === 5 && (
          <div className="space-y-4">
            <h2 className="font-bold text-2xl text-[var(--foreground)]">{TITULOS_PASSOS[5]}</h2>
            <p className="text-sm text-[var(--muted)]">
              Toque nas opções que se aplicam a você. Os exercícios contraindicados serão removidos do treino. Pode marcar mais de uma — ou nenhuma.
            </p>
            <div className="flex flex-wrap gap-2">
              {LIMITACAO_OPCOES.map((op) => {
                const ativo = limitacoes.includes(op.id);
                return (
                  <button key={op.id} type="button" onClick={() => toggleLimitacao(op.id)} className={"px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all " + (ativo ? "bg-[var(--accent)] text-white border-[var(--accent)]" : "bg-[var(--card)] text-[var(--foreground)] border-[var(--card-border)]")}>
                    {op.label}
                  </button>
                );
              })}
            </div>
            {limitacoes.length > 0 && (
              <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-1">
                {limitacoes.map((id) => (<p key={id} className="text-sm text-amber-200">{LIMITACOES[id].aviso}</p>))}
              </div>
            )}
            <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 flex gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <p className="text-sm text-[var(--muted)]">{AVISO_EDUCATIVO}</p>
            </div>
          </div>
        )}

        {passo === 6 && resultado && (
          <div className="space-y-6">
            <div>
              <h2 className="font-bold text-2xl text-[var(--foreground)]">Seu treino está pronto para revisar</h2>
              <p className="text-sm text-[var(--muted)]">
                Confira as fichas abaixo. Nada foi salvo ainda — só vai para as Minhas Fichas quando você tocar em Salvar.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 space-y-2">
              <p className="text-sm text-[var(--foreground)] flex items-center gap-2">
                <Target className="w-4 h-4 text-[var(--accent)]" />
                <span className="font-semibold">{regra.label}</span>
                <span className="text-[var(--muted)]">• {resultado.fichas.length}x por semana</span>
              </p>
              <p className="text-sm text-[var(--muted)]">{regra.descricao}</p>
              <p className="text-xs text-[var(--muted)]">
                Base: {resultado.stats.validos} exercícios válidos de {resultado.stats.total} no total ({resultado.stats.ignoradosCategoria} fora da categoria força, {resultado.stats.ignoradosSemEquipamento} sem equipamento, {resultado.stats.ignoradosSemMusculo} sem músculo definido — ignorados pelo motor).
              </p>
              {regra.incluirCardio && (
                <p className="text-xs text-[var(--muted)]">Não esqueça o cardio do dia no bloco de Abdômen &amp; Core da aba Treinos.</p>
              )}
            </div>

            {resultado.avisos.length > 0 && (
              <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-1">
                {resultado.avisos.map((aviso, i) => (
                  <p key={i} className="text-sm text-amber-200 flex gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{aviso}</span>
                  </p>
                ))}
              </div>
            )}

            {resultado.fichas.map((ficha) => (
              <div key={ficha.nome} className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-lg text-[var(--foreground)]">{ficha.nome}</h3>
                    <p className="text-sm text-[var(--muted)]">{ficha.descricao}</p>
                  </div>
                  <span className="text-xs px-3 py-1 rounded-full bg-[var(--card-border)] text-[var(--muted)] font-semibold whitespace-nowrap flex items-center gap-1">
                    <Clock className="w-3 h-3" />≈ {ficha.tempoEstimadoMin} min
                  </span>
                </div>
                <ul className="space-y-2">
                  {ficha.exercicios.map((ex) => (
                    <li key={ex.id} className="rounded-xl bg-[var(--background)] border border-[var(--card-border)] p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-[var(--foreground)] flex items-center gap-2">
                          <Dumbbell className="w-4 h-4 text-[var(--accent)] shrink-0" />
                          {ex.nome}
                        </span>
                        <span className="text-xs font-bold text-[var(--accent)] whitespace-nowrap">{ex.series}x {ex.repeticoes}</span>
                      </div>
                      <p className="text-xs text-[var(--muted)] mt-1">
                        Descanso {ex.descansoLabel}{ex.technique ? " • " + ex.technique : ""}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 flex gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <p className="text-sm text-[var(--muted)]">{AVISO_EDUCATIVO}</p>
            </div>
          </div>
        )}

        {passo < 6 && (
          <div className="flex gap-3 pt-2">
            {passo > 0 && (
              <button type="button" onClick={() => setPasso(passo - 1)} className="px-5 py-3 rounded-xl bg-[var(--card)] border border-[var(--card-border)] text-[var(--foreground)] font-semibold text-sm flex items-center gap-1">
                <ChevronLeft className="w-4 h-4" /> Voltar
              </button>
            )}
            {passo < 5 ? (
              <button type="button" onClick={() => setPasso(passo + 1)} className="flex-1 px-5 py-3 rounded-xl bg-[var(--accent)] text-white font-semibold text-sm flex items-center justify-center gap-1">
                Continuar <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button type="button" onClick={handleGerar} disabled={exercises.length === 0} className="flex-1 px-5 py-3 rounded-xl bg-[var(--accent)] text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50">
                <Sparkles className="w-4 h-4" /> Gerar meu treino
              </button>
            )}
          </div>
        )}

        {passo === 6 && resultado && (
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => { setResultado(null); setPasso(0); }} className="px-5 py-3 rounded-xl bg-[var(--card)] border border-[var(--card-border)] text-[var(--foreground)] font-semibold text-sm flex items-center gap-1">
              <RotateCcw className="w-4 h-4" /> Ajustar respostas
            </button>
            <button type="button" onClick={handleSalvar} className="flex-1 px-5 py-3 rounded-xl bg-[var(--accent)] text-white font-semibold text-sm flex items-center justify-center gap-2">
              <Save className="w-4 h-4" /> Salvar nas Minhas Fichas
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
