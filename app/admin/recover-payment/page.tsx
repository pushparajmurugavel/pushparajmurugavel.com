import Link from "next/link";
import PaymentRecoveryForm from "../../components/PaymentRecoveryForm";
import { requireAdmin } from "../../../lib/auth";

export default async function RecoverPaymentPage() {
  await requireAdmin();
  return (
    <main className="admin-page recovery-page">
      <Link className="recovery-back" href="/admin">← Catalog dashboard</Link>
      <p className="eyebrow eyebrow-blue">Captured payment</p>
      <h1>Recover paid order</h1>
      <p className="recovery-intro">Razorpay confirms this payment was captured. Verify the customer name below, then save the existing purchase to the order records.</p>
      <section className="recovery-panel">
        <PaymentRecoveryForm />
      </section>
    </main>
  );
}
