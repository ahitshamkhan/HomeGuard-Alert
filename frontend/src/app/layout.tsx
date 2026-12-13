import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HomeGuard Alert",
  description: "Smart Home Intrusion Detection - real-time alert dashboard",
};

// Root layout: wraps every page. Next.js adds the mobile viewport tag automatically.
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
