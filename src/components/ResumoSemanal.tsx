"use client";

import { useMemo } from "react";

import { BarChart3, Dumbbell, Flame, Scale } from "lucide-react";

import type { HistoricoSession } from "../types";
import { carregarPesos } from "../storage";
import { carregarChecklistTodos, diaCompleto, DIA_VAZIO } from "../lib/checklist";

interface ResumoSemanalProps {
  historico: HistoricoSession[];
}

function paraISO(d: Date): string {
  const ano = d.getFullYear();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

export function ResumoSemanal({ historico }: ResumoSemanalProps) {
  const dados = useMemo(() => {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const inicio = new Date(hoje);
    inicio.setDate(inicio.getDate() - 6);
    const fim = new Date(hoje);
    fim.setHours(23, 59, 59, 999);

    const dias: { data: Date; rotulo: string; volume: number; treino: boolean; checklist: boolean }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(hoje);
      d.setDate(d.getDate() - i);
      dias.push({
        data: d,
        rotulo: d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", ""),
        volume: 0,
        treino: false,
        checklist: false,
      });
    }

    const sessoes = historico.filter((s) => {
      const t = new Date(s.dataConclusao).getTime();
      return !Number.isNaN(t) && t >= inicio.getTime() && t <= fim.getTime();
    });

    let volumeTotal = 0;
    for (const s of sessoes) {
      volumeTotal += s.volumeTotal || 0;
      const d = new Date(s.dataConclusao);
      const idx = dias.findIndex((x) => x.data.toDateString() === d.toDateString());
      if (idx >= 0) {
        dias[idx].volume += s.volumeTotal || 0;
        dias[idx].treino = true;
      }
    }

    const checklist = carregarChecklistTodos();
    let diasCompletos = 0;
    for (const dia of dias) {
      const completo = diaCompleto(checklist[paraISO(dia.data)] ?? DIA_VAZIO);
      dia.checklist = completo;
      if (completo) diasCompletos += 1;
    }

    const pesos = carregarPesos()
      .filter((p) => {
        const t = new Date(p.data).getTime();
        return !Number.isNaN(t) && t >= inicio.getTime() && t <= fim.getTime();
      })
      .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());
    const variacaoPeso = pesos.length >= 2 ? pesos[pesos.length - 1].peso - pesos[0].peso : null;

    const maxVolume = Math.max(1, ...dias.map((d) => d.volume));

    return { dias, sessoes, volumeTotal, diasCompletos, variacaoPeso, maxVolume };
  }, [historico]);

  const { dias, sessoes, volumeTotal, diasCompletos, variacaoPeso, maxVolume } = dados;

  return (
    <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-1">
        <BarChart3 className="w-5 h-5 text-[var(--accent)]" />
        <h3 className="font-bold text-lg text-[var(--foreground)]">Resumo da semana</h3>
      </div>
      <p className="text-xs text-[var(--muted)] mb-4">Últimos 7 dias, incluindo hoje</p>

      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="rounded-xl border border-[var(--card-border)] bg-[var(--background)] p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-[var(--muted)]">
            <Dumbbell className="w-3.5 h-3.5" /> TREINOS
          </div>
          <div className="mt-1 text-xl font-extrabold text-[var(--foreground)] tabular-nums">
            {sessoes.length}
          </div>
          <div className="text-[11px] text-[var(--muted)]">na semana</div>
        </div>

        <div className="rounded-xl border border-[var(--card-border)] bg-[var(--background)] p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-[var(--muted)]">
            <BarChart3 className="w-3.5 h-3.5" /> VOLUME
          </div>
          <div className="mt-1 text-xl font-extrabold text-[var(--foreground)] tabular-nums">
            {volumeTotal.toLocaleString("pt-BR")} kg
          </div>
          <div className="text-[11px] text-[var(--muted)]">levantados na semana</div>
        </div>

        <div className="rounded-xl border border-[var(--card-border)] bg-[var(--background)] p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-[var(--muted)]">
            <Flame className="w-3.5 h-3.5" /> CHECKLIST
          </div>
          <div className="mt-1 text-xl font-extrabold text-[var(--foreground)] tabular-nums">
            {diasCompletos}/7
          </div>
          <div className="text-[11px] text-[var(--muted)]">dias com 3/3</div>
        </div>

        <div className="rounded-xl border border-[var(--card-border)] bg-[var(--background)] p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-[var(--muted)]">
            <Scale className="w-3.5 h-3.5" /> PESO
          </div>
          <div className="mt-1 text-xl font-extrabold text-[var(--foreground)] tabular-nums">
            {variacaoPeso === null
              ? "—"
              : `${variacaoPeso > 0 ? "+" : ""}${variacaoPeso.toFixed(1).replace(".", ",")} kg`}
          </div>
          <div className="text-[11px] text-[var(--muted)]">
            {variacaoPeso === null ? "sem 2 registros na semana" : "variação na semana"}
          </div>
        </div>
      </div>

      <div className="flex items-end gap-1.5">
        {dias.map((dia, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <div className="h-20 w-full flex items-end">
              <div
                className={`w-full rounded-t-md ${dia.treino ? "bg-[var(--accent)]" : "bg-[var(--card-border)]"}`}
                style={{
                  height: `${dia.volume > 0 ? Math.max(8, (dia.volume / maxVolume) * 100) : 4}%`,
                }}
                title={`${dia.rotulo}: ${dia.volume.toLocaleString("pt-BR")} kg`}
              />
            </div>
            <span className="text-[10px] font-bold text-[var(--muted)] uppercase">{dia.rotulo}</span>
            <span className="h-3 flex items-center">
              {dia.checklist && <Flame className="w-3 h-3 text-amber-400" />}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-[var(--muted)]">
        Barras = volume levantado por dia. Chama = checklist 3/3 no dia.
      </p>
    </div>
  );
}