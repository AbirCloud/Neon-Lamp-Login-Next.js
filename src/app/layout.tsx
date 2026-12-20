import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Neon Lamp Login — Interactive Pull-Cord Auth UI",
  description:
    "Interactive Neon Lamp Login Form with physics-based pull cord, Web Audio sound effects, 5 neon themes, and 3D glassmorphic auth card.",
  openGraph: {
    title: "Neon Lamp Login — Interactive Pull-Cord Auth UI",
    description:
      "Pull the elastic cord to illuminate the room and reveal a glassmorphic login experience.",
    type: "website",
  },
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%230c0e12'/%3E%3Cpath d='M20 34h24l-5-16H25z' fill='%23ffab3d'/%3E%3Ccircle cx='32' cy='38' r='5' fill='%23ffe194'/%3E%3Cline x1='32' y1='42' x2='32' y2='54' stroke='%23e8bb54' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E",
  },
};

export const viewport: Viewport = {
  themeColor: "#0c0e12",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={plusJakartaSans.className} data-on="false" data-color="amber">
        {children}
      </body>
    </html>
  );
}
