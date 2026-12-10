"use client";

import { Check, Droplets, Flame, Pill } from "lucide-react";

import { useStorageChecklist } from "../lib/checklist";

export function ChecklistDiario() {
  const { hoje, alternar, sequencia } = useStorageChecklist();

  const feitos = [hoje.creatina, hoje.agua, hoje.calorias].filter(Boolean).length;

  const itens = [
    {
      key: "creatina" as const,
      label: "Tomei creatina",
      icone: Pill,
      feito: hoje.creatina,
      manual: true,
    },
    {
      key: "agua" as const,
      label: "Bati minha meta de água",
      icone: Droplets,
      feito: hoje.agua,
      manual: true,
    },
    {
      key: "calorias" as const,
      label: "Bati minha meta calórica",
      icone: Flame,
      feito: hoje.calorias,
      manual: false,
    },
  ];

  return (
    <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-5">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="font-bold text-lg text-[var(--foreground)]">Checklist de hoje</h2>
          <p className="text-xs text-[var(--muted)]">
            {sequencia > 0
              ? `${sequencia} ${sequencia === 1 ? "dia seguido" : "dias seguidos"} com tudo feito`
              : "Marque os itens ao longo do dia"}
          </p>
        </div>
        <span className="text-xs px-3 py-1 rounded-full bg-[var(--card-border)] text-[var(--foreground)] font-bold tabular-nums">
          {feitos}/3
        </span>
      </div>

      <div className="space-y-2">
        {itens.map((item) => {
          const Icone = item.icone;
          return (
            <button
              key={item.key}
              type="button"
              disabled={!item.manual}
              onClick={() => {
                if (item.key === "creatina" || item.key === "agua") alternar(item.key);
              }}
              title={item.manual ? undefined : "Automático — vem das refeições marcadas na Dieta"}
              className={`w-full flex items-center gap-3 rounded-xl border px-3 py-3 text-left transition-colors ${
                item.feito
                  ? "border-emerald-500/40 bg-emerald-500/10"
                  : "border-[var(--card-border)] bg-[var(--background)] hover:border-[var(--muted)]"
              } ${item.manual ? "" : "cursor-default"}`}
            >
              <span
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  item.feito ? "bg-emerald-500 text-white" : "bg-[var(--card-border)] text-[var(--muted)]"
                }`}
              >
                {item.feito ? <Check className="w-5 h-5" /> : <Icone className="w-5 h-5" />}
              </span>
              <span className="flex-1">
                <span className="block text-sm font-semibold text-[var(--foreground)]">{item.label}</span>
                {!item.manual && (
                  <span className="block text-[11px] text-[var(--muted)]">
                    Automático — vem das refeições marcadas na Dieta
                  </span>
                )}
              </span>
              {!item.manual && (
                <span className="text-[10px] font-bold tracking-wider px-2 py-1 rounded-md bg-[var(--card-border)] text-[var(--muted)] shrink-0">
                  AUTO
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}