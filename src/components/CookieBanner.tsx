// Etapa 9 — Assinatura / LGPD.
// Banner de consentimento de cookies.
// Situação honesta do app hoje: NÃO há analytics, pixel ou qualquer
// rastreamento não-essencial instalado. O banner é o portão de
// consentimento: quando (e se) analytics for adicionado, ele só liga
// após o aceite aqui. Sem aceite, nada de rastreamento.

"use client";

import React, { useEffect, useState } from "react";

const CHAVE_CONSENTIMENTO_COOKIES = "irontrack_cookie_consent";

export function CookieBanner() {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(CHAVE_CONSENTIMENTO_COOKIES) === null) {
        setVisivel(true);
      }
    } catch {
      setVisivel(false);
    }
  }, []);

  function responder(aceito: boolean) {
    try {
      window.localStorage.setItem(
        CHAVE_CONSENTIMENTO_COOKIES,
        aceito ? "aceito" : "recusado"
      );
    } catch {
      // Sem localStorage, o banner volta na próxima abertura.
    }
    setVisivel(false);
  }

  if (!visivel) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-4">
      <div className="max-w-4xl mx-auto bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-4 shadow-lg space-y-3">
        <p className="text-sm text-[var(--foreground)]">
          <span className="font-bold">Cookies e privacidade. </span>
          <span className="text-[var(--muted)]">
            O IronTrack usa só o essencial para funcionar (login e seus
            treinos neste aparelho). Não usamos analytics nem rastreamento
            hoje — se um dia usarmos, só ligamos depois do seu aceite aqui.
            Veja a{" "}
            <a href="/privacidade" className="underline text-[var(--foreground)]">
              Política de Privacidade
            </a>
            .
          </span>
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => responder(true)}
            className="rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors"
          >
            Aceitar
          </button>
          <button
            type="button"
            onClick={() => responder(false)}
            className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] px-4 py-2 text-sm font-semibold text-[var(--foreground)] hover:opacity-80 transition-opacity"
          >
            Recusar
          </button>
        </div>
      </div>
    </div>
  );
}
