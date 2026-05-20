import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Prowider Mini Lead Distribution System",
  description: "Full stack internship assignment implementation",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main className="container">
          <nav className="nav">
            <Link href="/">Home</Link>
            <Link href="/request-service">Request Service</Link>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/test-tools">Test Tools</Link>
          </nav>
          {children}
        </main>
      </body>
    </html>
  );
}
