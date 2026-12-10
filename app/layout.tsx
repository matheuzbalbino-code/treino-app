import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Treino Pessoal Musculação",
  description: "Aplicativo de treinamento de musculação com ficha, histórico e evolução",
  openGraph: {
    title: "Treino Pessoal Musculação",
    description: "Aplicativo de treinamento de musculação com ficha, histórico e evolução",
    images: ["/favicon.ico"],
  },
  twitter: {
    title: "Treino Pessoal Musculação",
    description: "Aplicativo de treinamento de musculação com ficha, histórico e evolução",
    images: ["/favicon.ico"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}