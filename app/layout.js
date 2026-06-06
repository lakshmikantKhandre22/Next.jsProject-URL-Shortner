import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from '@/components/ThemeProvider';
import { ToastProvider } from '@/components/Toast';
import { AuthProvider } from '@/components/AuthProvider';
import Navbar from '@/components/Navbar';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "SnipURL - Modern, Secure URL Shortener & Analytics Dashboard",
  description: "Instantly shorten long links, create custom aliases, set expirations, generate QR codes, and track advanced real-time visitor analytics.",
  keywords: "url shortener, link shortener, qr code generator, link analytics, shorten url, custom link slug",
  authors: [{ name: "SnipURL Team" }],
  openGraph: {
    title: "SnipURL - Modern URL Shortener",
    description: "Instantly shorten long links, create custom aliases, set expirations, generate QR codes, and track advanced analytics.",
    type: "website",
  }
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-black text-zinc-100 antialiased">
        <AuthProvider>
          <ThemeProvider>
            <ToastProvider>
              <Navbar />
              <main className="flex-grow flex flex-col">
                {children}
              </main>
            </ToastProvider>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
