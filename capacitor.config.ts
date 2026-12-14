import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  /* Mesmo pacote registrado na Play Console. Nao mudar. */
  appId: "com.mateusbalbino.mdbfit",
  appName: "MDB Fit",
  /* Pasta gerada pelo build estatico do Next.js (output: "export"). */
  webDir: "out",
};

export default config;
