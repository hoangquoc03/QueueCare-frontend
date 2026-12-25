import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AdminShell } from "@/components/layout/admin-shell";
import { AuthProvider } from "@/lib/auth/auth-context";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "QUEUECARE | Quản trị bệnh viện",
  description: "Hệ thống quản trị bệnh viện QUEUECARE",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans text-foreground">
        <Suspense fallback={<div className="min-h-screen bg-background" />}>
          <AuthProvider>
            <AdminShell>{children}</AdminShell>
          </AuthProvider>
        </Suspense>
      </body>
    </html>
  );
}
