import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Woop",
  description: "Escape room-app til telefonen – skolen som digitalt escape room",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="da" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
