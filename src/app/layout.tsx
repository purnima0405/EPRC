import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "EPRC Guide",
  description: "A guide to the EPRC White Papers",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.className} h-dvh bg-background text-foreground antialiased overflow-hidden`}
      >
        <div id="root" className="h-dvh">
          {children}
        </div>
      </body>
    </html>
  );
}
