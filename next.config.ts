import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Empacotamento Android (Capacitor): gera a pasta out/ com o app estatico.
     A Vercel continua servindo o mesmo site normalmente.
     cacheComponents/partialPrefetching removidos: o Next nao aceita
     essas opcoes junto com output "export". O app e client-side,
     entao nao muda nada no comportamento. */
  output: "export",
  trailingSlash: true,
  images: {
    /* Sem servidor de otimizacao dentro do app: imagens vao diretas. */
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
        pathname: "/yuhonas/free-exercise-db/**",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
