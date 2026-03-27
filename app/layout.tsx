import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import AppShell from "@/components/AppShell";

import { FocusTimerProvider } from "../components/focus/FocusTimerProvider";
import GlobalFocusReviewModal from "../components/focus/GlobalFocusReviewModal";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Advisor",
  description: "Personal system dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <FocusTimerProvider>
          <AppShell>{children}</AppShell>
          <GlobalFocusReviewModal />
        </FocusTimerProvider>
      </body>
    </html>
  );
}
