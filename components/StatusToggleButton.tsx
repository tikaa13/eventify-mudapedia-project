"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { EventStatusType, getStatusInfo } from "@/lib/events";

interface StatusToggleButtonProps {
  eventId: string;
  currentStatus: EventStatusType;
  variant?: "badge" | "button";
  onStatusChanged?: (eventId: string, nextStatus: EventStatusType) => void;
}

export default function StatusToggleButton({
  eventId,
  currentStatus,
  variant = "badge",
  onStatusChanged,
}: StatusToggleButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const loadingRef = useRef(false);

  const nextStatus: EventStatusType =
    currentStatus === "PUBLISHED" ? "DRAFT" : "PUBLISHED";

  async function handleToggle() {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/events/${eventId}`, {
        method: "PATCH",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Gagal memperbarui status.");
      }

      if (onStatusChanged) {
        onStatusChanged(eventId, nextStatus);
        router.refresh();
        return;
      }

      // Di halaman detail, refresh penuh agar banner Draft & tombol Publik ikut sinkron
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengubah status.");
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }

  const info = getStatusInfo(currentStatus);

  if (variant === "button") {
    return (
      <div className="flex flex-col items-start gap-1">
        <button
          type="button"
          onClick={handleToggle}
          disabled={loading}
          className={`inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
            currentStatus === "DRAFT"
              ? "bg-emerald-600 text-white hover:bg-emerald-700"
              : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          {loading
            ? "Memproses..."
            : currentStatus === "DRAFT"
              ? "Publikasikan"
              : "Jadikan Draft"}
        </button>

        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleToggle}
        disabled={loading}
        title={
          currentStatus === "PUBLISHED"
            ? "Klik untuk mengubah ke Draft"
            : "Klik untuk mempublikasikan"
        }
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-60 ${info.badgeClass}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${info.dotClass}`} />
        {loading ? "Menyimpan..." : info.label}
      </button>

      {error && <p className="text-[11px] text-red-600">{error}</p>}
    </div>
  );
}
