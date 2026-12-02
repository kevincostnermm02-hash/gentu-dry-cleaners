import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Gentu Laundry | Laundry & Dry Cleaning", description: "Book professional laundry and dry-cleaning services with Gentu Laundry." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
