import "./globals.css";
import { Toaster } from "sonner";
import { CLINIC, SITE_URL } from "@/lib/env";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "کلینیک آفتاب بوکان | مرکز تصویربرداری پزشکی و نوبت‌دهی آنلاین",
    template: "%s | کلینیک آفتاب",
  },
  description:
    "کلینیک آفتاب در بوکان؛ خدمات تصویربرداری پزشکی، ام‌آر‌آی، رادیولوژی و ویزیت پزشکان متخصص همراه با نوبت‌دهی آنلاین و پیگیری وضعیت نوبت.",
  keywords: [
    "کلینیک آفتاب بوکان",
    "MRI بوکان",
    "ام آر آی بوکان",
    "مرکز تصویربرداری پزشکی بوکان",
    "نوبت دهی پزشکی بوکان",
    "پزشک متخصص در بوکان",
    "خدمات درمانگاهی بوکان",
    "رادیولوژی بوکان",
  ],
  applicationName: "کلینیک آفتاب",
  authors: [{ name: CLINIC.name }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fa_IR",
    url: SITE_URL,
    siteName: "کلینیک آفتاب",
    title: "کلینیک آفتاب بوکان | مرکز تصویربرداری پزشکی و نوبت‌دهی آنلاین",
    description:
      "خدمات تصویربرداری پزشکی و ویزیت پزشکان متخصص در بوکان، همراه با نوبت‌دهی آنلاین و پیگیری وضعیت نوبت.",
    images: [
      {
        url: "/images/hero-mri.jpg",
        width: 1200,
        height: 800,
        alt: "کلینیک آفتاب — مرکز تصویربرداری پزشکی در بوکان",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "کلینیک آفتاب بوکان",
    description: "مرکز درمانگاهی و تصویربرداری پزشکی در بوکان",
    images: ["/images/hero-mri.jpg"],
  },
  robots: { index: true, follow: true },
  icons: { icon: "/images/favicon.svg" },
};

export const viewport = {
  themeColor: "#083a57",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <link
          rel="preload"
          href="/fonts/Vazirmatn.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        {children}
        <Toaster
          position="top-center"
          richColors
          closeButton
          dir="rtl"
          toastOptions={{
            style: { fontFamily: "Vazirmatn, Tahoma, sans-serif" },
          }}
        />
      </body>
    </html>
  );
}
