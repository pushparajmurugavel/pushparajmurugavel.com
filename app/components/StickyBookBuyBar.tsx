"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import BuyNowButton from "./BuyNowButton";

export default function StickyBookBuyBar({
  id,
  title,
  price,
  image,
}: {
  id: string;
  title: string;
  price: number;
  image?: string;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = document.getElementById("product-buy-panel");
    if (!target || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting), { threshold: 0.08 });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={`sticky-book-buy${visible ? " is-visible" : ""}`} aria-hidden={!visible}>
      <div className="sticky-book-buy-inner">
        <div className="sticky-book-buy-product">
          {image && <Image src={image} alt="" width={48} height={64} unoptimized />}
          <div><strong>{title}</strong><span>₹{price.toLocaleString("en-IN")}</span></div>
        </div>
        <BuyNowButton id={id} title={title} price={price} image={image} label="Buy Paperback" />
      </div>
    </div>
  );
}
