import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SITE } from "./site";
import { AuthProvider } from "./providers";
import ScrollManager from "../components/ScrollManager/ScrollManager";
import "../styles/fonts.css";
import "../styles/theme.css";
import "../styles/base.css";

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
    <html lang="en">
      <body>
        <AuthProvider>
          <ScrollManager />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
