import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Nexus — AI Workforce", description: "Permission-aware AI operations" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
