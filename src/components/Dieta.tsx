"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  Apple,
  Cake,
  Calculator,
  Droplets,
  Flame,
  Moon,
  Pizza,
  Sun,
  UtensilsCrossed,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useStorageDadosUsuario } from "../storage";
import { useRefeicoesDia } from "../lib/refeicoesDia";
import { sincronizarCaloriasChecklist, hojeISO } from "../lib/checklist";
import {
  calcularAguaDiariaMl,
  calcularAjusteCalorico,
  calcularDiasParaMeta,
  calcularMetaPorObjetivo,
  calcularPerdaKgEmDias,
  calcularPesoEstimado,
  calcularProteinaDiaria,
  calcularTDEE,
  classificarImpactoRefeicao,
  formatarLitros,
  NIVEIS_ATIVIDADE,
  OBJETIVOS_DIETA,
  type ObjetivoDieta,
} from "../lib/nutrition";
import {
  ALIMENTOS_DEFICIT,
  CATEGORIAS_REFEICOES,
  CHEAT_MEALS,
  EXERCICIOS_DEFICIT,
  HORARIOS_AGUA,
  PASSOS_DEFICIT,
  PLANO_SEMANAL_CARDIO,
  REGRAS_CHEAT,
  SOBREMESAS,
  TROCAS_CALORIAS,
} from "../lib/meals";
import type { OpcaoRefeicao } from "../lib/meals";

type AbaDieta = "refeicoes" | "sobremesas" | "cheats" | "deficit" | "agua" | "calc";

const ABAS: { key: AbaDieta; label: string }[] = [
  { key: "refeicoes", label: "Refeições" },
  { key: "sobremesas", label: "Sobremesas" },
  { key: "cheats", label: "Cheats" },
  { key: "deficit", label: "Déficit" },
  { key: "agua", label: "Água" },
  { key: "calc", label: "Calc" },
];

const ICONES_CATEGORIA: Record<string, LucideIcon> = {
  pre: Zap,
  cafe: Sun,
  almoco: UtensilsCrossed,
  tarde: Apple,
  jantar: Moon,
};

const COR_NIVEL: Record<string, string> = {
  liberado: "#4CAF50",
  moderado: "#FF9800",
  controle: "#e63946",
};

const COR_IMPACTO: Record<string, string> = {
  positivo: "#4CAF50",
  neutro: "#FF9800",
  negativo: "#E11D48",
};

const ORIENTACAO_OBJETIVO: Record<ObjetivoDieta, string> = {
  perder:
    "Meta abaixo do seu gasto (déficit) para perder gordura, com proteína alta para preservar o músculo enquanto o peso desce.",
  manter:
    "Meta igual ao seu gasto diário para manter o peso, com proteína suficiente para segurar a massa muscular.",
  ganhar:
    "Meta um pouco acima do seu gasto (superávit leve de +300 kcal) com proteína alta e treino pesado: ganho de massa limpo e gradual, sem acumular gordura à toa.",
};

function Chip({ children, cor }: { children: ReactNode; cor: string }) {
  return (
    <span
      className="inline-block rounded-md border px-2 py-0.5 text-[10px] font-bold tracking-wide"
      style={{ background: `${cor}22`, color: cor, borderColor: `${cor}44` }}
    >
      {children}
    </span>
  );
}

function TituloSecao({ children }: { children: ReactNode }) {
  return (
    <div className="text-[11px] font-bold tracking-[3px] text-[var(--accent)]">
      {children}
    </div>
  );
}

function CartaoResumo({ label, valor, cor }: { label: string; valor: string; cor: string }) {
  return (
    <div
      className="flex-1 min-w-[30%] rounded-xl border px-2 py-3 text-center"
      style={{ background: `${cor}18`, borderColor: `${cor}44` }}
    >
      <div className="text-base font-black" style={{ color: cor }}>
        {valor}
      </div>
      <div className="mt-1 text-[9px] font-semibold tracking-wider text-[var(--muted)]">
        {label}
      </div>
    </div>
  );
}

export function Dieta() {
  const { dados, setDados } = useStorageDadosUsuario();
  const [aba, setAba] = useState<AbaDieta>("refeicoes");
  const [somenteBudget, setSomenteBudget] = useState(false);
  const [categoriaAberta, setCategoriaAberta] = useState<string | null>(null);
  const [opcaoAberta, setOpcaoAberta] = useState<string | null>(null);
  const [sobremesaAberta, setSobremesaAberta] = useState<string | null>(null);
  const [cheatAberto, setCheatAberto] = useState<string | null>(null);

  const [kcalRefeicao, setKcalRefeicao] = useState("");
  const [proteinaRefeicao, setProteinaRefeicao] = useState("");
  const [carboRefeicao, setCarboRefeicao] = useState("");
  const [periodoDias, setPeriodoDias] = useState(30);

  const objetivo: ObjetivoDieta = dados.objetivoDieta ?? "perder";
  const ajusteCalorico = calcularAjusteCalorico(objetivo, dados.deficitDiario);

  const tdee = useMemo(
    () => calcularTDEE(dados.pesoAtual, dados.nivelAtividade),
    [dados.pesoAtual, dados.nivelAtividade]
  );
  const metaDiaria = useMemo(
    () => calcularMetaPorObjetivo(tdee, objetivo, dados.deficitDiario),
    [tdee, objetivo, dados.deficitDiario]
  );
  const proteinaDiaria = useMemo(
    () => calcularProteinaDiaria(dados.pesoAtual, objetivo),
    [dados.pesoAtual, objetivo]
  );
  const aguaMl = useMemo(() => calcularAguaDiariaMl(dados.pesoAtual), [dados.pesoAtual]);
  const diasParaMeta = useMemo(
    () => calcularDiasParaMeta(dados.pesoAtual, dados.pesoMeta, dados.deficitDiario),
    [dados.pesoAtual, dados.pesoMeta, dados.deficitDiario]
  );

  const horariosAgua = useMemo(() => {
    const fator = aguaMl / 2600;
    const escalados = HORARIOS_AGUA.map((h) => ({
      ...h,
      ml: Math.round((h.ml * fator) / 50) * 50,
    }));
    const soma = escalados.reduce((acc, h) => acc + h.ml, 0);
    const diff = aguaMl - soma;
    if (diff !== 0) {
      const maior = escalados.reduce((a, b) => (b.ml > a.ml ? b : a));
      maior.ml += diff;
    }
    return escalados;
  }, [aguaMl]);

  const kcalNum = parseFloat(kcalRefeicao.replace(",", "."));
  const protNum = parseFloat(proteinaRefeicao.replace(",", "."));
  const carbNum = parseFloat(carboRefeicao.replace(",", "."));
  const resultadoCalc =
    !Number.isNaN(kcalNum) && kcalNum > 0
      ? classificarImpactoRefeicao(kcalNum, metaDiaria)
      : null;
  const gorduraEstimada =
    resultadoCalc && !Number.isNaN(protNum) && !Number.isNaN(carbNum)
      ? Math.max(0, Math.round((kcalNum - protNum * 4 - carbNum * 4) / 9))
      : null;

  const perdaKg = calcularPerdaKgEmDias(dados.deficitDiario, periodoDias);
  const pesoEstimado = calcularPesoEstimado(dados.pesoAtual, dados.deficitDiario, periodoDias);
  const atingiuMeta = pesoEstimado <= dados.pesoMeta;

  const {
    lista: refeicoesHoje,
    adicionar: adicionarRefeicaoDia,
    remover: removerRefeicaoDia,
    limparDia,
    totais: totaisHoje,
  } = useRefeicoesDia();

  const sincronizarCaloriasDoDia = (totalKcal: number) => {
    const atingiu = metaDiaria > 0 && totalKcal >= Math.round(metaDiaria * 0.9);
    sincronizarCaloriasChecklist(hojeISO(), atingiu);
  };

  const toggleRefeicaoDia = (categoriaId: string, op: OpcaoRefeicao) => {
    const chave = `${categoriaId}-${op.nome}`;
    const jaMarcada = refeicoesHoje.some((r) => r.id === chave);
    const novaLista = jaMarcada
      ? removerRefeicaoDia(chave)
      : adicionarRefeicaoDia({
          id: chave,
          categoriaId,
          nome: op.nome,
          kcal: op.kcal,
          proteina: op.proteina,
          carbo: op.carbo,
        });
    const totalKcal = novaLista.reduce((acc, r) => acc + r.kcal, 0);
    sincronizarCaloriasDoDia(totalKcal);
  };

  const numeroOuNulo = (valor: string): number | null => {
    if (valor.trim() === "") return null;
    const n = parseFloat(valor.replace(",", "."));
    return Number.isNaN(n) ? null : n;
  };

  return (
    <div className="space-y-6 pb-32">
      <div>
        <h2 className="font-bold text-2xl text-[var(--foreground)] flex items-center gap-2">
          <UtensilsCrossed className="w-6 h-6 text-[var(--accent)]" />
          Dieta
        </h2>
        <p className="text-sm text-[var(--muted)]">
          Refeições, sobremesas, cheats e metas — tudo calculado com os seus dados e o seu objetivo
        </p>
      </div>

      <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 space-y-3">
        <span className="block text-[11px] font-semibold text-[var(--muted)]">
          Seu objetivo
        </span>
        <div className="flex gap-2">
          {OBJETIVOS_DIETA.map((o) => (
            <button
              key={o.key}
              onClick={() => setDados({ ...dados, objetivoDieta: o.key })}
              className={`flex-1 rounded-xl border px-2 py-2.5 text-center transition-colors ${
                objetivo === o.key
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                  : "border-[var(--card-border)] bg-[var(--background)] text-[var(--muted)]"
              }`}
            >
              <div className="text-xs font-bold">{o.label}</div>
              <div className="mt-0.5 text-[10px] opacity-80">{o.descricao}</div>
            </button>
          ))}
        </div>
        <p className="text-xs text-[var(--muted)] leading-relaxed">
          {ORIENTACAO_OBJETIVO[objetivo]}
        </p>
        <p className="text-[11px] text-[var(--muted)] leading-relaxed">
          Sugestão geral calculada a partir dos dados que você informou. Não substitui o
          acompanhamento de um nutricionista.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <CartaoResumo label="SEU TDEE" valor={`${tdee} kcal`} cor="#9C27B0" />
        <CartaoResumo label="META DIÁRIA" valor={`${metaDiaria} kcal`} cor="#4CAF50" />
        <CartaoResumo label="PROTEÍNA / DIA" valor={`${proteinaDiaria} g`} cor="#2196F3" />
        <CartaoResumo label="ÁGUA / DIA" valor={formatarLitros(aguaMl)} cor="#2196F3" />
        {objetivo === "perder" ? (
          <CartaoResumo label="META EM" valor={`${diasParaMeta} dias`} cor="#E11D48" />
        ) : (
          <CartaoResumo
            label="AJUSTE"
            valor={`${ajusteCalorico > 0 ? "+" : ""}${ajusteCalorico} kcal`}
            cor="#E11D48"
          />
        )}
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="flex gap-2 min-w-max">
          {ABAS.map((a) => (
            <button
              key={a.key}
              onClick={() => setAba(a.key)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                aba === a.key
                  ? "bg-[var(--accent)] text-white shadow-lg shadow-red-900/20"
                  : "bg-[var(--card)] text-[var(--muted)] border border-[var(--card-border)] hover:border-[var(--muted)]"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      {aba === "refeicoes" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-[var(--muted)]">
              Toque para ver opções e porções detalhadas
            </p>
            <button
              onClick={() => setSomenteBudget(!somenteBudget)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wider border transition-colors shrink-0 ${
                somenteBudget
                  ? "bg-[#FF9800] text-white border-[#FF9800]"
                  : "bg-transparent text-[#FF9800] border-[#FF9800]/40"
              }`}
            >
              {somenteBudget ? "VER TUDO" : "BUDGET"}
            </button>
          </div>

          <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold tracking-[2px] text-[var(--accent)]">
                  HOJE — JÁ COMI
                </div>
                <div className="mt-1 text-sm font-bold text-[var(--foreground)] tabular-nums">
                  {totaisHoje.kcal} kcal (
                  {metaDiaria > 0 ? Math.round((totaisHoje.kcal / metaDiaria) * 100) : 0}% da meta) • P{" "}
                  {totaisHoje.proteina} g
                </div>
                <div className="text-xs text-[var(--muted)]">
                  {refeicoesHoje.length} {refeicoesHoje.length === 1 ? "refeição marcada" : "refeições marcadas"} •
                  Meta: {metaDiaria} kcal
                </div>
              </div>
              {refeicoesHoje.length > 0 && (
                <button
                  onClick={() => {
                    if (confirm("Limpar todas as refeições marcadas de hoje?")) {
                      limparDia();
                      sincronizarCaloriasChecklist(hojeISO(), false);
                    }
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-bold border border-[var(--card-border)] text-[var(--muted)] hover:text-[var(--foreground)]"
                >
                  Limpar dia
                </button>
              )}
            </div>
            <div className="mt-3 h-2 rounded-full bg-[var(--background)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent)]"
                style={{
                  width: `${Math.min(100, metaDiaria > 0 ? (totaisHoje.kcal / metaDiaria) * 100 : 0)}%`,
                }}
              />
            </div>
          </div>

          {CATEGORIAS_REFEICOES.map((cat) => {
            const Icone = ICONES_CATEGORIA[cat.id] ?? UtensilsCrossed;
            const opcoes = somenteBudget ? cat.opcoes.filter((o) => o.budget) : cat.opcoes;
            if (somenteBudget && opcoes.length === 0) return null;
            const aberta = categoriaAberta === cat.id;
            return (
              <div key={cat.id}>
                <button
                  onClick={() => {
                    setCategoriaAberta(aberta ? null : cat.id);
                    setOpcaoAberta(null);
                  }}
                  className="w-full text-left rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 hover:border-[var(--muted)] transition-colors"
                  style={aberta ? { borderColor: `${cat.cor}55` } : undefined}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Icone className="w-5 h-5 shrink-0" style={{ color: cat.cor }} />
                      <div>
                        <div className="font-bold text-sm text-[var(--foreground)]">{cat.label}</div>
                        <div className="text-xs text-[var(--muted)]">{cat.horario}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Chip cor={cat.cor}>{`${opcoes.length} opções`}</Chip>
                      <span className="text-[var(--muted)] text-sm">{aberta ? "▲" : "▼"}</span>
                    </div>
                  </div>
                  {aberta && (
                    <div className="mt-3 text-xs text-[var(--muted)] leading-relaxed">
                      {cat.desc}
                      <div className="mt-1 text-[#2196F3]">Água: {cat.agua}</div>
                    </div>
                  )}
                </button>

                {aberta && (
                  <div className="mt-2 space-y-2 pl-2">
                    {opcoes.map((op) => {
                      const chave = `${cat.id}-${op.nome}`;
                      const opAberta = opcaoAberta === chave;
                      return (
                        <div
                          key={chave}
                          className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-3"
                        >
                          <button
                            onClick={() => setOpcaoAberta(opAberta ? null : chave)}
                            className="w-full text-left"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="font-bold text-sm text-[var(--foreground)]">
                                {op.nome}
                              </div>
                              <div className="flex flex-wrap gap-1.5 justify-end shrink-0">
                                {op.budget && <Chip cor="#FF9800">BUDGET</Chip>}
                                <Chip cor={cat.cor}>{`${op.kcal} kcal`}</Chip>
                                <Chip cor="#2196F3">{`P ${op.proteina}g`}</Chip>
                                <Chip cor="#FF9800">{`C ${op.carbo}g`}</Chip>
                              </div>
                            </div>
                          </button>
                          {opAberta && (
                            <div className="mt-3 space-y-2">
                              <div className="text-[10px] font-bold tracking-[2px] text-[var(--muted)]">
                                PORÇÕES
                              </div>
                              {op.porcoes.map((p, i) => (
                                <div key={i} className="flex gap-2 text-xs text-[#ccc] leading-relaxed">
                                  <span style={{ color: cat.cor }}>▸</span>
                                  <span>{p}</span>
                                </div>
                              ))}
                              <div className="rounded-lg bg-white/[0.04] px-3 py-2 text-xs text-[#aaa] leading-relaxed">
                                {op.dica}
                              </div>
                              <button
                                onClick={() => toggleRefeicaoDia(cat.id, op)}
                                className={`mt-1 w-full py-2.5 rounded-xl text-xs font-bold transition-colors ${
                                  refeicoesHoje.some((r) => r.id === chave)
                                    ? "bg-emerald-600 text-white"
                                    : "bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]"
                                }`}
                              >
                                {refeicoesHoje.some((r) => r.id === chave)
                                  ? "Marcada — tocar para desmarcar"
                                  : "Comi"}
                              </button>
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
      )}

      {aba === "sobremesas" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#9C27B0]/40 bg-[#9C27B0]/10 p-4">
            <div className="flex items-center gap-2 text-[#CE93D8]">
              <Cake className="w-5 h-5" />
              <h3 className="font-black text-lg text-[var(--foreground)]">
                Doce sem culpa (com estratégia)
              </h3>
            </div>
            <p className="mt-2 text-xs text-[var(--muted)] leading-relaxed">
              Cortar 100% os doces raramente funciona — cria compulsão. Aprenda a dosar: as mais
              leves podem ser diárias, as pesadas ficam restritas.
            </p>
          </div>

          <div className="flex gap-2">
            {(
              [
                ["Liberado", "#4CAF50"],
                ["Moderado", "#FF9800"],
                ["Controle", "#e63946"],
              ] as const
            ).map(([label, cor]) => (
              <div
                key={label}
                className="flex-1 rounded-lg border px-2 py-2 text-center text-[11px] font-bold"
                style={{ background: `${cor}18`, borderColor: `${cor}44`, color: cor }}
              >
                {label}
              </div>
            ))}
          </div>

          {SOBREMESAS.map((s) => {
            const cor = COR_NIVEL[s.nivel];
            const aberta = sobremesaAberta === s.id;
            return (
              <div
                key={s.id}
                className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4"
              >
                <button onClick={() => setSobremesaAberta(aberta ? null : s.id)} className="w-full text-left">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-bold text-sm text-[var(--foreground)]">{s.label}</div>
                      <div className="mt-1 text-[10px] font-bold" style={{ color: cor }}>
                        {s.nivelLabel}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 justify-end shrink-0">
                      <Chip cor={cor}>{`${s.kcal} kcal`}</Chip>
                      <Chip cor="#2196F3">{`P ${s.proteina}g`}</Chip>
                    </div>
                  </div>
                </button>
                {aberta && (
                  <div className="mt-3 space-y-2">
                    <div className="text-[10px] font-bold tracking-[2px] text-[var(--muted)]">
                      PORÇÕES
                    </div>
                    {s.porcoes.map((p, i) => (
                      <div key={i} className="flex gap-2 text-xs text-[#ccc] leading-relaxed">
                        <span style={{ color: cor }}>▸</span>
                        <span>{p}</span>
                      </div>
                    ))}
                    <div className="rounded-lg bg-white/[0.04] px-3 py-2 text-xs text-[#aaa] leading-relaxed">
                      {s.dica}
                    </div>
                    <div className="rounded-lg border px-3 py-2" style={{ borderColor: `${cor}22`, background: `${cor}0d` }}>
                      <div className="text-[10px] font-bold" style={{ color: cor }}>
                        QUANDO E COMO DOSAR
                      </div>
                      <div className="mt-1 text-xs text-[#bbb] leading-relaxed">{s.quando}</div>
                      <div className="mt-1 text-xs text-[#999] leading-relaxed">{s.comoDosar}</div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <div className="rounded-xl border border-[#9C27B0]/30 bg-[#9C27B0]/10 p-4 text-xs text-[#CE93D8] leading-relaxed">
            <strong>Estratégia da semana:</strong> Escolha <strong>2 dias fixos</strong> para
            sobremesas 
            Isso evita o ciclo de culpa e compulsão — e ainda cabe no déficit.
          </div>
        </div>
      )}

      {aba === "cheats" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#FF5722]/40 bg-[#FF5722]/10 p-4">
            <div className="flex items-center gap-2 text-[#FF8A65]">
              <Pizza className="w-5 h-5" />
              <h3 className="font-black text-lg text-[var(--foreground)]">
                Cheat Meals — Como Dosar
              </h3>
            </div>
            <p className="mt-2 text-xs text-[var(--muted)] leading-relaxed">
              Existe na dieta, mas com inteligência. Saber a caloria, a porção e quando comer muda
              tudo. Essas refeições cabem na semana — desde que você saiba compensar.
            </p>
          </div>

          <TituloSecao>REGRAS DE DOSAGEM SEMANAL</TituloSecao>
          {REGRAS_CHEAT.map((r, i) => (
            <div
              key={i}
              className="rounded-xl border border-[#FF5722]/20 bg-[#FF5722]/5 p-3"
            >
              <div className="font-bold text-xs text-[#FF8A65]">{r.titulo}</div>
              <div className="mt-1 text-xs text-[var(--muted)] leading-relaxed">{r.desc}</div>
            </div>
          ))}

          <TituloSecao>REFEIÇÕES FORA DA DIETA — COM PORÇÃO E ESTRATÉGIA</TituloSecao>
          {CHEAT_MEALS.map((c) => {
            const aberto = cheatAberto === c.id;
            return (
              <div
                key={c.id}
                className="rounded-2xl border border-[#FF5722]/25 bg-white/[0.03] p-4"
              >
                <button onClick={() => setCheatAberto(aberto ? null : c.id)} className="w-full text-left">
                  <div className="flex items-start justify-between gap-3">
                    <div className="font-bold text-sm text-[var(--foreground)]">{c.label}</div>
                    <div className="flex flex-wrap gap-1.5 justify-end shrink-0">
                      <Chip cor="#FF5722">{`${c.kcal} kcal`}</Chip>
                      <Chip cor="#2196F3">{`P ${c.proteina}g`}</Chip>
                    </div>
                  </div>
                </button>
                {aberto && (
                  <div className="mt-3 space-y-2">
                    <div className="text-[10px] font-bold tracking-[2px] text-[var(--muted)]">
                      COMO COMER (PORÇÃO CONTROLADA)
                    </div>
                    {c.porcoes.map((p, i) => (
                      <div key={i} className="flex gap-2 text-xs text-[#ccc] leading-relaxed">
                        <span className="text-[#FF5722]">▸</span>
                        <span>{p}</span>
                      </div>
                    ))}
                    <div className="rounded-lg bg-white/[0.04] px-3 py-2 text-xs text-[#aaa] leading-relaxed">
                      {c.dica}
                    </div>
                    <div className="rounded-lg border border-[#FF5722]/20 bg-[#FF5722]/5 px-3 py-2">
                      <div className="text-[10px] font-bold text-[#FF8A65]">{c.quando}</div>
                      <div className="mt-1 text-xs text-[#bbb] leading-relaxed">{c.comoDosar}</div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <div className="rounded-xl border border-[#FF5722]/30 bg-[#FF5722]/10 p-4 text-xs text-[#FF8A65] leading-relaxed">
            <strong>Regra de ouro:</strong> Um cheat meal não quebra a dieta. Uma semana de cheat
            meals quebra. Planeje, controle a porção, compense — e siga em frente sem culpa.
          </div>
        </div>
      )}

      {aba === "deficit" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent)]/10 p-4">
            <div className="flex items-center gap-2 text-[var(--accent)]">
              <Flame className="w-5 h-5" />
              <h3 className="font-black text-lg text-[var(--foreground)]">
                Como fazer o Déficit Calórico
              </h3>
            </div>
            <p className="mt-2 text-xs text-[var(--muted)] leading-relaxed">
              Déficit calórico = comer menos do que você gasta. É a única forma comprovada de
              perder gordura. Simples na teoria, difícil na prática — aqui está o mapa completo.
            </p>
          </div>

          <TituloSecao>PASSO A PASSO</TituloSecao>
          {PASSOS_DEFICIT.map((p, i) => (
            <div
              key={i}
              className="flex gap-3 rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-4"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)]/20 text-base font-black text-[var(--accent)]">
                {i + 1}
              </div>
              <div>
                <div className="font-bold text-sm text-[var(--foreground)]">{p.titulo}</div>
                <div className="mt-1 text-xs text-[var(--muted)] leading-relaxed">{p.desc}</div>
              </div>
            </div>
          ))}

          <div className="flex flex-wrap gap-2">
            <CartaoResumo label="SEU TDEE" valor={`${tdee} kcal`} cor="#9C27B0" />
            <CartaoResumo
              label={objetivo === "perder" ? "DÉFICIT ATUAL" : "AJUSTE DO OBJETIVO"}
              valor={
                objetivo === "perder"
                  ? `${dados.deficitDiario} kcal`
                  : `${ajusteCalorico > 0 ? "+" : ""}${ajusteCalorico} kcal`
              }
              cor="#E11D48"
            />
            <CartaoResumo label="META DIÁRIA" valor={`${metaDiaria} kcal`} cor="#4CAF50" />
          </div>

          <TituloSecao>ONDE CORTAR CALORIAS NAS REFEIÇÕES</TituloSecao>
          {TROCAS_CALORIAS.map((t, i) => (
            <div
              key={i}
              className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="font-bold text-sm text-[var(--foreground)]">{t.refeicao}</div>
                <span className="rounded-md bg-[#4CAF50]/15 px-2 py-0.5 text-[11px] font-black text-[#4CAF50]">
                  {t.economia}
                </span>
              </div>
              <div className="mt-2 text-xs text-[var(--muted)] leading-relaxed">
                <span className="text-[#e63946]">Antes: </span>
                {t.antes}
              </div>
              <div className="mt-1 text-xs text-[#81C784] leading-relaxed">
                <span className="font-bold">Troca: </span>
                {t.troca}
              </div>
            </div>
          ))}

          <p className="rounded-xl border border-[#4CAF50]/25 bg-[#4CAF50]/10 p-3 text-xs text-[#81C784] leading-relaxed">
            Somando as 5 trocas: <strong>−500 kcal</strong> — o mesmo que o déficit padrão de 500 kcal/dia. Faça uma troca por refeição e o déficit acontece sem passar fome.
          </p>

          <TituloSecao>ALIMENTOS: O QUE CORTAR E O QUE PRIORIZAR</TituloSecao>
          {ALIMENTOS_DEFICIT.map((a) => (
            <div
              key={a.cat}
              className="rounded-xl border p-4"
              style={{ borderColor: `${a.cor}33`, background: `${a.cor}0a` }}
            >
              <div className="text-[11px] font-black tracking-wider" style={{ color: a.cor }}>
                {a.cat}
              </div>
              <div className="mt-2 space-y-1.5">
                {a.items.map((item, i) => (
                  <div key={i} className="flex gap-2 text-xs text-[#bbb] leading-relaxed">
                    <span style={{ color: a.cor }}>▸</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <TituloSecao>EXERCÍCIOS PARA MAXIMIZAR O DÉFICIT</TituloSecao>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            A dieta faz 80% do trabalho. O exercício acelera e preserva o músculo. Combine os dois
            para resultados reais.
          </p>
          {EXERCICIOS_DEFICIT.map((g) => (
            <div key={g.tipo} className="space-y-2">
              <div className="text-[11px] font-bold tracking-wider" style={{ color: g.cor }}>
                {g.tipo}
              </div>
              {g.exercicios.map((e, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-3"
                >
                  <div className="font-bold text-xs text-[var(--foreground)]">{e.nome}</div>
                  <div className="mt-1 text-xs text-[var(--muted)] leading-relaxed">{e.detalhe}</div>
                </div>
              ))}
            </div>
          ))}

          <TituloSecao>PLANO SEMANAL COM CARDIO</TituloSecao>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            Encaixe o cardio nos seus dias de treino para maximizar o déficit sem comprometer a
            recuperação muscular.
          </p>
          {PLANO_SEMANAL_CARDIO.map((d) => (
            <div
              key={d.dia}
              className="flex gap-3 rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-3"
            >
              <div className="w-10 shrink-0 text-center">
                <div
                  className="text-xs font-black"
                  style={{ color: d.label === "Treino" ? "#2196F3" : "#4CAF50" }}
                >
                  {d.dia}
                </div>
                <div className="mt-0.5 text-[9px] text-[var(--muted)]">{d.label}</div>
              </div>
              <div>
                <div className="font-bold text-xs text-[var(--foreground)]">{d.cardio}</div>
                <div className="mt-1 text-xs text-[var(--muted)] leading-relaxed">{d.dica}</div>
              </div>
            </div>
          ))}

          <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/10 p-4 text-xs text-[#ef9a9a] leading-relaxed">
            <strong>Regra de ouro:</strong> Você pode compensar 1 hora de treino com 5 minutos de
            comida ruim. A dieta é insubstituível. Treine forte, coma limpo, durma bem — essa é a
            fórmula.
          </div>
        </div>
      )}

      {aba === "agua" && (
        <div className="space-y-4">
          <div className="py-4 text-center">
            <div className="flex items-center justify-center gap-2">
              <Droplets className="w-8 h-8 text-[#2196F3]" />
              <span className="text-5xl font-black text-[#2196F3]">{formatarLitros(aguaMl)}</span>
            </div>
            <div className="mt-2 text-xs text-[var(--muted)]">meta diária de água</div>
            <div className="mt-1 text-[11px] text-[var(--muted)]">
              35 ml por kg de peso corporal — calculado com o seu peso atual ({dados.pesoAtual} kg)
            </div>
          </div>

          {horariosAgua.map((h) => (
            <div
              key={h.momento}
              className="flex items-center justify-between rounded-xl border border-[var(--card-border)] bg-[var(--card)] px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <Droplets className="w-4 h-4 text-[#2196F3]" />
                <span className="text-sm text-[var(--foreground)]">{h.momento}</span>
              </div>
              <span className="text-sm font-bold text-[#2196F3]">{h.ml} ml</span>
            </div>
          ))}

          <div className="rounded-xl border border-[#2196F3]/25 bg-[#2196F3]/10 p-4 text-xs text-[#90CAF9] leading-relaxed">
            Urina amarela escura = beba mais. Clara = bem hidratado. Adicione limão para
            facilitar.
          </div>
        </div>
      )}

      {aba === "calc" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 space-y-4">
            <div>
              <h3 className="font-bold text-base text-[var(--foreground)]">Seus dados</h3>
              <p className="mt-1 text-xs text-[var(--muted)] leading-relaxed">
                Valores de exemplo — <strong className="text-[var(--foreground)]">troque pelos
                seus</strong>. O app recalcula tudo automaticamente (TDEE, metas, água e plano de
                déficit) e salva no seu celular.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold text-[var(--muted)]">
                  Peso atual (kg)
                </span>
                <input
                  type="number" enterKeyHint="next" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); const inputs = Array.from(document.querySelectorAll("input:not([type=hidden]):not([disabled])")) as HTMLElement[]; const idx = inputs.indexOf(e.currentTarget); if (idx >= 0 && inputs[idx + 1]) inputs[idx + 1].focus(); else e.currentTarget.blur(); } }}
                  min={40}
                  max={200}
                  step={0.5}
                  value={dados.pesoAtual}
                  onChange={(e) => {
                    const n = numeroOuNulo(e.target.value);
                    if (n !== null && n > 0) setDados({ ...dados, pesoAtual: n });
                  }}
                  className="w-full rounded-xl border border-[var(--card-border)] bg-[var(--background)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold text-[var(--muted)]">
                  Peso meta (kg)
                </span>
                <input
                  type="number" enterKeyHint="next" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); const inputs = Array.from(document.querySelectorAll("input:not([type=hidden]):not([disabled])")) as HTMLElement[]; const idx = inputs.indexOf(e.currentTarget); if (idx >= 0 && inputs[idx + 1]) inputs[idx + 1].focus(); else e.currentTarget.blur(); } }}
                  min={40}
                  max={200}
                  step={0.5}
                  value={dados.pesoMeta}
                  onChange={(e) => {
                    const n = numeroOuNulo(e.target.value);
                    if (n !== null && n > 0) setDados({ ...dados, pesoMeta: n });
                  }}
                  className="w-full rounded-xl border border-[var(--card-border)] bg-[var(--background)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold text-[var(--muted)]">
                  Altura (cm) — opcional
                </span>
                <input
                  type="number" enterKeyHint="next" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); const inputs = Array.from(document.querySelectorAll("input:not([type=hidden]):not([disabled])")) as HTMLElement[]; const idx = inputs.indexOf(e.currentTarget); if (idx >= 0 && inputs[idx + 1]) inputs[idx + 1].focus(); else e.currentTarget.blur(); } }}
                  min={130}
                  max={220}
                  step={1}
                  value={dados.alturaCm ?? ""}
                  placeholder="Ex.: 175"
                  onChange={(e) =>
                    setDados({ ...dados, alturaCm: numeroOuNulo(e.target.value) })
                  }
                  className="w-full rounded-xl border border-[var(--card-border)] bg-[var(--background)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>
              {objetivo === "perder" ? (
                <div className="block">
                  <span className="mb-1 block text-[11px] font-semibold text-[var(--muted)]">
                    Déficit diário: <strong className="text-[var(--foreground)]">{dados.deficitDiario} kcal</strong>
                  </span>
                  <input
                    type="range"
                    min={100}
                    max={700}
                    step={50}
                    value={dados.deficitDiario}
                    onChange={(e) => setDados({ ...dados, deficitDiario: Number(e.target.value) })}
                    className="mt-2 w-full cursor-pointer"
                    style={{ accentColor: "var(--accent)" }}
                  />
                  <div className="mt-1 flex justify-between text-[9px] text-[var(--muted)]">
                    <span>100 (leve)</span>
                    <span>300 (ideal)</span>
                    <span>500 (moderado)</span>
                    <span>700 (alto)</span>
                  </div>
                </div>
              ) : (
                <div className="block">
                  <span className="mb-1 block text-[11px] font-semibold text-[var(--muted)]">
                    Ajuste do objetivo:{" "}
                    <strong className="text-[var(--foreground)]">
                      {ajusteCalorico > 0 ? `+${ajusteCalorico}` : ajusteCalorico} kcal
                    </strong>
                  </span>
                  <p className="mt-1 text-[11px] text-[var(--muted)] leading-relaxed">
                    {objetivo === "manter"
                      ? "Manutenção: sua meta é comer no seu gasto diário (TDEE), sem déficit nem superávit."
                      : "Ganho de massa: superávit leve e fixo de +300 kcal acima do seu gasto diário (TDEE)."}
                  </p>
                </div>
              )}
            </div>

            <div>
              <span className="mb-2 block text-[11px] font-semibold text-[var(--muted)]">
                Nível de atividade
              </span>
              <div className="flex gap-2">
                {NIVEIS_ATIVIDADE.map((n) => (
                  <button
                    key={n.key}
                    onClick={() => setDados({ ...dados, nivelAtividade: n.key })}
                    className={`flex-1 rounded-xl border px-2 py-2.5 text-center transition-colors ${
                      dados.nivelAtividade === n.key
                        ? "border-[#2196F3] bg-[#2196F3] text-white"
                        : "border-[var(--card-border)] bg-[var(--background)] text-[var(--muted)]"
                    }`}
                  >
                    <div className="text-xs font-bold">{n.label}</div>
                    <div className="mt-0.5 text-[10px] opacity-80">{n.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <CartaoResumo label="TDEE EST." valor={`${tdee} kcal`} cor="#9C27B0" />
            <CartaoResumo label="META DIÁRIA" valor={`${metaDiaria} kcal`} cor="#4CAF50" />
            <CartaoResumo label="PROTEÍNA" valor={`${proteinaDiaria} g/dia`} cor="#2196F3" />
            {objetivo === "perder" ? (
              <CartaoResumo label="META EM" valor={`${diasParaMeta} dias`} cor="#E11D48" />
            ) : (
              <CartaoResumo
                label="AJUSTE"
                valor={`${ajusteCalorico > 0 ? "+" : ""}${ajusteCalorico} kcal`}
                cor="#E11D48"
              />
            )}
          </div>

          <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-[#4CAF50]" />
              <h3 className="font-bold text-base text-[var(--foreground)]">
                Calculadora de refeição
              </h3>
            </div>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              Comeu fora da dieta? Digite o que foi (só os números) e veja o impacto no seu dia.
              Funciona offline — sem IA externa.
            </p>
            <div className="grid grid-cols-3 gap-2">
              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold text-[var(--muted)]">
                  Kcal
                </span>
                <input
                  type="number" enterKeyHint="next" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); const inputs = Array.from(document.querySelectorAll("input:not([type=hidden]):not([disabled])")) as HTMLElement[]; const idx = inputs.indexOf(e.currentTarget); if (idx >= 0 && inputs[idx + 1]) inputs[idx + 1].focus(); else e.currentTarget.blur(); } }}
                  min={0}
                  inputMode="decimal"
                  value={kcalRefeicao}
                  onChange={(e) => setKcalRefeicao(e.target.value)}
                  placeholder="Ex.: 580"
                  className="w-full rounded-xl border border-[var(--card-border)] bg-[var(--background)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold text-[var(--muted)]">
                  Proteína (g)
                </span>
                <input
                  type="number" enterKeyHint="next" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); const inputs = Array.from(document.querySelectorAll("input:not([type=hidden]):not([disabled])")) as HTMLElement[]; const idx = inputs.indexOf(e.currentTarget); if (idx >= 0 && inputs[idx + 1]) inputs[idx + 1].focus(); else e.currentTarget.blur(); } }}
                  min={0}
                  inputMode="decimal"
                  value={proteinaRefeicao}
                  onChange={(e) => setProteinaRefeicao(e.target.value)}
                  placeholder="Opcional"
                  className="w-full rounded-xl border border-[var(--card-border)] bg-[var(--background)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold text-[var(--muted)]">
                  Carbo (g)
                </span>
                <input
                  type="number" enterKeyHint="next" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); const inputs = Array.from(document.querySelectorAll("input:not([type=hidden]):not([disabled])")) as HTMLElement[]; const idx = inputs.indexOf(e.currentTarget); if (idx >= 0 && inputs[idx + 1]) inputs[idx + 1].focus(); else e.currentTarget.blur(); } }}
                  min={0}
                  inputMode="decimal"
                  value={carboRefeicao}
                  onChange={(e) => setCarboRefeicao(e.target.value)}
                  placeholder="Opcional"
                  className="w-full rounded-xl border border-[var(--card-border)] bg-[var(--background)] px-3 py-2.5 text-sm font-bold text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>
            </div>

            {resultadoCalc && (
              <div
                className="rounded-xl border p-4"
                style={{
                  borderColor: `${COR_IMPACTO[resultadoCalc.impacto]}44`,
                  background: `${COR_IMPACTO[resultadoCalc.impacto]}18`,
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-3xl font-black text-[var(--foreground)]">
                      {Math.round(kcalNum)} kcal
                    </div>
                    <div className="mt-1 text-[10px] tracking-wider text-[var(--muted)]">
                      CALORIAS DA REFEIÇÃO
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className="text-2xl font-black"
                      style={{ color: COR_IMPACTO[resultadoCalc.impacto] }}
                    >
                      {resultadoCalc.percentual}%
                    </div>
                    <div className="text-[10px] text-[var(--muted)]">DA META DIÁRIA</div>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Chip cor="#2196F3">{`Prot ${Number.isNaN(protNum) ? "—" : `${protNum}g`}`}</Chip>
                  <Chip cor="#FF9800">{`Carb ${Number.isNaN(carbNum) ? "—" : `${carbNum}g`}`}</Chip>
                  {gorduraEstimada !== null && (
                    <Chip cor="#9C27B0">{`Gord ~${gorduraEstimada}g`}</Chip>
                  )}
                  <Chip cor={COR_IMPACTO[resultadoCalc.impacto]}>{resultadoCalc.impacto}</Chip>
                </div>
                <div className="mt-3 text-xs text-[var(--muted)] leading-relaxed">
                  {resultadoCalc.mensagem}
                </div>
              </div>
            )}
          </div>

          {objetivo === "perder" && (
          <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 space-y-3">
            <h3 className="font-bold text-base text-[var(--foreground)]">
              Simulador: quanto perco em X dias?
            </h3>
            <div>
              <div className="text-xs text-[var(--muted)]">
                Período: <strong className="text-[var(--foreground)]">{periodoDias} dias</strong>
                {"  ·  "}Déficit:{" "}
                <strong className="text-[var(--foreground)]">{dados.deficitDiario} kcal/dia</strong>
                {"  "}(ajuste em 
              </div>
              <input
                type="range"
                min={7}
                max={120}
                step={1}
                value={periodoDias}
                onChange={(e) => setPeriodoDias(Number(e.target.value))}
                className="mt-2 w-full cursor-pointer"
                style={{ accentColor: "var(--accent)" }}
              />
              <div className="mt-1 flex justify-between text-[9px] text-[var(--muted)]">
                <span>1 sem</span>
                <span>1 mês</span>
                <span>2 meses</span>
                <span>4 meses</span>
              </div>
            </div>
            <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/10 p-4 text-center">
              <div className="text-4xl font-black text-[var(--accent)]">
                {perdaKg.toFixed(2).replace(".", ",")} kg
              </div>
              <div className="mt-1 text-xs text-[var(--muted)]">
                perdidos em {periodoDias} dias
              </div>
              <div className="mt-2 text-sm font-bold" style={{ color: atingiuMeta ? "#4CAF50" : "var(--foreground)" }}>
                {atingiuMeta
                  ? `Chegaria a ${dados.pesoMeta} kg nesse período!`
                  : `Peso estimado: ~${pesoEstimado.toFixed(1).replace(".", ",")} kg`}
              </div>
            </div>
            <p className="text-[11px] text-[var(--muted)] leading-relaxed">
              1 kg de gordura ≈ 7.700 kcal. Déficit ideal: 300–500 kcal/dia.
            </p>
          </div>
          )}
        </div>
      )}
    </div>
  );
}