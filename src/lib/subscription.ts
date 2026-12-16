// Etapa 9 â€” Assinatura.
// Fonte da verdade do pagamento: o Play Billing no aparelho
// (plugin getPurchases a cada abertura). O Supabase guarda sÃ³ um
// ESPELHO (tabela `assinaturas`) usado como fallback quando o
// aparelho estÃ¡ offline. O app NUNCA vÃª dados de cartÃ£o.
//
// Regra travada (v1): os dados de treino CONTINUAM em localStorage.
// Nada de fichas/histÃ³rico migra para o Supabase neste pacote â€”
// risco zero de perda de dados.

import { Capacitor } from "@capacitor/core";
import { getSupabase } from "./supabase";

// ---------------------------------------------------------------------------
// Identificadores â€” VALORES SUGERIDOS que o Mateus cria no Play Console.
// NÃ£o sÃ£o credenciais existentes: o produto ainda nÃ£o existe.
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
  /** De onde veio a decisÃ£o: Play, espelho do Supabase, simulaÃ§Ã£o de dev, acesso liberado (tester) ou ausÃªncia de compra. */
  fonte: "play" | "espelho" | "simulacao" | "tester" | "sem-compra";
  /** true quando a assinatura ativa estÃ¡ no perÃ­odo da oferta introdutÃ³ria (R$ 1,99 / 7 dias). */
  emPeriodoIntro: boolean;
  /** PrÃ³xima cobranÃ§a (ISO) quando conhecida â€” no Android o plugin nÃ£o informa a data de expiraÃ§Ã£o. */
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
// Acesso liberado (tester / dono) â€” NÃƒO Ã© assinatura paga.
// E-mails nesta lista passam direto pelo paywall, sem comprar nada.
// Ã‰ a "versÃ£o especial" do dono do app: ele usa tudo sem pagar a
// prÃ³pria assinatura. Para liberar mais alguÃ©m (ex.: Renan, professor),
// basta adicionar o e-mail dele na lista abaixo. Todo o resto do app
// continua igual â€” quem nÃ£o estÃ¡ na lista cai no paywall normal.
// A verificaÃ§Ã£o Ã© pelo e-mail da conta logada; funciona na web e no app.
// ---------------------------------------------------------------------------
export const EMAILS_TESTER = ["doresjuana@gmail.com", "marques19121991@gmail.com", "miguelluispiperbalbino@gmail.com", "renancarvalho.fpf@gmail.com", "serrano90289@gmail.com", "mucatanaka@gmail.com", "mikamiguel2208@gmail.com", "pedtibia@gmail.com", "gabrielfantini2016@gmail.com", "williamaparecidoribeiro1504@gmail.com", "jhowhique478@gmail.com", "daniel.esp.bar@gmail.com", "gazozaholand@gmail.com", "galaxxi165@gmail.com", "maicow.guima@gmail.com", "matik2564@gmail.com", "murilo.pqt954@gmail.com", "a.rikardop@gmail.com", "gabi.piovezan89@gmail.com", "guilherme.lima.domingues90@gmail.com", "matheusbalb@outlook.com", "leoaguiar78@gmail.com", "matheuzbalbino@gmail.com"];

export function isEmailTester(email: string | null | undefined): boolean {
  if (!email) return false;
  return EMAILS_TESTER.some((e) => e.toLowerCase() === email.toLowerCase());
}

// ---------------------------------------------------------------------------
// SimulaÃ§Ã£o de desenvolvimento â€” SOMENTE local, NUNCA na loja.
// SÃ³ vale quando TODAS as condiÃ§Ãµes forem verdadeiras:
//   1. .env.local tem NEXT_PUBLIC_IRONTRACK_DEV_SIMULACAO=1
//      (nunca colocar essa variÃ¡vel no deploy/Vercel), E
//   2. o app NÃƒO estÃ¡ rodando no build nativo da loja.
// O estado simulado fica em localStorage (chave abaixo) e Ã© lido
// sÃ³ nesse modo. Na Play, a simulaÃ§Ã£o nÃ£o existe.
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

/** Usado sÃ³ na tela de teste local (ver etapa-9-assinatura.md). */
export function definirSimulacaoLocal(valor: "ativa" | "inativa" | null): void {
  try {
    if (valor === null) window.localStorage.removeItem(CHAVE_SIMULACAO);
    else window.localStorage.setItem(CHAVE_SIMULACAO, valor);
  } catch {
    // localStorage indisponÃ­vel: a simulaÃ§Ã£o simplesmente nÃ£o persiste.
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
// VerificaÃ§Ã£o principal â€” chamada a cada abertura do app.
// Ordem: simulaÃ§Ã£o de dev â†’ acesso liberado (tester) â†’ Play Billing â†’
// espelho (fallback offline). A simulaÃ§Ã£o vem antes de propÃ³sito: com
// ela ligada dÃ¡ para testar o paywall mesmo sendo tester.
// ---------------------------------------------------------------------------
export async function verificarAssinatura(
  userId: string | null,
  email?: string | null
): Promise<ResultadoAssinatura> {
  // 1. SimulaÃ§Ã£o de dev (local, fora da loja).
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

  // 1b. Acesso liberado (tester / dono) â€” passa direto, sem paywall.
  if (isEmailTester(email)) {
    return {
      status: "ativa",
      fonte: "tester",
      emPeriodoIntro: false,
      proximaCobranca: null,
      purchaseToken: null,
    };
  }

  // 2. Play Billing no aparelho (sÃ³ existe no build nativo).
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

  // 3. Espelho no Supabase â€” fallback offline / web.
  // SÃ³ confia no espelho se ele foi atualizado hÃ¡ menos de 24h;
  // espelho velho nÃ£o libera ninguÃ©m (volta para o paywall).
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

