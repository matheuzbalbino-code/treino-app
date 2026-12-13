// Etapa 9 — Assinatura / LGPD.
// Política de Privacidade do IronTrack (Lei nº 13.709/2018 — LGPD).
// Componente de conteúdo puro (sem hooks): é renderizado pela rota
// app/privacidade/page.tsx e é o MESMO texto a publicar na listagem
// da Play Store.
//
// PLACEHOLDER: o CNPJ abaixo precisa ser preenchido pelo Mateus
// quando abrir o MEI (ver etapa-9-assinatura.md, passo 5). O e-mail
// já foi preenchido (matheuzbalbino@gmail.com, confirmado 2026-12-12).

import React from "react";

// PREENCHER QUANDO ABRIR O MEI — CNPJ do responsável pelo app.
// O e-mail já está preenchido; o CNPJ fica pendente até a abertura
// do MEI (Mateus confirmou 2026-12-12 que ainda não tem CNPJ nem MEI).
export const CONTATO_PRIVACIDADE = "matheuzbalbino@gmail.com";
export const CNPJ_RESPONSAVEL = "[SEU CNPJ — PREENCHER QUANDO ABRIR O MEI]";

export function PoliticaPrivacidade() {
  return (
    <article className="space-y-6 text-sm leading-relaxed text-[var(--muted)]">
      <section>
        <h2 className="font-bold text-lg text-[var(--foreground)] mb-2">
          1. Quem somos
        </h2>
        <p>
          O IronTrack é um aplicativo de treino de musculação. Responsável
          pelo tratamento dos dados: {CNPJ_RESPONSAVEL}. Contato do
          responsável (encarregado): {CONTATO_PRIVACIDADE}.
        </p>
      </section>

      <section>
        <h2 className="font-bold text-lg text-[var(--foreground)] mb-2">
          2. Quais dados guardamos — e só esses
        </h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <span className="font-semibold text-[var(--foreground)]">E-mail e senha (hash):</span>{" "}
            para criar a conta e entrar no app. A senha fica com o provedor de
            autenticação (Supabase Auth) — nunca no nosso código.
          </li>
          <li>
            <span className="font-semibold text-[var(--foreground)]">Data do aceite desta política e dos Termos de Uso:</span>{" "}
            registrada no cadastro, como prova do consentimento.
          </li>
          <li>
            <span className="font-semibold text-[var(--foreground)]">Status da assinatura:</span>{" "}
            se a assinatura está ativa ou não, para liberar ou bloquear o app.
            O dado vem da Google Play — o app nunca vê, pede ou guarda dados
            de cartão.
          </li>
          <li>
            <span className="font-semibold text-[var(--foreground)]">Dados de treino (peso, medidas, fichas, dieta, histórico):</span>{" "}
            ficam guardados no seu aparelho (localStorage) nesta versão. Não
            vão para nenhum servidor nosso.
          </li>
        </ul>
        <p className="mt-2">
          Nunca pedimos CPF, endereço, documento, dado bancário ou dado de
          saúde além do necessário para o treino funcionar.
        </p>
      </section>

      <section>
        <h2 className="font-bold text-lg text-[var(--foreground)] mb-2">
          3. Para que usamos cada dado
        </h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>E-mail: identificar a conta e recuperar a senha.</li>
          <li>Dados de treino: fazer o app funcionar (fichas, dieta, evolução).</li>
          <li>Status da assinatura: liberar o app para quem pagou e bloquear quem não pagou.</li>
          <li>Data do consentimento: comprovar que você aceitou esta política.</li>
        </ul>
        <p className="mt-2">
          Não vendemos, alugamos nem compartilhamos seus dados com terceiros
          para propaganda. Os únicos serviços envolvidos são o Supabase
          (login e banco) e a Google Play (cobrança), cada um com sua própria
          política de privacidade.
        </p>
      </section>

      <section>
        <h2 className="font-bold text-lg text-[var(--foreground)] mb-2">
          4. Cookies e rastreamento
        </h2>
        <p>
          O app não usa analytics, pixel de propaganda ou rastreamento
          não-essencial. Se um dia passar a usar, o banner de cookies do app
          pede o seu aceite antes de ligar qualquer rastreamento — e sem
          aceite, nada liga.
        </p>
      </section>

      <section>
        <h2 className="font-bold text-lg text-[var(--foreground)] mb-2">
          5. Por quanto tempo guardamos
        </h2>
        <p>
          Enquanto a conta existir. Ao excluir a conta, apagamos o e-mail, o
          consentimento e o status da assinatura dos nossos registros. Os
          dados de treino do aparelho são apagados com a desinstalação do app
          ou pelo botão &quot;Apagar dados locais&quot; nas Configurações.
        </p>
      </section>

      <section>
        <h2 className="font-bold text-lg text-[var(--foreground)] mb-2">
          6. Seus direitos (LGPD, art. 18)
        </h2>
        <p>
          Você pode pedir a confirmação dos seus dados, o acesso a eles, a
          correção, a exclusão, a portabilidade e a revogação do
          consentimento. Para exercer qualquer direito, fale com o
          responsável pelo e-mail {CONTATO_PRIVACIDADE}. Você também pode
          reclamar à Autoridade Nacional de Proteção de Dados (ANPD).
        </p>
      </section>

      <section>
        <h2 className="font-bold text-lg text-[var(--foreground)] mb-2">
          7. Segurança
        </h2>
        <p>
          Acesso aos dados só com login; cada usuário só vê os próprios dados
          (regras de acesso ativas no banco); nenhuma chave secreta fica no
          aplicativo — só a chave pública de leitura do provedor de
          autenticação.
        </p>
      </section>

      <section>
        <h2 className="font-bold text-lg text-[var(--foreground)] mb-2">
          8. Mudanças nesta política
        </h2>
        <p>
          Se esta política mudar, avisamos no app antes da mudança valer.
          Última atualização: dezembro de 2026.
        </p>
      </section>
    </article>
  );
}
