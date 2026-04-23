import type { Metadata } from "next";
import "@repo/design-system/globals.css";
import { fonts } from "@repo/design-system/fonts";
import type { PropsWithChildren } from "react";

export const metadata: Metadata = {
  title: "Stockfolio — Coming soon",
  description: "A modern way to track your portfolio. Launching soon.",
};

export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <html className={fonts} lang="en" suppressHydrationWarning>
      <body
        className="flex min-h-screen flex-1 flex-col"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
