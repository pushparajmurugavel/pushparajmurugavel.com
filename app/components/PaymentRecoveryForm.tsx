"use client";

import { FormEvent, useState } from "react";

export default function PaymentRecoveryForm() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setSuccess(false);
    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/admin/recover-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentId: String(form.get("paymentId") || "").trim(),
          orderId: String(form.get("orderId") || "").trim(),
          customerName: String(form.get("customerName") || "").trim(),
        }),
      });
      const result = await response.json();
      setSuccess(response.ok && result.success === true);
      setMessage(result.message || "Could not save this order.");
    } catch {
      setMessage("Could not reach the server. Your payment was not repeated.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="recovery-form" onSubmit={submit}>
      <label>
        Payment ID
        <input name="paymentId" defaultValue="pay_U7EaR7QVDxjU5e" required autoComplete="off" />
      </label>
      <label>
        Razorpay Order ID
        <input name="orderId" defaultValue="order_U7EYIrDgM58tfI" required autoComplete="off" />
      </label>
      <label>
        Customer name used at checkout
        <input name="customerName" defaultValue="Pushparaj Murugavel" minLength={2} maxLength={120} required autoComplete="name" />
      </label>
      <p className="recovery-note">The server will verify the captured payment and read the book and delivery details from Razorpay. This does not charge the card again.</p>
      <button className="recovery-submit" disabled={busy}>{busy ? "Verifying payment…" : "Save paid order"}</button>
      {message && <p role="status" className={success ? "recovery-success" : "recovery-error"}>{message}</p>}
    </form>
  );
}
