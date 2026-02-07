import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chinstrap Tech - Custom Software Solutions",
  description:
    "Professional software development services. Custom websites, applications, API development, and open source customization.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
