"use client";

import { useCart } from "../../context/CartContext";

type AddToCartButtonProps = {
  id: string;
  title: string;
  price: number;
  image?: string;
};

export default function AddToCartButton({ id, title, price, image }: AddToCartButtonProps) {
  const { addToCart, cartItems } = useCart();
  const quantity = cartItems.find((item) => item.id === id)?.quantity ?? 0;

  return (
    <button
      type="button"
      onClick={() => addToCart({ id, title, price, image })}
      className="catalog-add-button inline-flex items-center justify-center rounded-full border border-[#c8a96b] bg-[#c8a96b] px-6 py-3 text-sm font-semibold text-[#171614] transition-colors hover:border-[#d8bd8a] hover:bg-[#d8bd8a]"
      aria-label={quantity ? `Add another ${title} to cart. ${quantity} currently in cart.` : `Add ${title} to cart`}
    >
      <span>Add to Cart</span>
      {quantity > 0 && <span className="catalog-add-count" aria-label={`${quantity} in cart`}>{quantity}</span>}
    </button>
  );
}
