// Etapa 9 — Assinatura / LGPD.
// Página pública dos Termos de Uso (mesmo texto publicado
// na listagem da Play Store).

import React from "react";
import { TermosUso } from "../../src/components/TermosUso";

export default function PaginaTermos() {
  return (
    <div className="min-h-screen pb-24 bg-[var(--background)]">
      <main className="max-w-4xl mx-auto p-4 pt-6 space-y-6">
        <div>
          <a
            href="/"
            className="text-sm text-[var(--muted)] underline hover:text-[var(--foreground)]"
          >
            ← Voltar para o app
          </a>
          <h1 className="font-bold text-2xl text-[var(--foreground)] mt-3">
            Termos de Uso — IronTrack
          </h1>
        </div>
        <div className="bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-6">
          <TermosUso />
        </div>
      </main>
    </div>
  );
}
