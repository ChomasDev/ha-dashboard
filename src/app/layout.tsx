import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HA Dashboard",
  description: "Home Assistant Dashboard with Google Home integration",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-ha-dark">{children}</body>
    </html>
  );
}
