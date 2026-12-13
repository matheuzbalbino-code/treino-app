// Etapa 9 — Assinatura (login + paywall + Play Billing + LGPD).
// Cliente Supabase: SOMENTE a chave pública (anon). A chave de serviço
// (service_role) NUNCA entra no app — só como segredo da Edge Function
// (ver supabase/functions/rtdn-webhook/index.ts).
//
// Pré-requisito: criar o projeto no Supabase e preencher .env.local com
// NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY
// (ver etapa-9-assinatura.md, passo 1). Sem essas variáveis o app mostra
// a tela de aviso de configuração em vez de travar.

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

// Google OAuth só aparece no AuthForm quando esta variável for "1"
// (o provedor precisa estar habilitado no dashboard do Supabase —
// ver etapa-9-assinatura.md, passo 1).
export const GOOGLE_OAUTH_HABILITADO =
  process.env.NEXT_PUBLIC_SUPABASE_GOOGLE_OAUTH === "1";

function isPlaceholder(valor: string): boolean {
  return (
    valor.includes("PLACEHOLDER") ||
    valor.includes("SEU-PROJETO") ||
    valor.includes("SUA-CHAVE")
  );
}

export const isSupabaseConfigurado =
  SUPABASE_URL.startsWith("https://") &&
  !isPlaceholder(SUPABASE_URL) &&
  SUPABASE_ANON_KEY.length > 0 &&
  !isPlaceholder(SUPABASE_ANON_KEY);

let cliente: SupabaseClient | null = null;

/** Retorna o cliente Supabase ou null quando ainda não configurado. */
export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigurado) return null;
  if (!cliente) {
    cliente = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true },
    });
  }
  return cliente;
}

/**
 * Solicita a exclusão da conta e dos dados (LGPD, art. 18, VI).
 * Grava o pedido na tabela `exclusao_conta`; o processamento
 * (apagar o usuário no Supabase Auth + apagar as linhas de
 * profiles/assinaturas) está documentado em etapa-9-assinatura.md.
 * Os dados de treino ficam no aparelho (localStorage) e são apagados
 * pelo botão "Apagar dados locais" nas Configurações.
 */
export async function solicitarExclusaoConta(userId: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Supabase não configurado.");
  const { error } = await supabase.from("exclusao_conta").insert({
    user_id: userId,
    solicitado_em: new Date().toISOString(),
  });
  if (error) throw new Error("Não foi possível registrar o pedido: " + error.message);
}
