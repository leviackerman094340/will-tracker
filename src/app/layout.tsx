import { NextSSRPlugin } from "@next/ssr-plugin";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Will Tracker",
  description: "Personal tracking app",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <NextSSRPlugin />
        {children}
      </body>
    </html>
  );
}
