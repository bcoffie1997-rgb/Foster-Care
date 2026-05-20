import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { MockDataProvider } from "@/lib/mock/provider";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FosterLog — The foster parent log built for real life",
  description:
    "Track medications, incidents, appointments, and daily observations. Generate the reports your case manager needs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="bg-background text-foreground min-h-full flex flex-col">
        <MockDataProvider>{children}</MockDataProvider>
        <Toaster richColors closeButton position="top-center" />
      </body>
    </html>
  );
}
