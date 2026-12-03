"use client";

import { useState, type FormEvent } from "react";

type Order = {
  orderNumber: string;
  status: string;
  paymentStatus: string;
  items: { title: string; quantity: number }[];
  total: number | null;
  createdAt: string | null;
};

const progress = [
  { id: "pending", label: "Order received" },
  { id: "processing", label: "Being prepared" },
  { id: "shipped", label: "Shipped" },
  { id: "delivered", label: "Delivered" },
];

function readableStatus(status: string) {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function TrackOrderForm({ initialOrderNumber = "" }: { initialOrderNumber?: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setOrder(null);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/track-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber: form.get("orderNumber"), email: form.get("email") }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "We couldn't look up this order.");
      setOrder(result.order as Order);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "We couldn't look up this order.");
    } finally {
      setLoading(false);
    }
  }

  const normalizedStatus = order?.status.trim().toLowerCase().replaceAll(" ", "_");
  const currentStep = progress.findIndex((step) => step.id === normalizedStatus);

  return (
    <div className="track-order-layout">
      <form className="track-order-form" onSubmit={handleSubmit}>
        <p className="track-order-kicker">Order lookup</p>
        <h2>Find your order</h2>
        <p className="track-order-intro">Use the order number from your confirmation and the email address you entered at checkout.</p>
        <label>
          Order number
          <input name="orderNumber" type="text" autoComplete="off" defaultValue={initialOrderNumber} placeholder="PM-1234567890 or order_…" required maxLength={64} />
        </label>
        <label>
          Checkout email
          <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254} />
        </label>
        {error && <p className="track-order-error" role="alert">{error}</p>}
        <button type="submit" disabled={loading}>{loading ? "Looking up your order…" : "Track order"}</button>
        <p className="track-order-privacy">Your delivery address and phone number are never shown on this page.</p>
      </form>

      {order ? (
        <section className="track-order-result" aria-live="polite" aria-label="Order status">
          <div className="track-order-result-heading">
            <div>
              <p className="track-order-kicker">Order status</p>
              <h2>{order.orderNumber}</h2>
            </div>
            <span className={`track-order-status${normalizedStatus === "cancelled" ? " is-cancelled" : ""}`}>{readableStatus(order.status)}</span>
          </div>
          {normalizedStatus === "cancelled" ? (
            <p className="track-order-cancelled">This order has been cancelled. Please contact us if you need help.</p>
          ) : (
            <ol className="track-order-progress">
              {progress.map((step, index) => (
                <li key={step.id} className={index <= currentStep ? "is-complete" : ""}>
                  <span className="track-order-step-dot" aria-hidden="true">{index < currentStep ? "✓" : index + 1}</span>
                  <span>{step.label}</span>
                </li>
              ))}
            </ol>
          )}
          <div className="track-order-meta">
            <p><span>Payment</span><strong>{readableStatus(order.paymentStatus)}</strong></p>
            {order.createdAt && <p><span>Placed</span><strong>{new Date(order.createdAt).toLocaleDateString(undefined, { dateStyle: "medium" })}</strong></p>}
            {order.items.map((item, index) => <p key={`${item.title}-${index}`}><span>{item.title} × {item.quantity}</span></p>)}
            {order.total != null && <p><span>Total</span><strong>₹{order.total.toLocaleString("en-IN")}</strong></p>}
          </div>
          <p className="track-order-note">We’ll update this timeline as your order moves through fulfillment.</p>
        </section>
      ) : (
        <aside className="track-order-help">
          <span className="track-order-help-mark" aria-hidden="true">↗</span>
          <h2>Need a hand?</h2>
          <p>Can’t find the order number? Check your payment confirmation or get in touch and we’ll help you locate it.</p>
          <a href="/contact">Contact us <span aria-hidden="true">→</span></a>
        </aside>
      )}
    </div>
  );
}
