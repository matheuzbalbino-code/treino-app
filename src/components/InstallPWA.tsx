"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";
import { Capacitor } from "@capacitor/core";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallPWA() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      // Dentro do app da Play Store não existe PWA: o service worker
      // só prendia a versão antiga em cache e os testadores nunca
      // recebiam a atualização. Desregistra qualquer service worker
      // que tenha ficado de versões anteriores e limpa os caches.
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker
          .getRegistrations()
          .then((registros) => registros.forEach((r) => r.unregister()))
          .catch(() => {});
      }
      if ("caches" in window) {
        caches
          .keys()
          .then((nomes) => Promise.all(nomes.map((n) => caches.delete(n))))
          .catch(() => {});
      }
      return;
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (isStandalone || sessionStorage.getItem("pwa_dismissed") === "1") return;

    const ua = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(ua);
    if (isIos) {
      setShowIosHint(true);
      return;
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setDismissed(true);
    sessionStorage.setItem("pwa_dismissed", "1");
  };

  if (dismissed || (!deferredPrompt && !showIosHint)) return null;

  return (
    <div className="border-b border-[var(--accent)]/40 bg-[#161920]/95 backdrop-blur-md px-4 py-2.5">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs">
          <Download className="h-4 w-4 shrink-0 text-[var(--accent)]" />
          {deferredPrompt ? (
            <span className="text-[var(--foreground)]">
              Instale o <strong>MDB Fit</strong> no seu celular para acesso rápido offline.
            </span>
          ) : (
            <span className="text-[var(--foreground)] flex flex-wrap items-center gap-1">
              Para instalar no iPhone: toque em <Share className="inline h-3.5 w-3.5 text-[#2196F3]" /> e em <strong>Adicionar à Tela de Início</strong>.
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {deferredPrompt && (
            <button
              onClick={handleInstall}
              className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:opacity-90"
            >
              Instalar App
            </button>
          )}
          <button
            onClick={handleDismiss}
            aria-label="Fechar"
            className="p-1 text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
