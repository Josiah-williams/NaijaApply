import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NaijaApply — Job & Opportunity Application Coach",
  description:
    "Stateless, agentic coach that turns raw job descriptions or forwarded WhatsApp broadcasts into vetted application kits with scam red-flag checks, skill-gap scoring, and tailored copy.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
