import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppHeader } from "@/components/shell/AppHeader";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Regtest Explorer",
  description: "Control center for the Bitcoin regtest network.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="antialiased">
      <body className={`${jetbrainsMono.variable} bg-base text-text-primary`}>
        <div className="min-h-screen bg-base text-text-primary">
          <AppHeader />
          {children}
        </div>
      </body>
    </html>
  );
}
