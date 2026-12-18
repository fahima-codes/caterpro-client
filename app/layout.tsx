import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { CaterProAssistant } from "@/components/ai/CaterProAssistant";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CaterPro — Catering Service Management Platform",
  description:
    "Explore verified catering packages, compare transparent per-person menus, manage bookings effortlessly, and pay securely after service completion.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF8F5] text-stone-900">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <CaterProAssistant />
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
