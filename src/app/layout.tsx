import type { Metadata } from "next";
import "./globals.css";
import "./pages.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.kelvinace.online"),
  title: "AI Growth Systems for Med Spas & Aesthetic Practices | Kelvin Ace",
  description: "Kelvin Ace builds AI growth systems that help med spas and medical-aesthetic practices respond faster, follow up consistently and turn more inquiries into booked consultations.",
  alternates: { canonical: "/" },
  icons: { icon: "/Kelvin Ace New Favicon.png", shortcut: "/Kelvin Ace New Favicon.png", apple: "/Kelvin Ace New Favicon.png" },
  openGraph: { title: "AI Growth Systems for Medical Aesthetics | Kelvin Ace", description: "AI lead response, booking and follow-up systems for med spas and medical-aesthetic practices.", url: "/", siteName: "Kelvin Ace", images: [{ url: "/Spa Hero Image.png", width: 1536, height: 1024, alt: "AI growth system for medical aesthetics" }], type: "website" },
  twitter: { card: "summary_large_image", title: "AI Growth Systems for Medical Aesthetics | Kelvin Ace", description: "AI lead response, booking and follow-up systems for med spas and medical-aesthetic practices.", images: ["/Spa Hero Image.png"] },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
