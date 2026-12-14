import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { BottomNav } from "@/components/bottom-nav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Simple Solutions Warangal — Trusted Local Home Services",
  description:
    "Book verified electricians, plumbers, AC mechanics, carpenters & cleaners across Hanamkonda, Kazipet & Warangal. Join as a skilled local handyman.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Simple Solutions",
  },
  icons: {
    icon: [
      { url: "/logo.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#ea580c",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-dvh bg-slate-200/80 text-slate-900 flex justify-center">
        {/* Centered Mobile-First App Shell (edge-to-edge on phones, crisp 480px app frame on tablet/desktop) */}
        <div className="relative flex min-h-dvh w-full max-w-[480px] flex-col overflow-x-hidden bg-slate-50 shadow-2xl shadow-slate-900/15 sm:border-x sm:border-slate-300/80">
          <Navbar />
          <main className="flex-1 pb-4">{children}</main>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
