import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import Link from "next/link";
import Logo from "@/components/Logo";

import { getSettings } from "@/lib/settingsStore";

export async function generateMetadata(): Promise<Metadata> {
  const settings = getSettings();
  return {
    title: `${settings.siteName} | Encrypt. Share. Burn.`,
    description: "Secure, self-destructing text and file sharing application.",
  };
}

import { SettingsProvider } from "@/components/SettingsProvider";
import { ThemeProvider } from "@/components/ThemeProvider";
import ThemeToggle from "@/components/ThemeToggle";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Fetch settings directly from store for the initial server render
  const initialSettings = getSettings();

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col`}>
        <ThemeProvider>
          <SettingsProvider initialSettings={initialSettings}>
            <div className="flex-grow">
              {children}
            </div>

            {/* Theme Toggle - Fixed Bottom Right */}
            <div className="fixed bottom-6 right-6 z-50">
              <ThemeToggle />
            </div>

            {/* Global Footer */}
            <footer className="w-full py-6 mt-auto border-t border-black/5 dark:border-white/10 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md transition-colors">
              <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
                <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                  <Logo className="scale-75 origin-left" />
                </Link>

                <div className="flex gap-6 text-sm text-gray-600 dark:text-gray-400">
                  <Link href="/about" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">
                    About Our Company
                  </Link>
                  <Link href="/blog" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">
                    Blog
                  </Link>
                  <Link href="/privacy" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">
                    Privacy Policy
                  </Link>
                  <Link href="/terms" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">
                    Terms of Service
                  </Link>
                </div>
              </div>
            </footer>
          </SettingsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
