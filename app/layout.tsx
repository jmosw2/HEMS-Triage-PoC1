import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HEMS Dispatch — Decision Support",
  description:
    "Proof of concept clinical decision support tool for HEMS dispatch. Not for clinical use.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col bg-slate-100 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
