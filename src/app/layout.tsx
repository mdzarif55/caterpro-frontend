import type { Metadata } from "next";
import { DM_Serif_Display, Inter } from "next/font/google";
import { Toaster } from "sonner";
import { AiAssistantWidget } from "@/components/ai/ai-assistant";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dm-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CaterPro — Premium Catering Marketplace",
  description:
    "Discover verified catering professionals, explore thoughtfully curated menus, and book unforgettable event experiences with transparent pricing and secure pay-after-service checkout.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${dmSerif.variable}`}>
      <body className="min-h-screen bg-white text-[#252a27] antialiased">
        {children}
        <AiAssistantWidget />
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
