import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { ConditionalShell } from "@/components/layout/ConditionalShell";

export const metadata: Metadata = {
  title: "SecurePrints — Secure printing, made invisible.",
  description:
    "Upload your documents, share a self-destructing link, print securely at any cyber café.",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "SecurePrints" },
  openGraph: {
    title: "SecurePrints",
    description: "Secure printing with self-destructing links.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#2563EB",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="https://res.cloudinary.com/dlpskz98w/image/upload/v1773138794/newlogobg_a8hups.png" />
        <link rel="apple-touch-icon" href="https://res.cloudinary.com/dlpskz98w/image/upload/v1773138794/newlogobg_a8hups.png" />
      </head>
      <body className="min-h-screen bg-[#F2F2F7] dark:bg-black text-[#1C1C1E] dark:text-white selection:bg-blue-100 flex flex-col transition-colors duration-300">
        <Providers>
          <ConditionalShell>
            {children}
          </ConditionalShell>
        </Providers>
      </body>
    </html>
  );
}
