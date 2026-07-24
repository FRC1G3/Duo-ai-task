import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Duo Classroom Chat",
  description: "A type-safe classroom chat interface.",
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
