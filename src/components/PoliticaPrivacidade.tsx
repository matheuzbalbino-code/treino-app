// Política de Privacidade do MDB Fit (Lei nº 13.709/2018 — LGPD).
// Componente de conteúdo puro (sem hooks): é renderizado pela rota
// app/privacidade/page.tsx e é o MESMO texto publicado na listagem
// da Play Store (inclui as instruções de exclusão de conta exigidas
// pela Google Play).
//
// Responsável: Mateus Donizete Balbino, pessoa física (sem CNPJ por
// enquanto — quando abrir a ME, atualizar aqui).

import React from "react";

export const CONTATO_PRIVACIDADE = "matheuzbalbino@gmail.com";
export const RESPONSAVEL_DADOS = "Mateus Donizete Balbino";

export function PoliticaPrivacidade() {
  return (
    <article className="space-y-6 text-sm leading-relaxed text-[var(--muted)]">
      <section>
        <h2 className="font-bold text-lg text-[var(--foreground)] mb-2">
          1. Quem somos
        </h2>
        <p>
          O MDB Fit é um aplicativo de treino de musculação, desenvolvido por{" "}
          {RESPONSAVEL_DADOS}. Responsável pelo tratamento dos dados:{" "}
          {RESPONSAVEL_DADOS}. Contato do responsável (encarregado):{" "}
          {CONTATO_PRIVACIDADE}.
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
          6. Como excluir sua conta e seus dados
        </h2>
        <p>Você pode excluir sua conta do MDB Fit de duas formas:</p>
        <ul className="list-disc pl-5 space-y-1 mt-2">
          <li>
            <span className="font-semibold text-[var(--foreground)]">Dentro do app:</span>{" "}
            abra o MDB Fit, vá em Configurações e toque em
            &quot;Solicitar exclusão da minha conta&quot;. Confirme a
            exclusão e pronto.
          </li>
          <li>
            <span className="font-semibold text-[var(--foreground)]">Por e-mail:</span>{" "}
            envie uma mensagem para {CONTATO_PRIVACIDADE} a partir do e-mail
            cadastrado na conta, com o assunto &quot;Exclusão de conta MDB
            Fit&quot;. Concluímos a exclusão em até 15 dias.
          </li>
        </ul>
        <p className="mt-2">
          Ao excluir a conta, apagamos definitivamente: seu e-mail de
          cadastro, a data de aceite desta política e dos Termos de Uso e o
          status da sua assinatura nos nossos registros. Os dados de treino
          (peso, medidas, fichas, dieta e histórico) ficam apenas no seu
          aparelho e são apagados ao desinstalar o app ou pelo botão
          &quot;Apagar dados locais&quot; nas Configurações. Registros de
          compra feitos pela Google Play são mantidos pelo Google conforme a
          política dele; cancelar a assinatura é feito na Google Play, em
          Assinaturas.
        </p>
      </section>

      <section>
        <h2 className="font-bold text-lg text-[var(--foreground)] mb-2">
          7. Seus direitos (LGPD, art. 18)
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
          8. Segurança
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
          9. Mudanças nesta política
        </h2>
        <p>
          Se esta política mudar, avisamos no app antes da mudança valer.
          Última atualização: dezembro de 2026.
        </p>
      </section>
    </article>
  );
}
