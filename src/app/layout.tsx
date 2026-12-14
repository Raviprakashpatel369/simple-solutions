import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/navbar";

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
};

export const viewport: Viewport = {
  themeColor: "#ea580c",
  width: "device-width",
  initialScale: 1,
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
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
          <div className="mx-auto max-w-6xl px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="font-medium text-slate-700">
              Simple Solutions Warangal • మన వరంగల్ ఇంటి సేవలు
            </p>
            <p>
              Serving Hanamkonda, Kazipet & Warangal Tricity • Cash / UPI after service
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
