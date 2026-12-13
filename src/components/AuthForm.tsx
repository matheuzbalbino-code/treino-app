// Etapa 9 — Assinatura.
// Cadastro / login / recuperação de senha via Supabase Auth, com
// checkbox de consentimento LGPD no cadastro (aceite explícito,
// registrado com data em `profiles.consentimento_lgpd_em`).

"use client";

import React, { useState } from "react";
import { useAuth } from "../lib/auth";

type Modo = "login" | "cadastro" | "recuperar";

export function AuthForm() {
  const auth = useAuth();
  const [modo, setModo] = useState<Modo>("login");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [consentimento, setConsentimento] = useState(false);
  const [processando, setProcessando] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  async function executar(fn: () => Promise<void>) {
    setErro("");
    setAviso("");
    setProcessando(true);
    try {
      await fn();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro inesperado.");
    } finally {
      setProcessando(false);
    }
  }

  // Chegou pelo link de recuperação de senha: só pede a nova senha.
  if (auth.recuperandoSenha) {
    return (
      <TelaAuth titulo="Criar nova senha" subtitulo="Defina a nova senha da sua conta.">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (novaSenha.length < 6) {
              setErro("A senha precisa ter pelo menos 6 caracteres.");
              return;
            }
            void executar(async () => {
              await auth.atualizarSenha(novaSenha);
              setAviso("Senha alterada. Você já pode usar o app.");
            });
          }}
          className="space-y-4"
        >
          <Campo
            label="Nova senha"
            type="password"
            value={novaSenha}
            onChange={setNovaSenha}
            placeholder="Mínimo 6 caracteres"
          />
          {erro !== "" && <p className="text-sm text-red-400">{erro}</p>}
          {aviso !== "" && <p className="text-sm text-green-400">{aviso}</p>}
          <BotaoPrincipal disabled={processando}>
            {processando ? "Salvando..." : "Salvar nova senha"}
          </BotaoPrincipal>
        </form>
      </TelaAuth>
    );
  }

  const titulo =
    modo === "login"
      ? "Entrar no IronTrack"
      : modo === "cadastro"
        ? "Criar sua conta"
        : "Recuperar senha";
  const subtitulo =
    modo === "login"
      ? "Entre para acessar seus treinos."
      : modo === "cadastro"
        ? "Conta gratuita. A assinatura é cobrada só depois, pela Play Store."
        : "Enviamos um link de recuperação para o seu e-mail.";

  return (
    <TelaAuth titulo={titulo} subtitulo={subtitulo}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (modo === "cadastro" && !consentimento) {
            setErro("Marque o aceite da Política de Privacidade e dos Termos de Uso para criar a conta.");
            return;
          }
          if (modo === "cadastro" && senha !== confirmarSenha) {
            setErro("As senhas não conferem.");
            return;
          }
          void executar(async () => {
            if (modo === "login") {
              await auth.entrar(email.trim(), senha);
            } else if (modo === "cadastro") {
              const resultado = await auth.cadastrar(email.trim(), senha);
              if (resultado === "confirmar-email") {
                setAviso(
                  "Conta criada. Confirme seu e-mail (veja a caixa de entrada e o spam) e depois entre aqui."
                );
              }
            } else {
              await auth.recuperarSenha(email.trim());
              setAviso("Se o e-mail existir, o link de recuperação foi enviado.");
            }
          });
        }}
        className="space-y-4"
      >
        <Campo
          label="E-mail"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="voce@email.com"
        />
        {modo !== "recuperar" && (
          <Campo
            label="Senha"
            type="password"
            value={senha}
            onChange={setSenha}
            placeholder="Mínimo 6 caracteres"
          />
        )}
        {modo === "cadastro" && (
          <>
            <Campo
              label="Confirmar senha"
              type="password"
              value={confirmarSenha}
              onChange={setConfirmarSenha}
              placeholder="Repita a senha"
            />
            <label className="flex items-start gap-2 text-sm text-[var(--muted)] cursor-pointer">
              <input
                type="checkbox"
                checked={consentimento}
                onChange={(e) => setConsentimento(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 accent-red-600"
              />
              <span>
                Li e aceito a{" "}
                <a href="/privacidade" className="underline text-[var(--foreground)]">
                  Política de Privacidade
                </a>{" "}
                e os{" "}
                <a href="/termos" className="underline text-[var(--foreground)]">
                  Termos de Uso
                </a>
                , incluindo o tratamento do meu e-mail e dos dados de treino para o
                funcionamento do app. O aceite fica registrado com a data.
              </span>
            </label>
          </>
        )}

        {erro !== "" && <p className="text-sm text-red-400">{erro}</p>}
        {aviso !== "" && <p className="text-sm text-green-400">{aviso}</p>}

        <BotaoPrincipal disabled={processando}>
          {processando
            ? "Aguarde..."
            : modo === "login"
              ? "Entrar"
              : modo === "cadastro"
                ? "Criar conta"
                : "Enviar link de recuperação"}
        </BotaoPrincipal>
      </form>

      {auth.googleOAuthHabilitado && modo !== "recuperar" && (
        <button
          type="button"
          disabled={processando || (modo === "cadastro" && !consentimento)}
          onClick={() =>
            void executar(async () => {
              if (modo === "cadastro" && !consentimento) {
                setErro("Marque o aceite da Política de Privacidade e dos Termos de Uso para criar a conta.");
                return;
              }
              await auth.entrarComGoogle();
            })
          }
          className="mt-3 w-full rounded-xl border border-[var(--card-border)] bg-[var(--card)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)] hover:opacity-80 transition-opacity disabled:opacity-50"
        >
          Continuar com Google
        </button>
      )}

      <div className="mt-4 text-center text-sm text-[var(--muted)] space-x-1">
        {modo === "login" && (
          <>
            <button type="button" onClick={() => setModo("cadastro")} className="underline text-[var(--foreground)]">
              Criar conta
            </button>
            <span>·</span>
            <button type="button" onClick={() => setModo("recuperar")} className="underline text-[var(--foreground)]">
              Esqueci a senha
            </button>
          </>
        )}
        {modo === "cadastro" && (
          <button type="button" onClick={() => setModo("login")} className="underline text-[var(--foreground)]">
            Já tenho conta — entrar
          </button>
        )}
        {modo === "recuperar" && (
          <button type="button" onClick={() => setModo("login")} className="underline text-[var(--foreground)]">
            Voltar para o login
          </button>
        )}
      </div>

      <p className="mt-4 text-center text-xs text-[var(--muted)]">
        Seus treinos continuam salvos neste aparelho. O login só identifica
        quem assinou — o app nunca pede nem guarda dados de cartão.
      </p>
    </TelaAuth>
  );
}

function TelaAuth({
  titulo,
  subtitulo,
  children,
}: {
  titulo: string;
  subtitulo: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen pb-24 bg-[var(--background)] flex items-start justify-center px-4 pt-16">
      <div className="w-full max-w-md bg-[var(--card)] border border-[var(--card-border)] rounded-2xl p-6 space-y-5">
        <div>
          <h1 className="font-bold text-2xl text-[var(--foreground)]">IronTrack</h1>
          <h2 className="font-bold text-lg text-[var(--foreground)] mt-2">{titulo}</h2>
          <p className="text-sm text-[var(--muted)] mt-1">{subtitulo}</p>
        </div>
        {children}
      </div>
    </div>
  );
}

function Campo({
  label,
  type,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-[var(--foreground)]">{label}</span>
      <input
        type={type}
        value={value}
        required
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full rounded-xl border border-[var(--card-border)] bg-[var(--background)] px-4 py-2.5 text-sm text-[var(--foreground)] outline-none focus:border-[var(--accent)]"
      />
    </label>
  );
}

function BotaoPrincipal({
  children,
  disabled,
}: {
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="w-full rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors disabled:opacity-50"
    >
      {children}
    </button>
  );
}
