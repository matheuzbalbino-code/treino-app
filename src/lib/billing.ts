// Etapa 9 — Assinatura.
// Play Billing via @capgo/native-purchases (nome atual do plugin;
// o nome antigo era @capgo/inapp-purchases — ver etapa-9-assinatura.md).
// API verificada na documentação oficial do plugin em 2026-12-12:
//   NativePurchases.getProducts({ productIdentifiers, productType })
//   NativePurchases.purchaseProduct({ productIdentifier, productType,
//     planIdentifier | offerToken })
//   NativePurchases.getPurchases({ productType }) -> { purchases: Transaction[] }
//   NativePurchases.restorePurchases()
//   NativePurchases.manageSubscriptions()
//   NativePurchases.isBillingSupported()
//
// O plugin é carregado SOMENTE por import dinâmico atrás do guarda
// Capacitor.isNativePlatform(). Na web/localhost este arquivo nunca
// importa o plugin: o build web não quebra e nenhum código de compra
// roda fora do app da loja.
//
// No Android, o plugin NÃO informa data de expiração nem `isActive`:
// assinatura ativa = aparece em getPurchases() com
// purchaseState "PURCHASED" (ou "1"). Reembolso some da lista.

import { Capacitor } from "@capacitor/core";
import {
  BASE_PLAN_ID,
  DIAS_TRIAL,
  INTRO_OFFER_ID,
  PRODUCT_ID,
} from "./subscription";

// Tipos mínimos (só os campos que usamos) — evitam depender da
// tipagem interna exata do plugin.
interface ProdutoLoja {
  identifier: string;
  planIdentifier?: string;
  offerToken?: string;
  offerId?: string | null;
  title?: string;
  description?: string;
  price?: number;
  priceString?: string;
  introductoryPrice?: string;
  subscriptionPeriod?: string;
}

interface TransacaoLoja {
  transactionId?: string;
  productIdentifier?: string;
  purchaseDate?: string;
  purchaseState?: string;
  purchaseToken?: string;
  isAcknowledged?: boolean;
  isTrialPeriod?: boolean;
  isInIntroPricePeriod?: boolean;
}

export interface CompraPlay {
  ativa: boolean;
  emPeriodoIntro: boolean;
  /** ISO da próxima cobrança quando dá para calcular (só no período introdutório). */
  proximaCobranca: string | null;
  purchaseToken: string | null;
}

export function isPlataformaNativa(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

function comTimeout<T>(promessa: Promise<T>, ms: number, rotulo: string): Promise<T> {
  return Promise.race([
    promessa,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error("Tempo esgotado ao falar com a Play Store (" + rotulo + "). Verifique a internet e tente de novo.")), ms)
    ),
  ]);
}

async function carregarPlugin() {
  // Import dinâmico: fora do app nativo, o plugin nunca é carregado.
  const mod = await import("@capgo/native-purchases");
  return mod;
}

function erroAmigavel(erro: unknown): Error {
  const mensagem = erro instanceof Error ? erro.message : String(erro);
  const codigo =
    erro !== null && typeof erro === "object" && "code" in erro
      ? String((erro as { code: unknown }).code)
      : "";
  if (codigo === "USER_CANCELED" || /cancel/i.test(mensagem)) {
    return new Error("Compra cancelada. Nenhuma cobrança foi feita.");
  }
  if (codigo === "PRODUCT_NOT_FOUND" || codigo === "ITEM_UNAVAILABLE") {
    return new Error(
      "Produto não encontrado na Play Store. Confira se o produto '" +
        PRODUCT_ID +
        "' foi criado e ativado no Play Console (etapa-9-assinatura.md, passo 4)."
    );
  }
  if (codigo === "PURCHASE_PENDING") {
    return new Error(
      "Compra pendente de aprovação (ex.: pagamento em análise). Assim que a Play confirmar, o acesso libera."
    );
  }
  return new Error("Erro na Play Store: " + mensagem);
}

/** Consulta as compras ativas no aparelho. Retorna null fora do app nativo. */
export async function consultarComprasPlay(): Promise<CompraPlay | null> {
  if (!isPlataformaNativa()) return null;
  const { NativePurchases, PURCHASE_TYPE } = await carregarPlugin();
  const { purchases } = await NativePurchases.getPurchases({
    productType: PURCHASE_TYPE.SUBS,
  });
  const lista = (purchases ?? []) as unknown as TransacaoLoja[];
  const compra = lista.find(
    (p) =>
      p.productIdentifier === PRODUCT_ID &&
      (p.purchaseState === "PURCHASED" || p.purchaseState === "1")
  );
  if (!compra) {
    return {
      ativa: false,
      emPeriodoIntro: false,
      proximaCobranca: null,
      purchaseToken: null,
    };
  }
  const emPeriodoIntro =
    compra.isInIntroPricePeriod === true || compra.isTrialPeriod === true;
  // No período introdutório a próxima cobrança é no 8º dia
  // (7 dias de amostra + renovação no preço cheio). Fora dele, o
  // Android não informa a data — a data exata está na Play Store.
  let proximaCobranca: string | null = null;
  if (emPeriodoIntro && compra.purchaseDate) {
    const data = new Date(compra.purchaseDate);
    data.setDate(data.getDate() + DIAS_TRIAL);
    proximaCobranca = data.toISOString();
  }
  return {
    ativa: true,
    emPeriodoIntro,
    proximaCobranca,
    purchaseToken: compra.purchaseToken ?? null,
  };
}

/** Carrega as ofertas do produto na loja (base + introdutória). */
export async function carregarOfertas(): Promise<{
  intro: ProdutoLoja | null;
  base: ProdutoLoja | null;
}> {
  if (!isPlataformaNativa()) return { intro: null, base: null };
  const { NativePurchases, PURCHASE_TYPE } = await carregarPlugin();
  const { products } = await comTimeout(
    NativePurchases.getProducts({
      productIdentifiers: [PRODUCT_ID],
      productType: PURCHASE_TYPE.SUBS,
    }),
    12000,
    "preços"
  );
  const lista = (products ?? []) as unknown as ProdutoLoja[];
  // No Android, getProducts() devolve uma entrada por oferta elegível:
  // a oferta introdutória tem offerId = INTRO_OFFER_ID e a base tem
  // offerId nulo.
  const intro =
    lista.find((p) => p.offerId === INTRO_OFFER_ID) ??
    lista.find((p) => p.offerToken !== undefined && p.offerId !== null) ??
    null;
  const base = lista.find((p) => p.offerId === null || p.offerId === undefined) ?? null;
  return { intro, base };
}

/**
 * Inicia a compra da oferta introdutória (R$ 1,99 / 7 dias).
 * Usa o offerToken exato da oferta exibida — é ele que garante que
 * a Play cobre a oferta introdutória e não o plano base.
 * Sem offerToken (fallback), usa o plano base.
 */
export async function assinarIntro(): Promise<void> {
  if (!isPlataformaNativa()) {
    throw new Error(
      "A compra só funciona no app instalado pela Play Store. Na web/localhost não há cobrança."
    );
  }
  try {
    const { intro } = await carregarOfertas();
    const { NativePurchases, PURCHASE_TYPE } = await carregarPlugin();
    if (intro && intro.offerToken) {
      await NativePurchases.purchaseProduct({
        productIdentifier: PRODUCT_ID,
        productType: PURCHASE_TYPE.SUBS,
        offerToken: intro.offerToken,
      });
    } else {
      await NativePurchases.purchaseProduct({
        productIdentifier: PRODUCT_ID,
        productType: PURCHASE_TYPE.SUBS,
        planIdentifier: BASE_PLAN_ID,
      });
    }
  } catch (erro) {
    throw erroAmigavel(erro);
  }
}

/** "Já assinei / Restaurar compra" — reimporta as compras da loja. */
export async function restaurarCompras(): Promise<CompraPlay | null> {
  if (!isPlataformaNativa()) {
    throw new Error(
      "A restauração só funciona no app instalado pela Play Store."
    );
  }
  try {
    const { NativePurchases } = await carregarPlugin();
    await NativePurchases.restorePurchases();
    return await consultarComprasPlay();
  } catch (erro) {
    throw erroAmigavel(erro);
  }
}

/** Abre a página de gerenciamento de assinaturas da Play Store (cancelar). */
export async function abrirGerenciamentoAssinatura(): Promise<void> {
  if (!isPlataformaNativa()) {
    window.open(
      "https://play.google.com/store/account/subscriptions",
      "_blank",
      "noopener"
    );
    return;
  }
  const { NativePurchases } = await carregarPlugin();
  await NativePurchases.manageSubscriptions();
}

/** true quando o aparelho suporta cobrança (só faz sentido no app nativo). */
export async function isBillingSuportado(): Promise<boolean> {
  if (!isPlataformaNativa()) return false;
  try {
    const { NativePurchases } = await carregarPlugin();
    const { isBillingSupported } = await NativePurchases.isBillingSupported();
    return isBillingSupported === true;
  } catch {
    return false;
  }
}
