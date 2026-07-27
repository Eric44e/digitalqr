"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { motion } from "framer-motion";
import { ArrowLeft, Plus, Download, Printer, Users, Trash2 } from "lucide-react";
import { ErrorState } from "@/components/shared/ErrorState";

const RESTAURANT_ID = process.env.NEXT_PUBLIC_DEMO_RESTAURANT_ID ?? "";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://digitalqr-ksj65egny-eric44es-projects.vercel.app";

type TableDTO = {
  _id: string;
  tableNumber: string;
  qrCode: string;
  status: "available" | "occupied" | "needs_attention";
  seats: number;
};

function QrTile({
  table,
  onDelete,
}: {
  table: TableDTO;
  onDelete: (table: TableDTO) => void;
}) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    QRCode.toDataURL(table.qrCode, {
      margin: 1,
      width: 320,
      color: { dark: "#221C18", light: "#FBF7EF" },
    }).then(setDataUrl);
  }, [table.qrCode]);

  const download = () => {
    if (!dataUrl) return;
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `table-${table.tableNumber}-qr.png`;
    a.click();
  };

  const print = () => {
    if (!dataUrl) return;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`
      <html>
        <head>
          <title>Table ${table.tableNumber} QR</title>
          <style>
            body { margin: 0; display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;font-family:Inter, sans-serif;background:#faf8f2;color:#1f1b16; }
            .card { width:360px; padding:24px; border-radius:28px; border:1px solid #e6ddc9; background:#fff; text-align:center; }
            .brand { font-size:14px; letter-spacing:.22em; color:#ff8a00; text-transform:uppercase; font-weight:700; }
            .title { font-size:26px; margin:14px 0 6px; font-weight:800; }
            .subtitle { font-size:13px; color:#7c6f5f; margin-bottom:22px; }
            .table-label { margin-top:18px; padding:10px 18px; border-radius:999px; background:#1f1b16; color:#fff; display:inline-block; font-weight:700; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="brand">DineQR</div>
            <div class="title">Scan. Order. Enjoy.</div>
            <img src="${dataUrl}" style="width:280px;height:280px;border-radius:24px;object-fit:cover;" />
            <div class="table-label">Table ${table.tableNumber}</div>
          </div>
        </body>
      </html>
    `);
    w.document.close();
    w.print();
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl2 border border-clay-100 shadow-soft p-4 flex flex-col items-center"
    >
      <div className="flex items-center justify-between w-full mb-2">
        <span className="font-display text-lg text-ink-800">Table {table.tableNumber}</span>
        <span className="flex items-center gap-1 text-xs text-ink-400">
          <Users size={12} /> {table.seats}
        </span>
      </div>

      <div className="relative h-40 w-40 rounded-[32px] overflow-hidden bg-cream flex items-center justify-center border border-clay-100">
        <div className="absolute inset-x-0 top-0 h-10 bg-gradient-to-r from-saffron-500 via-saffron-400 to-saffron-500 opacity-20" />
        {dataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={dataUrl} alt={`QR code for table ${table.tableNumber}`} className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full animate-pulse bg-clay-100" />
        )}
      </div>
      <div className="mt-3 text-center">
        <p className="text-xs uppercase tracking-[0.24em] text-ink-400">DineQR</p>
        <p className="text-sm text-ink-700 mt-1">Scan to order from this table</p>
      </div>

      <span
        className={`mt-3 text-[11px] font-medium px-2 py-0.5 rounded-full ${
          table.status === "available"
            ? "bg-sage-50 text-sage-700"
            : table.status === "occupied"
            ? "bg-saffron-50 text-saffron-700"
            : "bg-burgundy-50 text-burgundy-500"
        }`}
      >
        {table.status.replace("_", " ")}
      </span>

      <div className="flex flex-col gap-2 mt-4 w-full">
        <a
          href={table.qrCode}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 flex items-center justify-center gap-1.5 bg-ink-800 text-cream text-xs font-medium rounded-full py-2"
        >
          Open menu
        </a>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={download}
            className="flex items-center justify-center gap-1.5 bg-ink-800 text-cream text-xs font-medium rounded-full py-2"
          >
            <Download size={13} /> Download
          </button>
          <button
            onClick={print}
            className="flex items-center justify-center gap-1.5 bg-clay-100 text-ink-700 text-xs font-medium rounded-full py-2"
          >
            <Printer size={13} /> Print
          </button>
        </div>
        <button
          onClick={() => onDelete(table)}
          className="w-full flex items-center justify-center gap-1.5 bg-burgundy-600 text-cream text-xs font-medium rounded-full py-2"
        >
          <Trash2 size={13} /> Delete table
        </button>
      </div>
    </motion.div>
  );
}

export default function TablesPage() {
  const [tables, setTables] = useState<TableDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newNumber, setNewNumber] = useState("");
  const [creating, setCreating] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/tables?restaurantId=${RESTAURANT_ID}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setTables(data.tables);
    } catch {
      setError("We couldn't load your tables. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (RESTAURANT_ID) load();
  }, []);

  const createTable = async () => {
    if (!newNumber.trim()) return;
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/tables", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId: RESTAURANT_ID,
          tableNumber: newNumber.trim(),
          appUrl: window.location.origin || APP_URL,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "We couldn't create that table. Please try again.");
      }
      setTables((prev) => [...prev, data.table]);
      setNewNumber("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "We couldn't create that table. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const [deleteTarget, setDeleteTarget] = useState<TableDTO | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openDeleteModal = (table: TableDTO) => setDeleteTarget(table);
  const closeDeleteModal = () => setDeleteTarget(null);

  const deleteTable = async (id: string) => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/tables/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setTables((prev) => prev.filter((t) => t._id !== id));
      closeDeleteModal();
    } catch {
      setError("We couldn't delete that table. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  if (!RESTAURANT_ID) {
    return (
      <ErrorState
        title="No restaurant configured"
        message="Set NEXT_PUBLIC_DEMO_RESTAURANT_ID in your .env.local, then reload."
      />
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <header className="bg-ink-800 text-cream px-6 py-5">
        <Link href="/dashboard" className="flex items-center gap-1.5 text-ink-300 text-sm mb-3">
          <ArrowLeft size={15} /> Back to dashboard
        </Link>
        <h1 className="font-display text-2xl">Tables & QR codes</h1>
        <p className="text-ink-300 text-sm mt-1">Create tables and generate the codes guests scan to order.</p>
      </header>

      <div className="px-6 py-6">
        <div className="flex gap-2 mb-6 max-w-sm">
          <input
            value={newNumber}
            onChange={(e) => setNewNumber(e.target.value)}
            placeholder="Table number, e.g. 12"
            className="flex-1 bg-white border border-clay-100 rounded-full px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-saffron-500/40"
          />
          <button
            onClick={createTable}
            disabled={creating}
            className="flex items-center gap-1.5 bg-saffron-500 text-ink-800 text-sm font-semibold rounded-full px-4 py-2.5 disabled:opacity-60"
          >
            <Plus size={15} /> Add table
          </button>
        </div>

        {error ? (
          <ErrorState message={error} onRetry={load} />
        ) : loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-64 bg-white border border-clay-100 rounded-xl2 animate-pulse" />
            ))}
          </div>
        ) : tables.length === 0 ? (
          <div className="text-center py-16">
            <h3 className="font-display text-xl text-ink-800">No tables yet</h3>
            <p className="text-ink-400 mt-1">Add your first table above to generate its QR code.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {tables.map((table) => (
              <QrTile key={table._id} table={table} onDelete={openDeleteModal} />
            ))}
          </div>
        )}
        {deleteTarget ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6">
            <div className="w-full max-w-sm rounded-[32px] bg-white p-6 text-center shadow-2xl">
              <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-saffron-100 text-saffron-700 flex items-center justify-center text-3xl">
                !
              </div>
              <h2 className="font-display text-2xl text-ink-900">Delete table?</h2>
              <p className="text-ink-500 mt-3">
                This will remove table {deleteTarget.tableNumber} and its QR code permanently.
              </p>
              <div className="mt-6 flex gap-3">
                <button
                  onClick={closeDeleteModal}
                  className="flex-1 rounded-full border border-clay-200 bg-white px-4 py-2 text-sm font-semibold text-ink-700"
                >
                  Cancel
                </button>
                <button
                  onClick={() => deleteTable(deleteTarget._id)}
                  disabled={deleting}
                  className="flex-1 rounded-full bg-burgundy-600 px-4 py-2 text-sm font-semibold text-cream disabled:opacity-60"
                >
                  {deleting ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
