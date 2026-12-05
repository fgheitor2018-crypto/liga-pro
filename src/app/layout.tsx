import type { Metadata, Viewport } from "next";
import { Barlow } from "next/font/google";
import "./globals.css";
import RegisterSW from "@/components/RegisterSW";
const font = Barlow({ subsets: ["latin"], weight: ["400","500","600","700"], variable: "--font-sans" });
export const metadata: Metadata = { title: "LIGA PRO — Gestão profissional de campeonatos", manifest: "/manifest.json", icons: { icon: "/icons/icon-192.png", apple: "/icons/icon-192.png" } };
export const viewport: Viewport = { themeColor: "#071B35" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR" className={font.variable}><body className="font-sans">{children}<RegisterSW /></body></html>;
}
