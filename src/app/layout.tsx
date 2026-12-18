import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Griha Pravesh | Spatial Real Estate Sales Platform — Durgapur",
  description:
    "Interactive 3D townships, custom villa configurator, 360° virtual tours, dynamic PDF quotations, and live Sales CRM for Griha Pravesh Durgapur."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-obsidian text-white antialiased">{children}</body>
    </html>
  );
}
