"use client";

import React, { useState, useMemo } from "react";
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

export default function MeusTreinos() {
  const { fichas, setFichas, addFicha, removeFicha } = useStorageFichas();
  const { historico, setHistorico, addSession, removeSession } = useStorageHistorico();

  const [activeTab, setActiveTab] = useState<"treinos" | "exercicios" | "dieta" | "evolucao" | "historico" | "config">("treinos");
  const [fichaExecutando, setFichaExecutando] = useState<FichaStorage | null>(null);

  // Modal de Ficha
  const [fichaFormOpen, setFichaFormOpen] = useState(false);
  const [assistenteOpen, setAssistenteOpen] = useState(false);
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
      </header>

      <main className="max-w-4xl mx-auto p-4 pt-6">
        {activeTab === "treinos" && (
          <div className="space-y-6">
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
                  ðŸ“Š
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