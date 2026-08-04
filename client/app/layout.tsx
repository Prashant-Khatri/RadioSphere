import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import AudioPlayerProvider from "@/components/AudioPlayerProvider";
import AudioPlayer from "@/components/AudioPlayer";
import { Toaster } from "react-hot-toast";
import { ClerkProvider } from "@clerk/nextjs";
import AuthModal from "@/components/auth/AuthModal";
import AuthStateHandler from "@/components/AuthStateHandler";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RadioSphere",
  description: "An app to listen different radio stations across the globe",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      >
        <body className="min-h-full flex flex-col">
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                background: '#090d16',
                color: '#f3f4f6',
                border: '1px solid #1f2937',
                borderRadius: '0.75rem',
                fontSize: '0.875rem',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
              },
              success: {
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#090d16',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#090d16',
                },
              },
            }}
          />
          <AuthStateHandler />
          <AudioPlayerProvider />
          <AuthModal />
          <main>{children}</main>
          <AudioPlayer />
        </body>
      </html>
    </ClerkProvider>
  );
}
