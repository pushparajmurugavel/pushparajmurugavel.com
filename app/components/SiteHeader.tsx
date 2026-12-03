"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { useCart } from "../../context/CartContext";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Books", href: "/books" },
  { label: "About", href: "/about" },
  { label: "Writing", href: "/writing" },
  { label: "Travel", href: "/travel" },
  { label: "Media", href: "/media" },
  { label: "Contact", href: "/contact" },
  { label: "Track Order", href: "/track-order" },
];
const overlayNavigation = [...navigation, { label: "Reader Login", href: "/login" }];

function BagIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path d="M5 8h14l1 13H4L5 8Z" />
      <path d="M9 9V6a3 3 0 0 1 6 0v3" />
    </svg>
  );
}

function ReaderIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5.5 20c.7-3.5 3-5.3 6.5-5.3s5.8 1.8 6.5 5.3" />
    </svg>
  );
}

function BrandLogo({
  tabIndex,
  onClick,
}: {
  tabIndex?: number;
  onClick?: () => void;
}) {
  return (
    <Link
      className="site-wordmark"
      href="/"
      aria-label="Pushparaj Murugavel, home"
      tabIndex={tabIndex}
      onClick={onClick}
    >
      <Image
        src="/images/pushparaj-logo-transparent.png"
        alt="Pushparaj Murugavel — Author and Traveller"
        width={1254}
        height={1254}
        priority
        unoptimized
        className="site-logo-image"
      />
    </Link>
  );
}

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [stickyVisible, setStickyVisible] = useState(false);
  const { cartCount } = useCart();
  const pathname = usePathname();
  const isHome = pathname === "/";

  useEffect(() => {
    const updateSticky = () => setStickyVisible(window.scrollY > 300);
    updateSticky();
    window.addEventListener("scroll", updateSticky, { passive: true });
    return () => window.removeEventListener("scroll", updateSticky);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.body.classList.add("menu-is-open");
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.classList.remove("menu-is-open");
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  const menuLinks = (onClick?: () => void, items = navigation) =>
    items.map((item, index) => (
      <Link
        key={item.href}
        href={item.href}
        className="theme-nav-link"
        style={{ "--menu-index": index } as CSSProperties}
        onClick={onClick}
      >
        {item.label}
      </Link>
    ));

  const menuButton = (fixed = false) => (
    <button
      className={`menu-toggle${menuOpen ? " is-active" : ""}${fixed ? " menu-toggle-fixed" : ""}`}
      type="button"
      aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
      aria-expanded={menuOpen}
      aria-controls="site-menu-overlay"
      onClick={() => setMenuOpen((open) => !open)}
    >
      <span />
      <span />
      <span />
    </button>
  );

  const headerActions = (
    <div className="header-actions">
      <Link className="header-account-link" href="/login" aria-label="Reader login">
        <ReaderIcon />
        <span>Sign in</span>
      </Link>
      <Link className="header-cart" href="/cart" aria-label={`View cart, ${cartCount} items`}>
        <BagIcon />
        <span>Cart</span>
        {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
      </Link>
      <Link className="header-shop-link" href="/books">
        Shop Books <span aria-hidden="true">↗</span>
      </Link>
      {menuButton()}
    </div>
  );

  return (
    <>
      <div className="site-announcement" role="note">
        <span>Official author website</span>
        <span className="site-announcement-dot" aria-hidden="true">•</span>
        <span>Books, writing &amp; journeys by Pushparaj Murugavel</span>
      </div>
      <header className={`site-header${isHome ? " site-header-home" : ""}`} id="site-header">
        <div className="site-header-inner">
          <BrandLogo />
          <nav className="desktop-navigation" aria-label="Main navigation">
            {menuLinks()}
          </nav>
          {headerActions}
        </div>
      </header>

      <div
        className={`sticky-header-clone${stickyVisible ? " is-visible" : ""}`}
        aria-hidden={!stickyVisible}
      >
        <div className="site-header-inner">
          <BrandLogo tabIndex={stickyVisible ? 0 : -1} />
          <nav className="desktop-navigation" aria-label="Sticky main navigation">
            {navigation.map((item) => (
              <Link key={item.href} className="theme-nav-link" href={item.href} tabIndex={stickyVisible ? 0 : -1}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <Link className="header-account-link" href="/login" aria-label="Reader login" tabIndex={stickyVisible ? 0 : -1}>
              <ReaderIcon />
              <span>Sign in</span>
            </Link>
            <Link className="header-cart" href="/cart" aria-label={`View cart, ${cartCount} items`} tabIndex={stickyVisible ? 0 : -1}>
              <BagIcon />
              <span>Cart</span>
              {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
            </Link>
            <Link className="header-shop-link" href="/books" tabIndex={stickyVisible ? 0 : -1}>
              Shop Books <span aria-hidden="true">↗</span>
            </Link>
            {menuButton()}
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="menu-overlay" id="site-menu-overlay" role="dialog" aria-modal="true" aria-label="Site navigation">
          <div className="menu-overlay-top">
            <BrandLogo onClick={() => setMenuOpen(false)} />
            {menuButton(true)}
          </div>
          <nav className="overlay-navigation" aria-label="Full screen navigation">
            {menuLinks(() => setMenuOpen(false), overlayNavigation)}
          </nav>
          <p className="overlay-caption">Writer. Traveller. Storyteller.</p>
        </div>
      )}
    </>
  );
}
