import type { Metadata } from "next";
import { Dancing_Script } from "next/font/google";
import Link from "next/link";
import { CartProvider } from "../context/CartContext";
import SubpageMotion from "./components/SubpageMotion";
import SiteHeader from "./components/SiteHeader";
import "./globals.css";

const dancingScript = Dancing_Script({
  variable: "--font-dancing-script",
  subsets: ["latin"],
  weight: ["700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.pushparajmurugavel.com"),
  title: {
    default: "Pushparaj Murugavel | Writer. Traveller. Storyteller.",
    template: "%s | Pushparaj Murugavel",
  },
  description:
    "Explore the books, writing, journeys and stories of Pushparaj Murugavel.",
  openGraph: {
    type: "website",
    siteName: "Pushparaj Murugavel",
    title: "Pushparaj Murugavel | Writer. Traveller. Storyteller.",
    description: "Explore the books, writing, journeys and stories of Pushparaj Murugavel.",
    images: ["/images/book-covers/where-the-miles-melt-away-front.png"],
  },
};

const navigation = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Books", href: "/books" },
  { label: "Writing", href: "/writing" },
  { label: "Travel", href: "/travel" },
  { label: "Media", href: "/media" },
  { label: "Contact", href: "/contact" },
];

const policies = [
  { label: "Track Your Order", href: "/track-order" },
  { label: "Reader Login", href: "/login" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Shipping Policy", href: "/shipping-policy" },
  { label: "Returns & Refunds", href: "/refund-policy" },
];

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link href="/" className="footer-wordmark">
            Pushparaj Murugavel
          </Link>
          <p className="footer-tagline">Writer. Traveller. Storyteller.</p>
          <div className="footer-rule" />
          <a
            className="footer-social-link"
            href="https://www.instagram.com/pushparajmurugavel/"
            target="_blank"
            rel="me noopener noreferrer"
            aria-label="Follow Pushparaj Murugavel on Instagram"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.8" r=".8" className="instagram-dot" />
            </svg>
            <span>Instagram</span>
            <span className="footer-social-handle">@pushparajmurugavel</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="footer-navigation-group">
          <p className="footer-heading">Explore</p>
          <nav aria-label="Footer navigation" className="footer-links">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="footer-navigation-group">
          <p className="footer-heading">Customer Information</p>
          <nav aria-label="Policy navigation" className="footer-links">
            {policies.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <p className="footer-copyright">
          © {new Date().getFullYear()} Pushparaj Murugavel.
          <br />
          All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${dancingScript.variable} antialiased`}
        style={{
          backgroundColor: "#171614",
          color: "#f4efe6",
        }}
      >
        <CartProvider>
          <SiteHeader />
          <SubpageMotion />
          {children}
          <SiteFooter />
        </CartProvider>
      </body>
    </html>
  );
}
