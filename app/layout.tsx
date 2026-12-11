import { GeistSans } from "geist/font/sans";
import { ThemeProvider } from "next-themes";
import {domAnimation, LazyMotion} from "framer-motion"
import "@/style/globals.css";
import Header from "@/app/sections/Header";
import Footer from "@/app/sections/Footer";
import React from "react";
import {Analytics} from "@vercel/analytics/next";
import SnowfallOverlay from "@/components/SnowfallOverlay";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(defaultUrl),
  title: "House of Ideas",
  description: "Turning your ideas into projects",
  openGraph: {
    title: "House of Ideas",
    description: "Turning your ideas into projects",
    images: [
      {
        url: "/favicon.png",
        width: 1200,
        height: 630,
        alt: "House of Ideas",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "House of Ideas",
    description: "Turning your ideas into projects",
    images: ["/favicon.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (

    <html lang="en" className={GeistSans.className}>
    <head>
      <title>House of ideas</title>
      <link rel="shortcut icon" href="/favicon.ico"/>
    </head>
    <body className="bg-background text-foreground">
    <Analytics mode="production" />
    <ThemeProvider
        attribute="class"
        defaultTheme="dark"
        enableSystem
        disableTransitionOnChange
    >
      <SnowfallOverlay />
      <LazyMotion features={domAnimation} strict>
        <Header/>
        <main className="min-h-[100dvh] overflow-x-hidden flex flex-col z-0 items-center">
          {children}
        </main>
        <Footer/>
      </LazyMotion>


    </ThemeProvider>
    </body>
    </html>
  );
}