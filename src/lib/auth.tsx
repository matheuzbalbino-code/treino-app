// Etapa 9 — Assinatura.
// Sessão do usuário via Supabase Auth (plano gratuito). NÃO existe
// autenticação caseira aqui: cadastro, login, recuperação de senha e
// login com Google são todos do Supabase Auth. Senha (hash) fica com
// o Supabase — nunca no nosso código.

"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import {
  GOOGLE_OAUTH_HABILITADO,
  getSupabase,
  isSupabaseConfigurado,
} from "./supabase";
import {
  verificarAssinatura,
  type ResultadoAssinatura,
} from "./subscription";

const CHAVE_CONSENTIMENTO_PENDENTE = "irontrack_consentimento_pendente";

export type EstadoAssinatura = "carregando" | "ativa" | "inativa";

interface AuthContexto {
  configurado: boolean;
  carregando: boolean;
  usuario: User | null;
  statusAssinatura: EstadoAssinatura;
  detalheAssinatura: ResultadoAssinatura | null;
  /** true quando o usuário chegou pelo link de recuperação de senha. */
  recuperandoSenha: boolean;
  googleOAuthHabilitado: boolean;
  entrar: (email: string, senha: string) => Promise<void>;
  cadastrar: (email: string, senha: string) => Promise<"ok" | "confirmar-email">;
  sair: () => Promise<void>;
  recuperarSenha: (email: string) => Promise<void>;
  entrarComGoogle: () => Promise<void>;
  atualizarSenha: (novaSenha: string) => Promise<void>;
  atualizarAssinatura: () => Promise<void>;
}

const Contexto = createContext<AuthContexto | null>(null);

/**
 * Garante a linha do usuário em `profiles` com o consentimento LGPD.
 * O instante do aceite vem do metadata do cadastro (e-mail/senha) ou
 * da flag guardada antes do redirecionamento do Google.
 */
async function garantirPerfil(usuario: User): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;
  let consentimento: string | null =
    typeof usuario.user_metadata?.consentimento_lgpd_em === "string"
      ? (usuario.user_metadata.consentimento_lgpd_em as string)
      : null;
  if (!consentimento) {
    try {
      consentimento = window.localStorage.getItem(CHAVE_CONSENTIMENTO_PENDENTE);
      window.localStorage.removeItem(CHAVE_CONSENTIMENTO_PENDENTE);
    } catch {
      consentimento = null;
    }
  }
  await supabase.from("profiles").upsert(
    {
      id: usuario.id,
      consentimento_lgpd_em: consentimento ?? new Date().toISOString(),
    },
    { onConflict: "id" }
  );
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [carregando, setCarregando] = useState(true);
  const [usuario, setUsuario] = useState<User | null>(null);
  const [statusAssinatura, setStatusAssinatura] =
    useState<EstadoAssinatura>("carregando");
  const [detalheAssinatura, setDetalheAssinatura] =
    useState<ResultadoAssinatura | null>(null);
  const [recuperandoSenha, setRecuperandoSenha] = useState(false);

  const checarAssinatura = useCallback(async (user: User | null) => {
    if (!user) {
      setStatusAssinatura("inativa");
      setDetalheAssinatura(null);
      return;
    }
    setStatusAssinatura("carregando");
    const resultado = await verificarAssinatura(user.id, user.email);
    setDetalheAssinatura(resultado);
    setStatusAssinatura(resultado.status);
  }, []);

  const atualizarAssinatura = useCallback(async () => {
    await checarAssinatura(usuario);
  }, [checarAssinatura, usuario]);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      setCarregando(false);
      setStatusAssinatura("inativa");
      return;
    }
    let ativo = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!ativo) return;
      const sessao: Session | null = data.session;
      setUsuario(sessao?.user ?? null);
      await checarAssinatura(sessao?.user ?? null);
      setCarregando(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange(
      async (evento, sessao) => {
        if (!ativo) return;
        if (evento === "PASSWORD_RECOVERY") setRecuperandoSenha(true);
        if (evento === "SIGNED_IN" && sessao?.user) {
          await garantirPerfil(sessao.user);
        }
        setUsuario(sessao?.user ?? null);
        await checarAssinatura(sessao?.user ?? null);
        setCarregando(false);
      }
    );
    return () => {
      ativo = false;
      listener.subscription.unsubscribe();
    };
  }, [checarAssinatura]);

  const entrar = useCallback(async (email: string, senha: string) => {
    const supabase = getSupabase();
    if (!supabase) throw new Error("Supabase não configurado.");
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: senha,
    });
    if (error) throw new Error(traduzirErroAuth(error.message));
  }, []);

  const cadastrar = useCallback(
    async (email: string, senha: string): Promise<"ok" | "confirmar-email"> => {
      const supabase = getSupabase();
      if (!supabase) throw new Error("Supabase não configurado.");
      const consentimento = new Date().toISOString();
      const { data, error } = await supabase.auth.signUp({
        email,
        password: senha,
        options: { data: { consentimento_lgpd_em: consentimento } },
      });
      if (error) throw new Error(traduzirErroAuth(error.message));
      // Sem sessão = confirmação de e-mail ligada no projeto.
      if (!data.session) return "confirmar-email";
      return "ok";
    },
    []
  );

  const sair = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    await supabase.auth.signOut();
    setUsuario(null);
    setStatusAssinatura("inativa");
    setDetalheAssinatura(null);
  }, []);

  const recuperarSenha = useCallback(async (email: string) => {
    const supabase = getSupabase();
    if (!supabase) throw new Error("Supabase não configurado.");
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo:
        typeof window !== "undefined" ? window.location.origin : undefined,
    });
    if (error) throw new Error(traduzirErroAuth(error.message));
  }, []);

  const entrarComGoogle = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) throw new Error("Supabase não configurado.");
    try {
      window.localStorage.setItem(
        CHAVE_CONSENTIMENTO_PENDENTE,
        new Date().toISOString()
      );
    } catch {
      // Sem localStorage, o consentimento é registrado na volta do login.
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo:
          typeof window !== "undefined" ? window.location.origin : undefined,
      },
    });
    if (error) throw new Error(traduzirErroAuth(error.message));
  }, []);

  const atualizarSenha = useCallback(async (novaSenha: string) => {
    const supabase = getSupabase();
    if (!supabase) throw new Error("Supabase não configurado.");
    const { error } = await supabase.auth.updateUser({ password: novaSenha });
    if (error) throw new Error(traduzirErroAuth(error.message));
    setRecuperandoSenha(false);
  }, []);

  const valor = useMemo<AuthContexto>(
    () => ({
      configurado: isSupabaseConfigurado,
      carregando,
      usuario,
      statusAssinatura,
      detalheAssinatura,
      recuperandoSenha,
      googleOAuthHabilitado: GOOGLE_OAUTH_HABILITADO,
      entrar,
      cadastrar,
      sair,
      recuperarSenha,
      entrarComGoogle,
      atualizarSenha,
      atualizarAssinatura,
    }),
    [
      carregando,
      usuario,
      statusAssinatura,
      detalheAssinatura,
      recuperandoSenha,
      entrar,
      cadastrar,
      sair,
      recuperarSenha,
      entrarComGoogle,
      atualizarSenha,
      atualizarAssinatura,
    ]
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useAuth(): AuthContexto {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de <AuthProvider>.");
  return ctx;
}

function traduzirErroAuth(mensagem: string): string {
  if (/invalid login credentials/i.test(mensagem)) {
    return "E-mail ou senha incorretos.";
  }
  if (/user already registered/i.test(mensagem)) {
    return "Este e-mail já tem conta. Use Entrar ou Recuperação de senha.";
  }
  if (/password should be at least/i.test(mensagem)) {
    return "A senha precisa ter pelo menos 6 caracteres.";
  }
  if (/invalid email/i.test(mensagem)) {
    return "E-mail inválido.";
  }
  if (/email not confirmed/i.test(mensagem)) {
    return "Confirme seu e-mail antes de entrar (veja a caixa de entrada).";
  }
  if (/too many requests/i.test(mensagem)) {
    return "Muitas tentativas. Aguarde alguns minutos e tente de novo.";
  }
  return mensagem;
}
