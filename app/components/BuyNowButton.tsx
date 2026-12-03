"use client";

import { useRouter } from "next/navigation";
import { useCart } from "../../context/CartContext";

export default function BuyNowButton({
  id,
  title,
  price,
  image,
  label = "Order Now",
}: {
  id: string;
  title: string;
  price: number;
  image?: string;
  label?: string;
}) {
  const router = useRouter();
  const { buyNow } = useCart();

  return (
    <button
      type="button"
      className="theme-button theme-button-blue buy-now-cta"
      onClick={() => {
        buyNow({ id, title, price, image });
        router.push("/checkout");
      }}
    >
      {label} <span aria-hidden="true">→</span>
    </button>
  );
}
