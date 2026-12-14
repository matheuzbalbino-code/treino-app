// Etapa 9 — Assinatura.
// Fonte da verdade do pagamento: o Play Billing no aparelho
// (plugin getPurchases a cada abertura). O Supabase guarda só um
// ESPELHO (tabela `assinaturas`) usado como fallback quando o
// aparelho está offline. O app NUNCA vê dados de cartão.
//
// Regra travada (v1): os dados de treino CONTINUAM em localStorage.
// Nada de fichas/histórico migra para o Supabase neste pacote —
// risco zero de perda de dados.

import { Capacitor } from "@capacitor/core";
import { getSupabase } from "./supabase";

// ---------------------------------------------------------------------------
// Identificadores — VALORES SUGERIDOS que o Mateus cria no Play Console.
// Não são credenciais existentes: o produto ainda não existe.
// Criar exatamente com estes IDs (ver etapa-9-assinatura.md, passo 4).
// ---------------------------------------------------------------------------
export const PRODUCT_ID = "irontrack_mensal";
export const BASE_PLAN_ID = "mensal";
export const INTRO_OFFER_ID = "amostra-7-dias";

export const PRECO_TRIAL = "R$ 1,99";
export const PRECO_MENSAL = "R$ 19,90";
export const DIAS_TRIAL = 7;

export type StatusAssinatura = "ativa" | "inativa";

export interface ResultadoAssinatura {
  status: StatusAssinatura;
  /** De onde veio a decisão: Play, espelho do Supabase, simulação de dev, acesso liberado (tester) ou ausência de compra. */
  fonte: "play" | "espelho" | "simulacao" | "tester" | "sem-compra";
  /** true quando a assinatura ativa está no período da oferta introdutória (R$ 1,99 / 7 dias). */
  emPeriodoIntro: boolean;
  /** Próxima cobrança (ISO) quando conhecida — no Android o plugin não informa a data de expiração. */
  proximaCobranca: string | null;
  purchaseToken: string | null;
}

const INATIVA: ResultadoAssinatura = {
  status: "inativa",
  fonte: "sem-compra",
  emPeriodoIntro: false,
  proximaCobranca: null,
  purchaseToken: null,
};

// ---------------------------------------------------------------------------
// Acesso liberado (tester / dono) — NÃO é assinatura paga.
// E-mails nesta lista passam direto pelo paywall, sem comprar nada.
// É a "versão especial" do dono do app: ele usa tudo sem pagar a
// própria assinatura. Para liberar mais alguém (ex.: Renan, professor),
// basta adicionar o e-mail dele na lista abaixo. Todo o resto do app
// continua igual — quem não está na lista cai no paywall normal.
// A verificação é pelo e-mail da conta logada; funciona na web e no app.
// ---------------------------------------------------------------------------
export const EMAILS_TESTER = ["matheuz55@hotmail.com", "leoaguiar78@gmail.com", "matheuzbalbino@gmail.com"];

export function isEmailTester(email: string | null | undefined): boolean {
  if (!email) return false;
  return EMAILS_TESTER.some((e) => e.toLowerCase() === email.toLowerCase());
}

// ---------------------------------------------------------------------------
// Simulação de desenvolvimento — SOMENTE local, NUNCA na loja.
// Só vale quando TODAS as condições forem verdadeiras:
//   1. .env.local tem NEXT_PUBLIC_IRONTRACK_DEV_SIMULACAO=1
//      (nunca colocar essa variável no deploy/Vercel), E
//   2. o app NÃO está rodando no build nativo da loja.
// O estado simulado fica em localStorage (chave abaixo) e é lido
// só nesse modo. Na Play, a simulação não existe.
// ---------------------------------------------------------------------------
const CHAVE_SIMULACAO = "irontrack_dev_assinatura";

export function isSimulacaoDevHabilitada(): boolean {
  if (typeof window === "undefined") return false;
  if (process.env.NEXT_PUBLIC_IRONTRACK_DEV_SIMULACAO !== "1") return false;
  try {
    return !Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function lerSimulacaoLocal(): "ativa" | "inativa" | null {
  try {
    const valor = window.localStorage.getItem(CHAVE_SIMULACAO);
    return valor === "ativa" || valor === "inativa" ? valor : null;
  } catch {
    return null;
  }
}

/** Usado só na tela de teste local (ver etapa-9-assinatura.md). */
export function definirSimulacaoLocal(valor: "ativa" | "inativa" | null): void {
  try {
    if (valor === null) window.localStorage.removeItem(CHAVE_SIMULACAO);
    else window.localStorage.setItem(CHAVE_SIMULACAO, valor);
  } catch {
    // localStorage indisponível: a simulação simplesmente não persiste.
  }
}

// ---------------------------------------------------------------------------
// Espelho no Supabase (tabela `assinaturas`)
// ---------------------------------------------------------------------------
interface LinhaAssinatura {
  user_id: string;
  status: string;
  expira_em: string | null;
  purchase_token: string | null;
  updated_at: string;
}

export async function buscarEspelho(
  userId: string
): Promise<LinhaAssinatura | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("assinaturas")
    .select("user_id, status, expira_em, purchase_token, updated_at")
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !data) return null;
  return data as unknown as LinhaAssinatura;
}

export async function sincronizarEspelho(
  userId: string,
  resultado: ResultadoAssinatura
): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;
  await supabase.from("assinaturas").upsert(
    {
      user_id: userId,
      status: resultado.status,
      expira_em: resultado.proximaCobranca,
      purchase_token: resultado.purchaseToken,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );
}

// ---------------------------------------------------------------------------
// Verificação principal — chamada a cada abertura do app.
// Ordem: simulação de dev → acesso liberado (tester) → Play Billing →
// espelho (fallback offline). A simulação vem antes de propósito: com
// ela ligada dá para testar o paywall mesmo sendo tester.
// ---------------------------------------------------------------------------
export async function verificarAssinatura(
  userId: string | null,
  email?: string | null
): Promise<ResultadoAssinatura> {
  // 1. Simulação de dev (local, fora da loja).
  if (isSimulacaoDevHabilitada()) {
    const simulado = lerSimulacaoLocal();
    if (simulado !== null) {
      return {
        status: simulado,
        fonte: "simulacao",
        emPeriodoIntro: false,
        proximaCobranca: null,
        purchaseToken: null,
      };
    }
    return { ...INATIVA, fonte: "simulacao" };
  }

  // 1b. Acesso liberado (tester / dono) — passa direto, sem paywall.
  if (isEmailTester(email)) {
    return {
      status: "ativa",
      fonte: "tester",
      emPeriodoIntro: false,
      proximaCobranca: null,
      purchaseToken: null,
    };
  }

  // 2. Play Billing no aparelho (só existe no build nativo).
  try {
    const { consultarComprasPlay } = await import("./billing");
    const play = await consultarComprasPlay();
    if (play !== null) {
      const resultado: ResultadoAssinatura = {
        status: play.ativa ? "ativa" : "inativa",
        fonte: "play",
        emPeriodoIntro: play.emPeriodoIntro,
        proximaCobranca: play.proximaCobranca,
        purchaseToken: play.purchaseToken,
      };
      if (userId) await sincronizarEspelho(userId, resultado);
      return resultado;
    }
  } catch {
    // Sem Billing (web/localhost ou erro): cai para o espelho abaixo.
  }

  // 3. Espelho no Supabase — fallback offline / web.
  // Só confia no espelho se ele foi atualizado há menos de 24h;
  // espelho velho não libera ninguém (volta para o paywall).
  if (userId) {
    const espelho = await buscarEspelho(userId);
    if (espelho && espelho.status === "ativa") {
      const atualizadoEm = new Date(espelho.updated_at).getTime();
      if (Date.now() - atualizadoEm < 24 * 60 * 60 * 1000) {
        return {
          status: "ativa",
          fonte: "espelho",
          emPeriodoIntro: false,
          proximaCobranca: espelho.expira_em,
          purchaseToken: espelho.purchase_token,
        };
      }
    }
  }

  return INATIVA;
}
