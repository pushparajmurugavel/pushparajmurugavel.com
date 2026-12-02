"use client";

import { useRouter } from "next/navigation";
import { useCart } from "../../context/CartContext";

export default function BuyNowButton({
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
  const router = useRouter();
  const { buyNow } = useCart();

  return (
    <button
      type="button"
      className="theme-button theme-button-blue"
      onClick={() => {
        buyNow({ id, title, price, image });
        router.push("/checkout");
      }}
    >
      Order Now <span aria-hidden="true">→</span>
    </button>
  );
}
