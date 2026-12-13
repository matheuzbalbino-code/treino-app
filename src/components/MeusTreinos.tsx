"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  useStorageFichas,
  useStorageHistorico,
  carregarFichas,
  carregarHistorico,
  salvarFichas,
  salvarHistorico,
  carregarDadosUsuario,
  salvarDadosUsuario,
  carregarPesos,
  salvarPesos,
  carregarPesoInicial,
  salvarPesoInicial,
  FichaStorage,
  HistoricoSession,
} from "../storage";
import { FichaCard } from "./FichaCard";
import { FichaForm } from "./FichaForm";
import { AssistenteTreino } from "./AssistenteTreino";
import { BottomNav } from "./BottomNav";
import { TreinoExecutando } from "./TreinoExecutando";
import { BibliotecaExercicios } from "./BibliotecaExercicios";
import { Dieta } from "./Dieta";
import { Evolucao } from "./Evolucao";
import { formatarData } from "../storage";
import { ChecklistDiario } from "./ChecklistDiario";
import { ResumoSemanal } from "./ResumoSemanal";
import { BlocoAbdominalCardio } from "./BlocoAbdominalCardio";
import { calcularMelhores, marcarSessoesComPR } from "../lib/pr";
import { carregarTodasRefeicoesDia, salvarTodasRefeicoesDia } from "../lib/refeicoesDia";
import { carregarChecklistTodos, salvarChecklistTodos } from "../lib/checklist";
import { BarChart3, Dumbbell, Search, Sparkles, Trophy } from "lucide-react";
// Etapa 9 — Assinatura (login + paywall + Play Billing + LGPD).
// O gate de acesso vive neste arquivo: sem sessão -> AuthForm;
// com sessão mas sem assinatura ativa -> Paywall; ativa -> o app.
// A ordem dos returns importa: o gate vem ANTES do early return de
// fichaExecutando (quem não pagou não treina) e DEPOIS de todos os
// hooks. Os dados de treino continuam em localStorage (v1).
import { AuthProvider, useAuth } from "../lib/auth";
import { AuthForm } from "./AuthForm";
import { Paywall } from "./Paywall";
import { CookieBanner } from "./CookieBanner";
import { solicitarExclusaoConta } from "../lib/supabase";
import { abrirGerenciamentoAssinatura } from "../lib/billing";

function MeusTreinosConteudo() {
  const { fichas, setFichas, addFicha, removeFicha } = useStorageFichas();
  const { historico, setHistorico, addSession, removeSession } = useStorageHistorico();

  const [activeTab, setActiveTab] = useState<"treinos" | "exercicios" | "dieta" | "evolucao" | "historico" | "config">("treinos");
  const [fichaExecutando, setFichaExecutando] = useState<FichaStorage | null>(null);

  // Modal de Ficha
  const [fichaFormOpen, setFichaFormOpen] = useState(false);
  const [assistenteOpen, setAssistenteOpen] = useState(false);
  const [montado, setMontado] = useState(false);

  // Etapa 9 — sessão e assinatura (o gate usa estes valores).
  const auth = useAuth();
  const [contaMsg, setContaMsg] = useState("");

  useEffect(() => {
    setMontado(true);
  }, []);
  const [fichaEditando, setFichaEditando] = useState<FichaStorage | undefined>(undefined);
  const [arquivoBackup, setArquivoBackup] = useState<string>("");

  const handleSalvarFicha = (ficha: FichaStorage) => {
    const existe = fichas.some((f) => f.id === ficha.id);
    if (existe) {
      setFichas(fichas.map((f) => (f.id === ficha.id ? ficha : f)));
    } else {
      addFicha(ficha);
    }
  };
  const handleSalvarFichasGeradas = (novasFichas: FichaStorage[]) => {
    const lista = [...fichas];
    novasFichas.forEach((nova) => {
      const idx = lista.findIndex((f) => f.id === nova.id);
      if (idx >= 0) lista[idx] = nova;
      else lista.push(nova);
    });
    setFichas(lista);
    setActiveTab("treinos");
  };

  const handleExcluirFicha = (id: string) => {
    if (confirm("Tem certeza que deseja excluir esta ficha de treino?")) {
      removeFicha(id);
    }
  };

  const handleAdicionarExercicioAFicha = (
    fichaId: string,
    exercicioData: { id: string; nome: string; seriesPlanejadas: number }
  ) => {
    setFichas(
      fichas.map((f) => {
        if (f.id !== fichaId) return f;
        const novoExercicio = {
          id: exercicioData.id,
          nome: exercicioData.nome,
          seriesPlanejadas: exercicioData.seriesPlanejadas,
          series: Array.from({ length: exercicioData.seriesPlanejadas }, (_, idx) => ({
            id: `s-${Date.now()}-${idx}`,
            carga: 0,
            repeticoes: 0,
            concluida: false,
          })),
        };
        return {
          ...f,
          exercicios: [...f.exercicios, novoExercicio],
        };
      })
    );
  };

  const handleTreinoConcluido = (sessionData: {
    fichaId: string;
    fichaNome: string;
    volumeTotal: number;
    exercicios: any[];
  }) => {
    const novaSession: HistoricoSession = {
      id: `sessao-${Date.now()}`,
      ...sessionData,
      dataConclusao: new Date(),
    };
    addSession(novaSession);
    setFichaExecutando(null);
    setActiveTab("historico");
  };

  const melhores = useMemo(() => calcularMelhores(historico), [historico]);
  const sessoesComPR = useMemo(() => marcarSessoesComPR(historico), [historico]);

  // Etapa 9 — GATE DE ACESSO (depois de todos os hooks, antes do
  // early return de fichaExecutando). Ordem: configuração ->
  // carregando -> sem sessão -> sem assinatura -> app liberado.
  if (!auth.configurado) {
    return (
      <div className="min-h-screen pb-24 bg-[var(--background)] flex items-start justify-center px-4 pt-16">
        <div className="w-full max-w-md bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-6 space-y-3">
          <h1 className="font-bold text-2xl text-[var(--foreground)]">IronTrack</h1>
          <h2 className="font-bold text-lg text-[var(--foreground)]">Falta configurar o login</h2>
          <p className="text-sm text-[var(--muted)]">
            O app precisa do Supabase configurado para o login funcionar.
            Crie o arquivo <span className="font-mono">.env.local</span> na raiz do projeto com
            <span className="font-mono"> NEXT_PUBLIC_SUPABASE_URL</span> e
            <span className="font-mono"> NEXT_PUBLIC_SUPABASE_ANON_KEY</span> (ver
            etapa-9-assinatura.md, passo 1) e rode <span className="font-mono">npm run dev</span> de novo.
          </p>
        </div>
      </div>
    );
  }

  if (auth.carregando || auth.statusAssinatura === "carregando") {
    return (
      <div className="min-h-screen pb-24 bg-[var(--background)] flex items-center justify-center px-4">
        <p className="text-sm text-[var(--muted)]">Carregando sua conta...</p>
      </div>
    );
  }

  if (!auth.usuario) {
    return <AuthForm />;
  }

  if (auth.statusAssinatura !== "ativa") {
    return <Paywall />;
  }

  if (fichaExecutando) {
    return (
      <TreinoExecutando
        ficha={fichaExecutando}
        historico={historico}
        onVoltar={() => setFichaExecutando(null)}
        onTreinoConcluido={handleTreinoConcluido}
      />
    );
  }

  return (
    <div className="min-h-screen pb-24 bg-[var(--background)]">
      {/* Header */}
      <header className="border-b border-[var(--card-border)] bg-[var(--card)] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent)] flex items-center justify-center shadow-lg shadow-red-900/20">
              <Search className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight text-[var(--foreground)]">
                IronTrack PWA
              </h1>
              <p className="text-xs text-[var(--muted)]">Seu treino de musculação</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setAssistenteOpen(true)}
              className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] px-4 py-2 text-sm font-semibold text-[var(--foreground)] hover:opacity-80 transition-opacity"
            >
              Montar meu treino
            </button>
            <button
              onClick={() => {
                setFichaEditando(undefined);
                setFichaFormOpen(true);
              }}
              className="rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors shadow-lg shadow-red-900/20"
            >
              + Nova Ficha
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 pt-6">
        {assistenteOpen && (
          <div className="mb-6">
            <AssistenteTreino
              onSalvar={handleSalvarFichasGeradas}
              onFechar={() => setAssistenteOpen(false)}
            />
          </div>
        )}
        {activeTab === "treinos" && (
          <div className="space-y-6">
            {!montado ? (
              <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-12 text-center">
                <p className="text-sm text-[var(--muted)]">Carregando seus treinos...</p>
              </div>
            ) : (
              <>
            <ChecklistDiario />
            <div className="flex justify-between items-center">
              <div>
                <h2 className="font-bold text-2xl text-[var(--foreground)]">Suas Fichas</h2>
                <p className="text-sm text-[var(--muted)]">Escolha um treino para começar</p>
              </div>
              <span className="text-xs px-3 py-1 rounded-full bg-[var(--card)] border border-[var(--card-border)] text-[var(--muted)] font-semibold">
                {fichas.length} fichas
              </span>
            </div>

            {fichas.length === 0 ? (
              <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-[var(--card-border)] flex items-center justify-center mx-auto text-[var(--muted)]">
                <p className="text-2xl mb-2"><Dumbbell className="w-6 h-6 mx-auto text-[var(--accent)]" /></p>
                </div>
                <div>
                  <h3 className="font-bold text-lg text-[var(--foreground)]">Nenhuma ficha encontrada</h3>
                  <p className="text-sm text-[var(--muted)]">Crie sua primeira ficha para começar a treinar.</p>
                </div>
                <button
                  onClick={() => {
                    setFichaEditando(undefined);
                    setFichaFormOpen(true);
                  }}
                  className="px-6 py-2.5 rounded-xl bg-[var(--accent)] text-white font-semibold text-sm hover:bg-[var(--accent-hover)]"
                >
                  Criar Ficha Agora
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {fichas.map((ficha) => (
                  <FichaCard
                    key={ficha.id}
                    ficha={ficha}
                    melhores={melhores}
                    onExcluir={handleExcluirFicha}
                    onEditar={(f) => {
                      setFichaEditando(f);
                      setFichaFormOpen(true);
                    }}
                    onIniciar={(f) => setFichaExecutando(f)}
                  />
                ))}
              </div>
            )}

            <BlocoAbdominalCardio />
              </>
            )}
          </div>
        )}

        {activeTab === "exercicios" && (
          <BibliotecaExercicios
            fichas={fichas}
            onAdicionarAoTreino={handleAdicionarExercicioAFicha}
          />
        )}

        {activeTab === "dieta" && <Dieta />}
        {activeTab === "evolucao" && <Evolucao />}

        {activeTab === "historico" && (
          <div className="space-y-6">
            <ResumoSemanal historico={historico} />
            <div>
              <h2 className="font-bold text-2xl text-[var(--foreground)]">Histórico de Treinos</h2>
              <p className="text-sm text-[var(--muted)]">Sessões concluídas e volume levantado</p>
            </div>

            {historico.length === 0 ? (
              <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-12 text-center space-y-3">
                <div className="w-16 h-16 rounded-full bg-[var(--card-border)] flex items-center justify-center mx-auto text-[var(--muted)]">
                  <BarChart3 className="w-6 h-6 mx-auto text-[var(--accent)]" />
                </div>
                <h3 className="font-bold text-lg text-[var(--foreground)]">Nenhum treino concluído</h3>
                <p className="text-sm text-[var(--muted)]">Finalize um treino para registrar seu volume e evolução aqui.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {historico.map((session) => (
                  <div
                    key={session.id}
                    className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-5 flex justify-between items-center"
                  >
                    <div>
                      <span className="text-xs text-[var(--muted)]">
                        {formatarData(session.dataConclusao)}
                      </span>
                      <h3 className="font-bold text-lg text-[var(--foreground)]">
                        {session.fichaNome}
                      </h3>
                      <p className="text-sm text-[var(--muted)] mt-1">
                        {session.exercicios.length} exercícios realizados
                      </p>
                      {(() => {
                        const prs = sessoesComPR.get(session.id);
                        if (!prs || prs.length === 0) return null;
                        return (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {prs.map((pr) => (
                              <span
                                key={pr.exercicioId}
                                className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-400"
                              >
                                <Trophy className="w-3 h-3" />
                                PR {pr.exercicioNome}: {pr.carga} kg × {pr.repeticoes}
                              </span>
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-[var(--muted)] uppercase tracking-wider block">Volume</span>
                      <span className="font-extrabold text-xl text-[var(--accent)] tabular-nums">
                        {session.volumeTotal} kg
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "config" && (
          <div className="space-y-6">
            <div>
              <h2 className="font-bold text-2xl text-[var(--foreground)]">Configurações & Backup</h2>
              <p className="text-sm text-[var(--muted)]">Gerencie seus dados e exporte backups</p>
            </div>

            <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-6 space-y-6">
              <div>
                <h3 className="font-bold text-lg text-[var(--foreground)] mb-1">Exportar Backup (JSON)</h3>
                <p className="text-sm text-[var(--muted)] mb-4">
                  Baixe um arquivo versão 2.0 contendo fichas, histórico, dados do usuário, pesos, peso inicial, checklist e refeições registradas.
                </p>
                <button
                  onClick={() => {
                    const data = {
                      fichas: carregarFichas(),
                      historico: carregarHistorico(),
                      dadosUsuario: carregarDadosUsuario(),
                      pesos: carregarPesos(),
                      pesoInicial: carregarPesoInicial(),
                      refeicoesDia: carregarTodasRefeicoesDia(),
                      checklist: carregarChecklistTodos(),
                      versao: "2.0",
                      dataExportacao: new Date().toISOString(),
                    };
                    const blob = new Blob([JSON.stringify(data, null, 2)], {
                      type: "application/json",
                    });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `irontrack-backup-${new Date().toISOString().split("T")[0]}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[var(--card-border)] text-[var(--foreground)] font-semibold text-sm hover:bg-[var(--card)] border border-[var(--card-border)]"
                >
                  Exportar Dados (JSON)
                </button>
              </div>

              <hr className="border-[var(--card-border)]" />

              <div>
                <h3 className="font-bold text-lg text-[var(--foreground)] mb-1">Importar Backup (JSON)</h3>
                <p className="text-sm text-[var(--muted)] mb-4">
                  Restaure suas fichas e histórico a partir de um arquivo de backup exportado anteriormente.
                </p>
                <input
                  id="import-backup-input"
                  type="file"
                  accept=".json"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setArquivoBackup(file.name);
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      try {
                        const json = JSON.parse(event.target?.result as string);
                        if (!json || typeof json !== "object" || Array.isArray(json)) {
                          alert("Arquivo inválido: não é um backup do IronTrack.");
                          return;
                        }
                        if (json.versao && json.versao !== "1.0" && json.versao !== "2.0") {
                          alert("Versão de backup não suportada: " + String(json.versao));
                          return;
                        }
                        if (json.fichas && !Array.isArray(json.fichas)) {
                          alert("Arquivo inválido: fichas fora do formato esperado.");
                          return;
                        }
                        if (json.historico && !Array.isArray(json.historico)) {
                          alert("Arquivo inválido: histórico fora do formato esperado.");
                          return;
                        }
                        if (json.pesos && !Array.isArray(json.pesos)) {
                          alert("Arquivo inválido: pesos fora do formato esperado.");
                          return;
                        }
                        if (
                          json.dadosUsuario &&
                          (typeof json.dadosUsuario !== "object" ||
                            typeof json.dadosUsuario.pesoAtual !== "number" ||
                            typeof json.dadosUsuario.pesoMeta !== "number")
                        ) {
                          alert("Arquivo inválido: dados do usuário fora do formato esperado.");
                          return;
                        }
                        if (
                          json.pesoInicial !== undefined &&
                          json.pesoInicial !== null &&
                          typeof json.pesoInicial !== "number"
                        ) {
                          alert("Arquivo inválido: peso inicial fora do formato esperado.");
                          return;
                        }
                        if (!json.fichas && !json.historico && !json.dadosUsuario && !json.pesos) {
                          alert("Arquivo inválido: nenhum dado reconhecido no backup.");
                          return;
                        }
                        if (
                          !confirm(
                            "Importar este backup vai SUBSTITUIR todos os dados atuais do app (fichas, histórico, dados, pesos, checklist e refeições). Continuar?"
                          )
                        ) {
                          return;
                        }
                        if (json.fichas) {
                          salvarFichas(json.fichas);
                          setFichas(json.fichas);
                        }
                        if (json.historico) {
                          salvarHistorico(json.historico);
                          setHistorico(json.historico);
                        }
                        if (json.dadosUsuario) {
                          salvarDadosUsuario(json.dadosUsuario);
                        }
                        if (json.pesos) {
                          salvarPesos(json.pesos);
                        }
                        if (json.pesoInicial !== undefined) {
                          salvarPesoInicial(json.pesoInicial);
                        }
                        if (json.refeicoesDia) {
                          salvarTodasRefeicoesDia(json.refeicoesDia);
                        }
                        if (json.checklist) {
                          salvarChecklistTodos(json.checklist);
                        }
                        alert("Backup importado com sucesso! O app vai recarregar para aplicar os dados.");
                        window.location.reload();
                      } catch (err) {
                        alert("Erro ao ler o arquivo JSON de backup.");
                      }
                    };
                    reader.readAsText(file);
                    e.target.value = "";
                  }}
                  className="hidden"
                />

                <label
                  htmlFor="import-backup-input"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors"
                >
                  Escolher arquivo
                </label>

                {arquivoBackup !== "" && (
                  <p className="mt-2 text-xs text-[var(--muted)]">Arquivo selecionado: {arquivoBackup}</p>
                )}
              </div>
            </div>

            {/* Etapa 9 — Minha conta (login + assinatura + LGPD) */}
            <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-6 space-y-4">
              <div>
                <h3 className="font-bold text-lg text-[var(--foreground)] mb-1">Minha conta</h3>
                <p className="text-sm text-[var(--muted)]">
                  E-mail: <span className="font-semibold text-[var(--foreground)]">{auth.usuario?.email ?? "—"}</span>
                </p>
                <p className="text-sm text-[var(--muted)]">
                  Assinatura:{" "}
                  <span className="font-semibold text-[var(--foreground)]">
                    {auth.statusAssinatura === "ativa" ? "Ativa" : "Inativa"}
                    {auth.detalheAssinatura?.emPeriodoIntro ? " (período de amostra)" : ""}
                  </span>
                </p>
                {auth.detalheAssinatura?.proximaCobranca && (
                  <p className="text-sm text-[var(--muted)]">
                    Próxima cobrança:{" "}
                    <span className="font-semibold text-[var(--foreground)]">
                      {new Date(auth.detalheAssinatura.proximaCobranca).toLocaleDateString("pt-BR")}
                    </span>
                  </p>
                )}
                <p className="text-xs text-[var(--muted)] mt-1">
                  Cobrança pela Google Play (R$ 1,99 nos 7 dias de amostra, depois R$ 19,90/mês). O app nunca vê seus dados de cartão.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void abrirGerenciamentoAssinatura()}
                  className="px-4 py-2.5 rounded-xl bg-[var(--card-border)] text-[var(--foreground)] font-semibold text-sm hover:opacity-80 border border-[var(--card-border)]"
                >
                  Gerenciar assinatura
                </button>
                <button
                  type="button"
                  onClick={() => void auth.atualizarAssinatura()}
                  className="px-4 py-2.5 rounded-xl bg-[var(--card-border)] text-[var(--foreground)] font-semibold text-sm hover:opacity-80 border border-[var(--card-border)]"
                >
                  Atualizar status
                </button>
                <button
                  type="button"
                  onClick={() => void auth.sair()}
                  className="px-4 py-2.5 rounded-xl bg-[var(--card-border)] text-[var(--foreground)] font-semibold text-sm hover:opacity-80 border border-[var(--card-border)]"
                >
                  Sair da conta
                </button>
              </div>

              <hr className="border-[var(--card-border)]" />

              <div className="space-y-2">
                <p className="text-sm text-[var(--muted)]">
                  <a href="/privacidade" className="underline text-[var(--foreground)]">Política de Privacidade</a>
                  {" · "}
                  <a href="/termos" className="underline text-[var(--foreground)]">Termos de Uso</a>
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!auth.usuario) return;
                      if (
                        !confirm(
                          "Solicitar a exclusão da sua conta e dos seus dados? A conta será apagada e você sairá do app. Seus treinos deste aparelho continuam aqui até você apagar os dados locais ou desinstalar o app."
                        )
                      ) {
                        return;
                      }
                      setContaMsg("Enviando pedido...");
                      solicitarExclusaoConta(auth.usuario.id)
                        .then(() => {
                          setContaMsg("Pedido registrado. Sua conta será excluída e você vai sair agora.");
                          void auth.sair();
                        })
                        .catch((e: unknown) => {
                          setContaMsg(e instanceof Error ? e.message : "Não foi possível registrar o pedido.");
                        });
                    }}
                    className="px-4 py-2.5 rounded-xl border border-red-500/40 bg-red-500/10 text-red-400 font-semibold text-sm hover:opacity-80"
                  >
                    Solicitar exclusão da minha conta
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        !confirm(
                          "Apagar TODOS os dados do IronTrack deste aparelho (fichas, histórico, dieta, pesos)? Isso também sai da sua conta neste aparelho. Não dá para desfazer."
                        )
                      ) {
                        return;
                      }
                      try {
                        window.localStorage.clear();
                      } catch {
                        // Sem localStorage, nada a apagar.
                      }
                      window.location.reload();
                    }}
                    className="px-4 py-2.5 rounded-xl border border-[var(--card-border)] text-[var(--foreground)] font-semibold text-sm hover:opacity-80"
                  >
                    Apagar dados locais deste aparelho
                  </button>
                </div>
                {contaMsg !== "" && (
                  <p className="text-sm text-[var(--muted)]">{contaMsg}</p>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <FichaForm
        isOpen={fichaFormOpen}
        setIsOpen={setFichaFormOpen}
        fichaEditando={fichaEditando}
        onSalvar={handleSalvarFicha}
        onCancelar={() => setFichaFormOpen(false)}
      />

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}

// Etapa 9 — o AuthProvider envolve o conteúdo para que o gate
// (useAuth) funcione sem tocar em app/page.tsx. O CookieBanner
// fica fora do provider porque só usa localStorage.
export default function MeusTreinos() {
  return (
    <>
      <AuthProvider>
        <MeusTreinosConteudo />
      </AuthProvider>
      <CookieBanner />
    </>
  );
}