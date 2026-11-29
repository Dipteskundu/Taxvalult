import type { Metadata } from "next";
import "./../styles/globals.css";

export const metadata: Metadata = {
  title: "TaxVault",
  description: "Tax audit evidence vault for MNC tax teams.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
