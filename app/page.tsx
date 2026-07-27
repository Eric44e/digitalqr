import Link from "next/link";
import { UtensilsCrossed, LayoutGrid, QrCode } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-ink-800 text-cream flex flex-col">
      <div className="max-w-3xl mx-auto w-full px-6 pt-24 pb-16 flex-1 flex flex-col justify-center">
        <div className="flex items-center gap-2 text-saffron-300 text-sm font-medium tracking-wide mb-6">
          <UtensilsCrossed size={16} />
          <span>TABLEFARE</span>
        </div>
        <h1 className="font-display text-5xl sm:text-6xl leading-[1.05]">
          A digital waiter for every table.
        </h1>
        <p className="text-ink-200 text-lg mt-5 max-w-xl">
          Scan, order, and watch the kitchen work in real time — a warm,
          premium ordering experience for guests, and a calm command center
          for your staff.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 mt-9">
          <Link
            href="/tables"
            className="flex items-center justify-center gap-2 bg-saffron-500 text-ink-800 font-semibold rounded-full px-6 py-3.5"
          >
            <QrCode size={18} /> View table QR codes
          </Link>
          <Link
            href="/login"
            className="flex items-center justify-center gap-2 bg-ink-700 border border-ink-600 text-cream font-medium rounded-full px-6 py-3.5"
          >
            <LayoutGrid size={18} /> Staff login
          </Link>
        </div>

        <p className="text-ink-400 text-sm mt-6 max-w-xl">
          Managers can sign in above to reach the dashboard and manage orders safely.
        </p>
      </div>
    </main>
  );
}
