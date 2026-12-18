import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Public_Sans, Source_Serif_4 } from "next/font/google";
import { SITE } from "./site";
import { AuthProvider } from "./providers";
import ScrollManager from "../components/ScrollManager/ScrollManager";
import "../styles/theme.css";
import "../styles/base.css";

const publicSans = Public_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-public-sans",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600"],
  variable: "--font-source-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} | ${SITE.fullName}`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.defaultDescription,
  icons: {
    icon: { url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" },
    apple: "/brand/apple-touch-icon.png",
  },
  openGraph: {
    title: `${SITE.name} | ${SITE.fullName}`,
    description: SITE.defaultDescription,
    images: ["/og-image.png"],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${publicSans.variable} ${sourceSerif.variable}`}>
      <body>
        <AuthProvider>
          <ScrollManager />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
