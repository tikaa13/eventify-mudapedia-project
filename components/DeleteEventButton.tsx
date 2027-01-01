"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

interface DeleteEventButtonProps {
  eventId: string;
  eventTitle: string;
  variant?: "inline" | "button";
  redirectTo?: string;
  onDeleted?: (eventId: string) => void;
}

export default function DeleteEventButton({
  eventId,
  eventTitle,
  variant = "inline",
  redirectTo,
  onDeleted,
}: DeleteEventButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const deletingRef = useRef(false);

  async function handleConfirmDelete() {
    if (deletingRef.current) return;
    deletingRef.current = true;
    setDeleting(true);
    setError("");

    try {
      const response = await fetch(`/api/events/${eventId}`, {
        method: "DELETE",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Gagal menghapus kegiatan.");
      }

      setOpen(false);

      if (onDeleted) {
        onDeleted(eventId);
        router.refresh();
        return;
      }

      if (redirectTo) {
        // Hard navigation memastikan cache daftar kegiatan selalu fresh
        window.location.assign(redirectTo);
        return;
      }

      window.location.reload();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menghapus kegiatan."
      );
      deletingRef.current = false;
      setDeleting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError("");
          setOpen(true);
        }}
        className={
          variant === "button"
            ? "inline-flex items-center justify-center rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            : "rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
        }
      >
        Hapus
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`delete-title-${eventId}`}
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3
              id={`delete-title-${eventId}`}
              className="text-lg font-bold text-slate-900"
            >
              Hapus Kegiatan?
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              Kamu yakin ingin menghapus{" "}
              <span className="font-semibold text-slate-900">
                {eventTitle}
              </span>
              ? Tindakan ini tidak dapat dibatalkan dan poster terkait akan ikut
              dihapus.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setOpen(false)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
