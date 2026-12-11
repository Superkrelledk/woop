// =====================================================================
// RAMMEN OM ALLE SIDER
// Next.js lægger hver side (app/page.tsx) ind i {children} herunder.
// Her sættes fanens titel, sproget og det fælles CSS.
// =====================================================================
import type { Metadata } from "next";
import "./globals.css";

// Titel og beskrivelse, der vises i browserfanen og ved deling af linket
export const metadata: Metadata = {
  title: "Woop",
  description: "Escape room på skolen",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="da" className="h-full antialiased">
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
