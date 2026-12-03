import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Liga Pro | Gestão de Campeonatos",
  description: "Plataforma profissional para organizar campeonatos de futebol.",
  manifest: "/manifest.json"
};

export const viewport: Viewport = {
  themeColor: "#071b35",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}