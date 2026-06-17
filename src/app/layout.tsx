import type { Metadata, Viewport } from "next";
import "./globals.css";
import { LangProvider } from "@/lib/LangContext";
import { ThemeProvider } from "@/lib/ThemeContext";
import { AuthProvider } from "@/lib/AuthContext";

export const metadata: Metadata = {
  title: {
    default: "КАРГО 777 — Доставка из Китая в Кыргызстан",
    template: "%s | КАРГО 777",
  },
  description:
    "Быстрая и надёжная карго-доставка из Китая, Турции, США и Европы в Бишкек. Авиа от 7 дней, ж/д от 20 дней. Отслеживание посылок онлайн.",
  keywords: [
    "карго доставка Бишкек",
    "доставка из Китая Кыргызстан",
    "карго 777",
    "жеткирүү Кытай",
    "cargo Bishkek",
    "доставка Иу Бишкек",
    "авиа доставка Китай",
    "карго КР",
  ],
  authors: [{ name: "КАРГО 777" }],
  creator: "КАРГО 777",
  publisher: "КАРГО 777",
  metadataBase: new URL("https://cargo777.kg"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "ru_KG",
    url: "https://cargo777.kg",
    siteName: "КАРГО 777",
    title: "КАРГО 777 — Доставка из Китая в Кыргызстан",
    description:
      "Быстрая карго-доставка из Китая, Турции, США и Европы. Отслеживание посылок онлайн. Работаем по всему Кыргызстану.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "КАРГО 777 — Доставка из Китая",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "КАРГО 777 — Доставка из Китая в Кыргызстан",
    description: "Быстрая карго-доставка из Китая, Турции, США и Европы в Бишкек.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
    shortcut: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)",  color: "#0f172a" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" data-theme="dark">
      <body>
        <ThemeProvider>
          <AuthProvider>
            <LangProvider>{children}</LangProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
