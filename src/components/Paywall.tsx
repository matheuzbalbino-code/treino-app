// Etapa 9 — Assinatura.
// Paywall: R$ 1,99 nos 7 dias de amostra, depois R$ 19,90/mês com
// renovação automática. Modelo NATIVO do Play Billing (decisão do
// Mateus, 2026-12-12): a primeira cobrança cheia de R$ 19,90 cai no
// 8º dia — NÃO há primeiro mês parcial/pró-rata neste pacote.
// A compra real só existe no app instalado pela Play Store. Na
// web/localhost os botões mostram esse aviso e não há compra falsa.

"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "../lib/auth";
import {
  DIAS_TRIAL,
  PRECO_MENSAL,
  PRECO_TRIAL,
  definirSimulacaoLocal,
  isSimulacaoDevHabilitada,
  lerSimulacaoLocal,
} from "../lib/subscription";
import {
  abrirGerenciamentoAssinatura,
  assinarIntro,
  carregarOfertas,
  isPlataformaNativa,
  restaurarCompras,
} from "../lib/billing";

const INCLUIDO = [
  "Todas as fichas de treino e o Assistente (Montar meu treino)",
  "Demonstração de cada exercício (animação, passos e técnica)",
  "Dieta, evolução, histórico e checklist diário",
  "Backup dos seus dados em JSON",
  "Cargas sugeridas calculadas com o seu peso",
];

export function Paywall() {
  const auth = useAuth();
  const [nativo] = useState(() => isPlataformaNativa());
  const [carregandoOferta, setCarregandoOferta] = useState(nativo);
  const [precoIntroLoja, setPrecoIntroLoja] = useState<string | null>(null);
  const [precoBaseLoja, setPrecoBaseLoja] = useState<string | null>(null);
  const [processando, setProcessando] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [simulacao, setSimulacao] = useState<"ativa" | "inativa" | null>(null);

  const simulacaoHabilitada = isSimulacaoDevHabilitada();

  useEffect(() => {
    if (simulacaoHabilitada) setSimulacao(lerSimulacaoLocal());
    if (!nativo) return;
    let ativo = true;
    carregarOfertas()
      .then(({ intro, base }) => {
        if (!ativo) return;
        // Preço da loja manda quando existe; o valor fixo é o fallback.
        if (intro?.introductoryPrice) setPrecoIntroLoja(intro.introductoryPrice);
        else if (intro?.priceString) setPrecoIntroLoja(intro.priceString);
        if (base?.priceString) setPrecoBaseLoja(base.priceString);
        setCarregandoOferta(false);
      })
      .catch(() => {
        if (!ativo) return;
        setCarregandoOferta(false);
        setErro("Não consegui carregar os preços da Play Store agora. Confira a internet, feche e abra o app de novo — se persistir, tente mais tarde.");
      });
    return () => {
      ativo = false;
    };
  }, [nativo, simulacaoHabilitada]);

  const precoTrial = precoIntroLoja ?? PRECO_TRIAL;
  const precoMensal = precoBaseLoja ?? PRECO_MENSAL;

  async function aposCompra() {
    await auth.atualizarAssinatura();
  }

  async function onAssinar() {
    setErro("");
    setAviso("");
    setProcessando(true);
    try {
      await assinarIntro();
      await aposCompra();
      if (auth.statusAssinatura !== "ativa") {
        setAviso(
          "Compra concluída na Play. Se o acesso não liberou, toque em “Já assinei / Restaurar compra”."
        );
      }
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro inesperado.");
    } finally {
      setProcessando(false);
    }
  }

  async function onRestaurar() {
    setErro("");
    setAviso("");
    setProcessando(true);
    try {
      const resultado = await restaurarCompras();
      await aposCompra();
      if (resultado && resultado.ativa) {
        setAviso("Assinatura restaurada. Acesso liberado.");
      } else {
        setAviso("Nenhuma assinatura ativa encontrada nesta conta da Play Store.");
      }
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro inesperado.");
    } finally {
      setProcessando(false);
    }
  }

  return (
    <div className="min-h-screen pb-24 bg-[var(--background)] flex items-start justify-center px-4 pt-10">
      <div className="w-full max-w-md bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-6 space-y-5">
        <div>
          <h1 className="font-bold text-2xl text-[var(--foreground)]">MDB Fit</h1>
          <h2 className="font-bold text-lg text-[var(--foreground)] mt-2">
            Assine para treinar
          </h2>
          <p className="text-sm text-[var(--muted)] mt-1">
            Sua conta está criada. Falta só a assinatura para liberar o app.
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--background)] p-5 text-center space-y-1">
          {carregandoOferta ? (
            <p className="text-sm text-[var(--muted)]">Carregando preços da Play Store...</p>
          ) : (
            <>
              <p className="text-sm text-[var(--muted)]">
                {DIAS_TRIAL} dias de amostra por
              </p>
              <p className="font-extrabold text-3xl text-[var(--foreground)]">{precoTrial}</p>
              <p className="text-sm text-[var(--muted)]">
                depois <span className="font-bold text-[var(--foreground)]">{precoMensal}/mês</span>
              </p>
              <p className="text-xs text-[var(--muted)] pt-2">
                Total a pagar agora: {precoTrial}. A primeira cobrança de{" "}
                {precoMensal} acontece no 8º dia, e a assinatura renova
                automaticamente todo mês até você cancelar.
              </p>
            </>
          )}
        </div>

        <div>
          <h3 className="font-bold text-sm text-[var(--foreground)] mb-2">
            O que está incluído
          </h3>
          <ul className="space-y-1.5">
            {INCLUIDO.map((item) => (
              <li key={item} className="text-sm text-[var(--muted)] flex gap-2">
                <span className="text-[var(--accent)] font-bold">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {erro !== "" && <p className="text-sm text-red-400">{erro}</p>}
        {aviso !== "" && <p className="text-sm text-green-400">{aviso}</p>}

        {nativo ? (
          <>
            <button
              type="button"
              disabled={processando || carregandoOferta}
              onClick={() => void onAssinar()}
              className="w-full rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors disabled:opacity-50"
            >
              {processando ? "Abrindo a Play Store..." : `Assinar — ${precoTrial} nos ${DIAS_TRIAL} dias`}
            </button>
            <button
              type="button"
              disabled={processando}
              onClick={() => void onRestaurar()}
              className="w-full rounded-xl border border-[var(--card-border)] bg-[var(--card)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)] hover:opacity-80 transition-opacity disabled:opacity-50"
            >
              Já assinei / Restaurar compra
            </button>
          </>
        ) : (
          <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-2">
            <p className="text-sm font-bold text-[var(--foreground)]">
              Assinatura disponível no app da Play Store
            </p>
            <p className="text-sm text-[var(--muted)]">
              Você está na versão web. A compra é feita dentro do app Android,
              com o cartão da sua conta Google — o app nunca vê nem guarda
              dados de cartão. Baixe o MDB Fit na Play Store para assinar.
            </p>
            <button
              type="button"
              disabled
              className="w-full rounded-xl bg-[var(--card-border)] px-4 py-3 text-sm font-semibold text-[var(--muted)] opacity-60 cursor-not-allowed"
            >
              Assinar — só no app da Play Store
            </button>
          </div>
        )}

        <div className="text-xs text-[var(--muted)] space-y-2 border-t border-[var(--card-border)] pt-4">
          <p>
            <span className="font-bold text-[var(--foreground)]">Cancelar é fácil:</span>{" "}
            Play Store → sua foto → Pagamentos e assinaturas → Assinaturas →
            MDB Fit → Cancelar. Ou toque em{" "}
            <button
              type="button"
              onClick={() => void abrirGerenciamentoAssinatura()}
              className="underline text-[var(--foreground)]"
            >
              Gerenciar assinatura
            </button>
            . Quem cancela dentro da amostra não paga nada além dos{" "}
            {precoTrial}.
          </p>
          <p>
            <span className="font-bold text-[var(--foreground)]">Reembolso:</span>{" "}
            Play Store → sua foto → Pagamentos e assinaturas → Orçamento e
            histórico → peça o reembolso da cobrança. A decisão e o estorno
            são da Google, seguindo a política da Play Store.
          </p>
          <p>
            Dúvidas sobre os dados? Veja a{" "}
            <a href="/privacidade" className="underline text-[var(--foreground)]">
              Política de Privacidade
            </a>{" "}
            e os{" "}
            <a href="/termos" className="underline text-[var(--foreground)]">
              Termos de Uso
            </a>
            .
          </p>
        </div>

        {simulacaoHabilitada && (
          <div className="rounded-2xl border border-dashed border-[var(--card-border)] p-4 space-y-2">
            <p className="text-xs font-bold text-[var(--foreground)]">
              TESTE LOCAL (só aparece com NEXT_PUBLIC_IRONTRACK_DEV_SIMULACAO=1
              fora do app da loja — nunca vai para produção)
            </p>
            <p className="text-xs text-[var(--muted)]">
              Estado simulado atual:{" "}
              <span className="font-bold text-[var(--foreground)]">
                {simulacao ?? "nenhum (bloqueado)"}
              </span>
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  definirSimulacaoLocal("ativa");
                  setSimulacao("ativa");
                  void aposCompra();
                }}
                className="flex-1 rounded-xl border border-[var(--card-border)] px-3 py-2 text-xs font-semibold text-[var(--foreground)]"
              >
                Simular: assinante
              </button>
              <button
                type="button"
                onClick={() => {
                  definirSimulacaoLocal("inativa");
                  setSimulacao("inativa");
                  void aposCompra();
                }}
                className="flex-1 rounded-xl border border-[var(--card-border)] px-3 py-2 text-xs font-semibold text-[var(--foreground)]"
              >
                Simular: bloqueado
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
