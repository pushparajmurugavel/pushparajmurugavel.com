import type { Metadata } from "next";
import TrackOrderForm from "../components/TrackOrderForm";

export const metadata: Metadata = {
  title: "Track Your Order",
  description: "Look up the status of your book order using your order number and checkout email.",
  alternates: { canonical: "/track-order" },
};

export default async function TrackOrderPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams;
  const initialOrderNumber = typeof order === "string" && /^[a-zA-Z0-9_-]{3,64}$/.test(order) ? order : "";
  return (
    <main className="track-order-page bookmax-page">
      <section className="track-order-hero">
        <p className="eyebrow eyebrow-blue">A little closer to your story</p>
        <h1>Track your <span>order.</span></h1>
        <p>Follow your book from checkout to your doorstep.</p>
      </section>
      <section className="track-order-content">
        <TrackOrderForm initialOrderNumber={initialOrderNumber} />
      </section>
    </main>
  );
}
