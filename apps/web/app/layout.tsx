import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HireQuilt — evidence-first job search",
  description: "A human-controlled job-search copilot for students and early-career applicants.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
