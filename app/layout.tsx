
import "./globals.css";
import type { Metadata } from "next";

const siteUrl = "https://sendkit.site";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: "Gentu's Dry Cleaners | Premium Laundry Care",

  description:
    "Professional laundry and dry-cleaning services in Amuloko, Ibadan. Clean care. Fresh confidence.",

  icons: {
    icon: "/gentu-icon.png",
    shortcut: "/gentu-icon.png",
    apple: "/gentu-icon.png",
  },

  openGraph: {
    title: "Gentu's Dry Cleaners",
    description:
      "Clean care. Fresh confidence. Premium laundry and dry-cleaning services in Amuloko, Ibadan.",
    url: siteUrl,
    siteName: "Gentu's Dry Cleaners",
    images: [
      {
        url: "/gentu-share-image.png",
        width: 1200,
        height: 630,
        alt: "Gentu's Dry Cleaners",
      },
    ],
    locale: "en_NG",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Gentu's Dry Cleaners",
    description:
      "Clean care. Fresh confidence. Premium laundry care in Amuloko, Ibadan.",
    images: ["/gentu-share-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
