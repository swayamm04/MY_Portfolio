import type { Metadata } from "next";
import "@/styles/photography-fonts.css";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL;

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: "My portfolio.",
  description:
    "Khushan Gowda GH — M.E. Big Data Analytics, Full-Stack Developer & AI/ML Engineer.",
  openGraph: {
    title: "Khushan Gowda GH — Portfolio",
    description:
      "M.E. Big Data Analytics, Full-Stack Developer & AI/ML Engineer.",
    type: "website",
    siteName: "Khushan Gowda GH",
  },
  twitter: {
    card: "summary_large_image",
    title: "Khushan Gowda GH — Portfolio",
    description:
      "M.E. Big Data Analytics, Full-Stack Developer & AI/ML Engineer.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr">
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
          integrity="sha512-iecdLmaskl7CVkqkXNQ/ZH/XLlvWZOJyj7Yy7tcenmpD1ypASozpmT/E0iPtmFIB46ZmdtAc9eNBvH0H/ZpiBw=="
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
