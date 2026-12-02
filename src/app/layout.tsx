import type { Metadata } from "next";
import Script from "next/script";
import { Mukta, Young_Serif } from "next/font/google";
import "./globals.css";
import HeaderWrapper from "@/components/partials/HeaderWrapper";
import VersionBadge from "@/components/partials/VersionBadge";
import { CustomizationProvider } from "@/lib/CustomizationContext";
import { AuthProvider } from "@/lib/AuthContext";
import { ThemeManager } from "@/lib/ThemeProvider";
import { LanguageProvider } from "@/lib/LanguageContext";
import MotionProvider from "@/components/common/MotionProvider";
import CartDrawer from "@/components/cart/CartDrawer";

// Self-hosted by next/font (no request to Google at runtime). Exposed as
// --face-* and consumed by --font-serif / --font-sans in globals.css.
const display = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--face-display", display: "swap" });
const body = Mukta({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--face-body", display: "swap" });

export const metadata: Metadata = {
  title: {
    template: "%s | Roshini's Home Products",
    default: "Roshini's Home Products — Traditional Nutrition for Modern Families",
  },
  description:
    "Authentic homemade health mixes, seed mixes, herbal teas, spice powders and nutrition products from Karnataka. Preservative-free, no added sugar, handcrafted in small batches.",
  keywords: [
    "health mixes",
    "homemade nutrition",
    "Karnataka traditional food",
    "seed mixes",
    "herbal tea",
    "spice powder",
    "preservative free",
    "Roshini Home Products",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://roshinis.com",
    siteName: "Roshini's Home Products",
    images: [
      {
        url: "https://roshinis.com/images/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "Roshini's Home Products — Traditional Nutrition",
      },
    ],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`h-full antialiased ${display.variable} ${body.variable}`}>
      <head>

        {/* Google Analytics */}
        {process.env.NEXT_PUBLIC_GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${process.env.NEXT_PUBLIC_GA_ID}');
              `}
            </Script>
          </>
        )}

        {/* Microsoft Clarity */}
        {process.env.NEXT_PUBLIC_CLARITY_ID && (
          <Script id="microsoft-clarity" strategy="afterInteractive">
            {`
              (function(c,l,a,r,i,t,y){
                  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
              })(window,document,"clarity","script","${process.env.NEXT_PUBLIC_CLARITY_ID}");
            `}
          </Script>
        )}

        {/* Sentry Integration */}
        {process.env.NEXT_PUBLIC_SENTRY_DSN && (
          <Script
            id="sentry-sdk"
            src="https://browser.sentry-cdn.com/7.60.0/bundle.min.js"
            strategy="afterInteractive"
            onLoad={() => {
              // @ts-ignore
              if (window.Sentry) {
                // @ts-ignore
                window.Sentry.init({ dsn: process.env.NEXT_PUBLIC_SENTRY_DSN });
              }
            }}
          />
        )}
      </head>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <AuthProvider>
          <LanguageProvider>
            <ThemeManager />
            <CustomizationProvider>
              <MotionProvider>
              <HeaderWrapper />
              {children}
              <VersionBadge />
              <CartDrawer />
              </MotionProvider>
            </CustomizationProvider>
          </LanguageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
