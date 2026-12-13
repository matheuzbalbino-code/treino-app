// Etapa 9 — Assinatura / LGPD.
// Termos de Uso do IronTrack.
// Componente de conteúdo puro (sem hooks): é renderizado pela rota
// app/termos/page.tsx e é o MESMO texto a publicar na listagem
// da Play Store.
//
// PLACEHOLDER: o e-mail de contato abaixo precisa ser preenchido
// pelo Mateus antes do lançamento (ver etapa-9-assinatura.md, passo 5).

import React from "react";
import { CONTATO_PRIVACIDADE } from "./PoliticaPrivacidade";

export function TermosUso() {
  return (
    <article className="space-y-6 text-sm leading-relaxed text-[var(--muted)]">
      <section>
        <h2 className="font-bold text-lg text-[var(--foreground)] mb-2">
          1. O que é o IronTrack
        </h2>
        <p>
          O IronTrack é um aplicativo de treino de musculação: fichas de
          treino, assistente de montagem de treino, demonstração de
          exercícios, dieta, evolução e histórico. O uso do app exige conta
          (e-mail e senha) e assinatura ativa.
        </p>
      </section>

      <section>
        <h2 className="font-bold text-lg text-[var(--foreground)] mb-2">
          2. Assinatura e preços
        </h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <span className="font-semibold text-[var(--foreground)]">Amostra: R$ 1,99 por 7 dias.</span>{" "}
            Durante os 7 dias você usa tudo no app.
          </li>
          <li>
            <span className="font-semibold text-[var(--foreground)]">Mensalidade: R$ 19,90 por mês,</span>{" "}
            com renovação automática.
          </li>
          <li>
            A primeira cobrança de R$ 19,90 acontece no 8º dia, se você não
            cancelar antes. O valor total a pagar aparece no app antes de
            você confirmar a assinatura — sem cobrança surpresa.
          </li>
          <li>
            A cobrança é feita pela Google Play, com o cartão da sua conta
            Google. O IronTrack nunca vê, pede ou guarda dados de cartão.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="font-bold text-lg text-[var(--foreground)] mb-2">
          3. Cancelamento
        </h2>
        <p>
          Você cancela quando quiser, sem multa e sem precisar falar com
          ninguém: Play Store → sua foto → Pagamentos e assinaturas →
          Assinaturas → IronTrack → Cancelar. Também dá para abrir essa
          tela pelo botão &quot;Gerenciar assinatura&quot; dentro do app
          (aba Configurações ou tela de assinatura).
        </p>
        <p className="mt-2">
          Quem cancela dentro dos 7 dias de amostra não paga nada além dos
          R$ 1,99. Quem cancela depois continua usando até o fim do período
          já pago e, na próxima abertura do app, volta para a tela de
          assinatura.
        </p>
      </section>

      <section>
        <h2 className="font-bold text-lg text-[var(--foreground)] mb-2">
          4. Reembolso
        </h2>
        <p>
          O reembolso segue a política da Google Play: Play Store → sua foto
          → Pagamentos e assinaturas → Orçamento e histórico → selecione a
          cobrança do IronTrack e peça o reembolso. A decisão e o estorno são
          da Google. Dúvidas: fale com a gente pelo e-mail{" "}
          {CONTATO_PRIVACIDADE}.
        </p>
      </section>

      <section>
        <h2 className="font-bold text-lg text-[var(--foreground)] mb-2">
          5. Sua conta e seus dados
        </h2>
        <p>
          Você é responsável por guardar sua senha. Seus dados de treino
          ficam no seu aparelho nesta versão — faça backup em JSON nas
          Configurações para não perdê-los ao trocar de celular. Você pode
          pedir a exclusão da conta e dos dados a qualquer momento: aba
          Configurações → &quot;Solicitar exclusão da minha conta&quot;.
          Conta excluída = dados apagados dos nossos registros.
        </p>
      </section>

      <section>
        <h2 className="font-bold text-lg text-[var(--foreground)] mb-2">
          6. Uso adequado e saúde
        </h2>
        <p>
          O app sugere treinos e cargas com base nos dados que você informa,
          mas não substitui um profissional de educação física nem uma
          avaliação médica. Treine com orientação, respeite seus limites e
          procure um médico antes de começar ou mudar o treino se tiver
          alguma condição de saúde. O IronTrack não se responsabiliza por
          lesões causadas por treino feito sem acompanhamento.
        </p>
      </section>

      <section>
        <h2 className="font-bold text-lg text-[var(--foreground)] mb-2">
          7. Disponibilidade e mudanças
        </h2>
        <p>
          O app pode ficar fora do ar para manutenção. Preços e recursos
          podem mudar — mudança de preço vale para as próximas renovações e
          é avisada pela Play Store antes de cobrar. Última atualização:
          dezembro de 2026.
        </p>
      </section>
    </article>
  );
}
