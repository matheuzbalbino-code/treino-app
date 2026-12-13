// Etapa 9 — Assinatura (endurecimento do lado do servidor).
// Webhook RTDN (Real-Time Developer Notifications) da Google Play.
//
// O QUE É: quando uma assinatura muda na Play (compra, renovação,
// cancelamento, expiração, reembolso), a Google publica uma mensagem
// num tópico Pub/Sub. Este Edge Function recebe o push do Pub/Sub e
// atualiza o espelho `assinaturas` no Supabase — assim o espelho não
// depende só do aparelho do aluno.
//
// O QUE NÃO É: não é a fonte da verdade (a fonte continua sendo o
// Play Billing no aparelho) e NÃO valida a compra contra a API da
// Google — a validação completa (chamada à Play Developer API com
// service account) é um endurecimento futuro, documentado em
// etapa-9-assinatura.md, passo 6.
//
// SEGREDOS: SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são lidos de
// variáveis de ambiente da função (Dashboard → Edge Functions →
// Secrets). A chave de serviço NUNCA aparece neste arquivo.
//
// COMO LIGAR (resumo — passo a passo em etapa-9-assinatura.md):
//   1. supabase functions deploy rtdn-webhook
//   2. Criar o tópico Pub/Sub + assinatura push para a URL da função
//      no Google Cloud (mesmo projeto da Play Console).
//   3. Na Play Console, ligar o RTDN ao tópico.
//
// AUTENTICIDADE DO PUSH: o Pub/Sub assina o push com um JWT da conta
// de serviço do Google. Em produção, valide esse JWT (ou restrinja a
// função a chamadas com o token esperado) antes de confiar no corpo.
// Este esboço aceita o corpo e registra a origem no log; a validação
// do JWT é o próximo passo de endurecimento (ver .md).

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_SERVICE_ROLE_KEY =
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

// Tipos de notificação de assinatura do RTDN (Google Play).
// 1 recuperada, 2 renovada, 3 cancelada, 4 comprada, 5 em espera,
// 6 em carência, 7 reiniciada, 8 mudança de preço confirmada,
// 9 adiada, 10 pausada, 11 agenda de pausa alterada,
// 12 revogada, 13 expirada.
const STATUS_POR_TIPO: Record<number, string> = {
  1: "ativa", // SUBSCRIPTION_RECOVERED
  2: "ativa", // SUBSCRIPTION_RENEWED
  3: "cancelada", // SUBSCRIPTION_CANCELED (segue ativa até o fim do período pago)
  4: "ativa", // SUBSCRIPTION_PURCHASED
  5: "pendente", // SUBSCRIPTION_ON_HOLD
  6: "pendente", // SUBSCRIPTION_IN_GRACE_PERIOD
  7: "ativa", // SUBSCRIPTION_RESTARTED
  8: "ativa", // SUBSCRIPTION_PRICE_CHANGE_CONFIRMED
  9: "ativa", // SUBSCRIPTION_DEFERRED
  10: "pendente", // SUBSCRIPTION_PAUSED
  11: "pendente", // SUBSCRIPTION_PAUSE_SCHEDULE_CHANGED
  12: "expirada", // SUBSCRIPTION_REVOKED
  13: "expirada", // SUBSCRIPTION_EXPIRED
};

interface RtdnMessage {
  version?: string;
  packageName?: string;
  eventTimeMillis?: string;
  subscriptionNotification?: {
    version?: string;
    notificationType?: number;
    purchaseToken?: string;
    subscriptionId?: string;
  };
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error("rtdn-webhook: segredos SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY ausentes.");
    return new Response("Function not configured", { status: 500 });
  }

  let corpo: unknown;
  try {
    corpo = await req.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  // Push do Pub/Sub: { message: { data: "<base64>", messageId, ... } }
  const dataBase64 =
    (corpo as { message?: { data?: string } })?.message?.data ?? "";
  if (!dataBase64) {
    return new Response("Missing message data", { status: 400 });
  }

  let notificacao: RtdnMessage;
  try {
    const texto = atob(dataBase64);
    notificacao = JSON.parse(texto) as RtdnMessage;
  } catch {
    return new Response("Invalid RTDN payload", { status: 400 });
  }

  const sub = notificacao.subscriptionNotification;
  const purchaseToken = sub?.purchaseToken;
  const notificationType = sub?.notificationType;
  const subscriptionId = sub?.subscriptionId;

  // Sem token ou sem tipo, não há o que espelhar — registra e aceita.
  if (!purchaseToken || notificationType === undefined) {
    console.log("rtdn-webhook: notificação sem purchaseToken/tipo, ignorada.", {
      subscriptionId,
    });
    return new Response("OK", { status: 200 });
  }

  const status = STATUS_POR_TIPO[notificationType] ?? "pendente";

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // O espelho é atualizado pelo purchase_token: o app grava o token
  // na linha do usuário quando sincroniza após a compra (ver
  // src/lib/subscription.ts). Se nenhuma linha existir ainda (compra
  // feita antes do primeiro login), o webhook não inventa usuário —
  // a linha é criada na próxima sincronização do app.
  const { data, error } = await supabase
    .from("assinaturas")
    .update({
      status,
      updated_at: new Date().toISOString(),
    })
    .eq("purchase_token", purchaseToken)
    .select("user_id");

  if (error) {
    console.error("rtdn-webhook: erro ao atualizar espelho.", error);
    return new Response("Mirror update failed", { status: 500 });
  }

  console.log("rtdn-webhook: espelho atualizado.", {
    subscriptionId,
    notificationType,
    status,
    linhas: data?.length ?? 0,
  });

  return new Response("OK", { status: 200 });
});
