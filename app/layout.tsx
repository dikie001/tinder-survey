import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Tinder Experience Survey — Claim Your Gold",
  description: "Help us improve your Tinder experience. Share your feedback in this official Tinder survey and claim your free Tinder Gold or $25 cash.",
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
  },
  icons: {
    icon: [
      { url: '/tinder.ico', sizes: 'any' }
    ],
    apple: '/tinder.png',
  },
  themeColor: '#FF6B6B',
  manifest: '/manifest.json',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="theme-color" content="#FF6B6B" />
        <meta name="msapplication-TileColor" content="#FF6B6B" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@300;400;500;600;700;800;900&display=swap');
          
          /* Tinder specific styles */
          .tinder-font {
            font-family: 'Nunito', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            font-weight: 600;
            letter-spacing: -0.01em;
          }
          
          .tinder-title {
            font-family: 'Nunito', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            font-weight: 800;
            letter-spacing: -0.02em;
          }
        `}</style>
      </head>
      <body className="min-h-full flex flex-col bg-white text-gray-900 tinder-font">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
