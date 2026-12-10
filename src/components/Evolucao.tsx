"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Plus,
  Scale,
  Target,
  Trash2,
  TrendingDown,
} from "lucide-react";
import { carregarPesoInicial, salvarPesoInicial, useStorageDadosUsuario, useStoragePesos } from "../storage";
import {
  calcularAguaDiariaMl,
  calcularDiasParaMeta,
  calcularMetaDiaria,
  calcularPesoEstimado,
  calcularProteinaDiaria,
  calcularTDEE,
  formatarLitros,
} from "../lib/nutrition";

function formatarDataISO(iso: string): string {
  const partes = iso.split("-");
  if (partes.length !== 3) return iso;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function formatarDataCurta(iso: string): string {
  const partes = iso.split("-");
  if (partes.length !== 3) return iso;
  return `${partes[2]}/${partes[1]}`;
}

function somarDias(iso: string, dias: number): string {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + dias);
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

function hojeISO(): string {
  const hoje = new Date();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return `${hoje.getFullYear()}-${mes}-${dia}`;
}

function formatarKg(valor: number): string {
  return `${valor.toFixed(1).replace(".", ",")} kg`;
}

const FASES = [
  {
    nome: "Fase 1 — Adaptação",
    desc: "Aprenda o movimento. Peso leve. Técnica acima de tudo.",
  },
  {
    nome: "Fase 2 — Construção",
    desc: "Aumente a carga progressivamente. Sinta o músculo trabalhar.",
  },
  {
    nome: "Fase 3 — Intensificação",
    desc: "Carga máxima. Foque na execução e no déficit.",
  },
  {
    nome: "Fase 4 — Consolidação",
    desc: "Mantenha o déficit e consolide o novo peso.",
  },
];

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

export function Evolucao() {
  const { dados, setDados } = useStorageDadosUsuario();
  const { pesos, setPesos, addPeso, removePeso } = useStoragePesos();

  const [novoPeso, setNovoPeso] = useState("");
  const [novaData, setNovaData] = useState(hojeISO());
  const [erroForm, setErroForm] = useState("");
  const [pesoInicialSalvo, setPesoInicialSalvo] = useState<number | null>(() => carregarPesoInicial());

  useEffect(() => {
    setPesoInicialSalvo(carregarPesoInicial());
  }, []);

  const ordenados = useMemo(
    () => [...pesos].sort((a, b) => a.data.localeCompare(b.data)),
    [pesos]
  );

  const tdee = useMemo(
    () => calcularTDEE(dados.pesoAtual, dados.nivelAtividade),
    [dados.pesoAtual, dados.nivelAtividade]
  );
  const metaDiaria = useMemo(
    () => calcularMetaDiaria(tdee, dados.deficitDiario),
    [tdee, dados.deficitDiario]
  );
  const proteinaDiaria = useMemo(
    () => calcularProteinaDiaria(dados.pesoAtual),
    [dados.pesoAtual]
  );
  const aguaMl = useMemo(
    () => calcularAguaDiariaMl(dados.pesoAtual),
    [dados.pesoAtual]
  );
  const diasParaMeta = useMemo(
    () => calcularDiasParaMeta(dados.pesoAtual, dados.pesoMeta, dados.deficitDiario),
    [dados.pesoAtual, dados.pesoMeta, dados.deficitDiario]
  );

  const pesoInicial =
    ordenados.length > 0 ? pesoInicialSalvo ?? ordenados[0].peso : dados.pesoAtual;
  const totalObjetivo = pesoInicial - dados.pesoMeta;
  const variacao = pesoInicial - dados.pesoAtual;
  const progresso =
    totalObjetivo > 0.05
      ? Math.min(100, Math.max(0, (variacao / totalObjetivo) * 100))
      : totalObjetivo < -0.05
        ? Math.min(100, Math.max(0, (-variacao / -totalObjetivo) * 100))
        : 100;
  const metaAtingida =
    totalObjetivo > 0.05
      ? dados.pesoAtual <= dados.pesoMeta
      : totalObjetivo < -0.05
        ? dados.pesoAtual >= dados.pesoMeta
        : Math.abs(dados.pesoAtual - dados.pesoMeta) <= 0.5;

  const ritmo = useMemo(() => {
    if (ordenados.length < 2) return null;
    const primeiro = ordenados[0];
    const ultimo = ordenados[ordenados.length - 1];
    const dias =
      (new Date(`${ultimo.data}T12:00:00`).getTime() -
        new Date(`${primeiro.data}T12:00:00`).getTime()) /
      86400000;
    if (dias < 3) return null;
    const semanas = dias / 7;
    return {
      kgPorSemana: (primeiro.peso - ultimo.peso) / semanas,
      variacaoTotal: primeiro.peso - ultimo.peso,
    };
  }, [ordenados]);

  const ritmoNecessario = (dados.deficitDiario * 7) / 7700;

  const dataBase = ordenados.length > 0 ? ordenados[0].data : hojeISO();
  const fases = FASES.map((fase, i) => {
    const fimFracao = (i + 1) / FASES.length;
    const diasFim = Math.round(diasParaMeta * fimFracao);
    return {
      ...fase,
      dataInicio: somarDias(dataBase, Math.round(diasParaMeta * (i / FASES.length))),
      dataFim: somarDias(dataBase, diasFim),
      pesoFim: calcularPesoEstimado(dados.pesoAtual, dados.deficitDiario, diasFim),
    };
  });

  const grafico = useMemo(() => {
    if (ordenados.length === 0) return null;
    const valores = [...ordenados.map((r) => r.peso), dados.pesoMeta];
    let min = Math.min(...valores) - 1;
    let max = Math.max(...valores) + 1;
    if (max - min < 2) {
      min -= 1;
      max += 1;
    }
    const W = 600;
    const H = 220;
    const padE = 46;
    const padD = 30;
    const padC = 12;
    const padB = 28;
    const x = (i: number) =>
      ordenados.length === 1 ? W / 2 : padE + (i * (W - padE - padD)) / (ordenados.length - 1);
    const y = (peso: number) => padC + ((max - peso) / (max - min)) * (H - padC - padB);
    const pontos = ordenados.map((r, i) => ({ x: x(i), y: y(r.peso), peso: r.peso, data: r.data }));
    return { W, H, pontos, yMeta: y(dados.pesoMeta), min, max, padE, padC, padB };
  }, [ordenados, dados.pesoMeta]);

  const registrarPeso = () => {
    const peso = parseFloat(novoPeso.replace(",", "."));
    if (Number.isNaN(peso) || peso < 30 || peso > 300) {
      setErroForm("Digite um peso válido entre 30 e 300 kg.");
      return;
    }
    if (!novaData) {
      setErroForm("Escolha a data do registro.");
      return;
    }
    setErroForm("");
    if (pesos.length === 0 && pesoInicialSalvo === null) {
      salvarPesoInicial(dados.pesoAtual);
      setPesoInicialSalvo(dados.pesoAtual);
    }
    const existente = pesos.find((p) => p.data === novaData);
    if (existente) {
      setPesos(pesos.map((p) => (p.data === novaData ? { ...p, peso } : p)));
    } else {
      addPeso({ id: `peso-${Date.now()}`, data: novaData, peso });
    }
    const dataMaisRecente = ordenados.length > 0 ? ordenados[ordenados.length - 1].data : "";
    if (novaData >= dataMaisRecente) {
      setDados({ ...dados, pesoAtual: peso });
    }
    setNovoPeso("");
    setNovaData(hojeISO());
  };

  const excluirPeso = (id: string) => {
    if (confirm("Excluir este registro de peso?")) {
      if (pesos.length <= 1) {
        salvarPesoInicial(null);
        setPesoInicialSalvo(null);
      }
      removePeso(id);
    }
  };

  const listaComDelta = ordenados
    .map((r, i) => ({
      ...r,
      delta: i > 0 ? ordenados[i - 1].peso - r.peso : null,
    }))
    .reverse();

  return (
    <div className="space-y-6 pb-20">
      <div>
        <h2 className="font-bold text-2xl text-[var(--foreground)] flex items-center gap-2">
          <TrendingDown className="w-6 h-6 text-[var(--accent)]" />
          Evolução
        </h2>
        <p className="text-sm text-[var(--muted)]">
          Seu progresso rumo à meta — calculado com os seus dados de Seus dados (Dieta → Calc)
        </p>
      </div>

      {metaAtingida && (
        <div className="rounded-2xl border border-[#4CAF50]/40 bg-[#4CAF50]/10 p-4">
          <div className="font-bold text-sm text-[#4CAF50]">Meta atingida — parabéns!</div>
          <p className="text-xs text-[var(--muted)] mt-1 leading-relaxed">
            Você chegou a {formatarKg(dados.pesoAtual)}. Se quiser um novo objetivo, ajuste o peso meta em Dieta → Calc (Seus dados).
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <CartaoResumo label="PESO ATUAL" valor={formatarKg(dados.pesoAtual)} cor="#E11D48" />
        <CartaoResumo label="META" valor={formatarKg(dados.pesoMeta)} cor="#4CAF50" />
        <CartaoResumo label="DIFERENÇA P/ META" valor={formatarKg(Math.abs(dados.pesoAtual - dados.pesoMeta))} cor="#FF9800" />
        <CartaoResumo label="META EM" valor={`${diasParaMeta} dias`} cor="#2196F3" />
      </div>

      <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[var(--foreground)]">Progresso até a meta</span>
          <span className="font-black text-[var(--accent)] tabular-nums">{Math.round(progresso)}%</span>
        </div>
        <div className="h-3 rounded-full bg-white/[0.06] overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all"
            style={{ width: `${progresso}%` }}
          />
        </div>
        <p className="text-xs text-[var(--muted)]">
          {variacao > 0
            ? `Você já eliminou ${formatarKg(variacao)} desde o primeiro registro.`
            : variacao < 0
              ? `Você ganhou ${formatarKg(-variacao)} desde o primeiro registro.`
              : "Registre seu peso para acompanhar o progresso aqui."}
        </p>
      </div>

      <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Scale className="w-5 h-5 text-[var(--accent)]" />
          <h3 className="font-bold text-base text-[var(--foreground)]">Gráfico de peso</h3>
        </div>
        {grafico === null ? (
          <div className="text-center py-8 space-y-2">
            <p className="font-bold text-sm text-[var(--foreground)]">Nenhum registro de peso ainda</p>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              Registre seu primeiro peso no formulário abaixo para o gráfico aparecer. O roteiro de fases já usa os seus dados de Seus dados (Dieta → Calc).
            </p>
          </div>
        ) : (
          <svg viewBox={`0 0 ${grafico.W} ${grafico.H}`} className="w-full text-[var(--accent)]">
            <line x1={grafico.padE} y1={grafico.H - grafico.padB} x2={grafico.W - 10} y2={grafico.H - grafico.padB} stroke="#555" strokeWidth="1" />
            <line x1={grafico.padE} y1={grafico.yMeta} x2={grafico.W - 10} y2={grafico.yMeta} stroke="#4CAF50" strokeWidth="1.5" strokeDasharray="5 4" />
            <text x={grafico.W - 12} y={grafico.yMeta - 6} textAnchor="end" fontSize="10" fill="#4CAF50" fontWeight="700">
              Meta {formatarKg(dados.pesoMeta)}
            </text>
            <text x={4} y={grafico.padC + 4} fontSize="10" fill="#888">
              {formatarKg(grafico.max)}
            </text>
            <text x={4} y={grafico.H - grafico.padB} fontSize="10" fill="#888">
              {formatarKg(grafico.min)}
            </text>
            <polyline
              points={grafico.pontos.map((p) => `${p.x},${p.y}`).join(" ")}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {grafico.pontos.map((p) => (
              <circle key={p.data} cx={p.x} cy={p.y} r="4" fill="currentColor" stroke="#fff" strokeWidth="1" />
            ))}
            <text x={grafico.pontos[0].x} y={grafico.H - 8} textAnchor="middle" fontSize="10" fill="#888">
              {formatarDataCurta(grafico.pontos[0].data)}
            </text>
            {grafico.pontos.length > 1 && (
              <text x={grafico.pontos[grafico.pontos.length - 1].x} y={grafico.H - 8} textAnchor="middle" fontSize="10" fill="#888">
                {formatarDataCurta(grafico.pontos[grafico.pontos.length - 1].data)}
              </text>
            )}
          </svg>
        )}
        {ritmo !== null && (
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            Ritmo atual: {ritmo.kgPorSemana >= 0 ? "-" : "+"}
            {formatarKg(Math.abs(ritmo.kgPorSemana))} por semana. Ritmo necessário pelo seu déficit: {formatarKg(ritmoNecessario)} por semana.
          </p>
        )}
      </div>

      <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 space-y-3">
        <h3 className="font-bold text-base text-[var(--foreground)]">Registrar peso</h3>
        <div className="flex gap-2">
          <input
            type="number"
            inputMode="decimal"
            step="0.1"
            min="30"
            max="300"
            value={novoPeso}
            onChange={(e) => setNovoPeso(e.target.value)}
            placeholder="Peso (kg)" enterKeyHint="next" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); (e.currentTarget.nextElementSibling as HTMLElement)?.focus(); } }}
            className="flex-1 min-w-0 rounded-xl border border-[var(--card-border)] bg-white/[0.04] px-3 py-2.5 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] outline-none focus:border-[var(--accent)]"
          />
          <input
            type="date" enterKeyHint="done" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); registrarPeso(); } }}
            value={novaData}
            onChange={(e) => setNovaData(e.target.value)}
            className="rounded-xl border border-[var(--card-border)] bg-white/[0.04] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none focus:border-[var(--accent)]"
          />
        </div>
        {erroForm !== "" && <p className="text-xs font-semibold text-[#E11D48]">{erroForm}</p>}
        <button
          onClick={registrarPeso}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors"
        >
          <Plus className="w-4 h-4" />
          Registrar peso
        </button>
        <p className="text-xs text-[var(--muted)] leading-relaxed">
          Registrar o peso mais recente também atualiza o peso atual em Seus dados (Dieta → Calc). Registrar a mesma data duas vezes atualiza o valor do dia.
        </p>
      </div>

      {listaComDelta.length > 0 && (
        <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 space-y-2">
          <h3 className="font-bold text-base text-[var(--foreground)]">Registros</h3>
          {listaComDelta.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--card-border)] px-3 py-2.5">
              <div>
                <div className="font-bold text-sm text-[var(--foreground)] tabular-nums">{formatarKg(r.peso)}</div>
                <div className="text-xs text-[var(--muted)]">{formatarDataISO(r.data)}</div>
              </div>
              <div className="flex items-center gap-2">
                {r.delta !== null && r.delta !== 0 && (
                  <span className={`text-xs font-bold tabular-nums ${r.delta > 0 ? "text-[#4CAF50]" : "text-[#E11D48]"}`}>
                    {r.delta > 0 ? "-" : "+"}{formatarKg(Math.abs(r.delta))}
                  </span>
                )}
                <button
                  onClick={() => excluirPeso(r.id)}
                  aria-label="Excluir registro"
                  className="p-2 rounded-lg text-[var(--muted)] hover:text-[#E11D48] hover:bg-white/[0.05] transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 space-y-3">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-[var(--accent)]" />
          <h3 className="font-bold text-base text-[var(--foreground)]">Linha do tempo — 4 fases</h3>
        </div>
        <p className="text-xs text-[var(--muted)] leading-relaxed">
          Datas estimadas a partir do seu déficit diário ({dados.deficitDiario} kcal). O roteiro se adapta quando você muda seus dados.
        </p>
        <div className="space-y-2">
          {fases.map((f) => (
            <div key={f.nome} className="rounded-xl border border-[var(--card-border)] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm text-[var(--foreground)]">{f.nome}</span>
                <span className="text-xs text-[var(--muted)] tabular-nums">
                  {formatarDataCurta(f.dataInicio)} – {formatarDataCurta(f.dataFim)}
                </span>
              </div>
              <p className="text-xs text-[var(--muted)] mt-1 leading-relaxed">{f.desc}</p>
              <p className="text-xs font-semibold text-[#2196F3] mt-1 tabular-nums">
                Peso estimado no fim da fase: {formatarKg(f.pesoFim)}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-[var(--accent)]" />
          <h3 className="font-bold text-base text-[var(--foreground)]">Nutrição essencial</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          <CartaoResumo label="PROTEÍNA / DIA" valor={`${proteinaDiaria} g`} cor="#2196F3" />
          <CartaoResumo label="ÁGUA / DIA" valor={formatarLitros(aguaMl)} cor="#2196F3" />
          <CartaoResumo label="SEU TDEE" valor={`${tdee} kcal`} cor="#9C27B0" />
          <CartaoResumo label="META DIÁRIA" valor={`${metaDiaria} kcal`} cor="#4CAF50" />
        </div>
        <div className="space-y-2">
          <div className="flex gap-2 text-xs text-[#ccc] leading-relaxed">
            <span className="text-[#4CAF50]">▸</span>
            <span>Proteína em todas as refeições — 2 g por kg de peso por dia.</span>
          </div>
          <div className="flex gap-2 text-xs text-[#ccc] leading-relaxed">
            <span className="text-[#4CAF50]">▸</span>
            <span>Déficit ideal entre 300 e 500 kcal por dia — mais que isso derruba treino e sono.</span>
          </div>
          <div className="flex gap-2 text-xs text-[#ccc] leading-relaxed">
            <span className="text-[#4CAF50]">▸</span>
            <span>Água ao longo do dia — 35 ml por kg de peso.</span>
          </div>
          <div className="flex gap-2 text-xs text-[#ccc] leading-relaxed">
            <span className="text-[#4CAF50]">▸</span>
            <span>Durma de 7 a 8 horas — o sono regula a fome e a recuperação.</span>
          </div>
        </div>
      </div>
    </div>
  );
}