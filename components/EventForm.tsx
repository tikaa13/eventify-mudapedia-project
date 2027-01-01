"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { EVENT_CATEGORIES, EventStatusType } from "@/lib/events";
import { compressFlyerImage, formatFileSize } from "@/lib/image-compress";

export interface EventFormInitialData {
  id: string;
  title: string;
  organizer: string;
  category: string;
  eventDate: string; // YYYY-MM-DD
  location: string;
  description: string;
  status: EventStatusType;
  flyerUrl: string | null;
  cloudinaryPublicId: string | null;
}

interface EventFormProps {
  mode: "create" | "edit";
  initialData?: EventFormInitialData;
}

const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function EventForm({ mode, initialData }: EventFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const submittingRef = useRef(false);

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [organizer, setOrganizer] = useState(initialData?.organizer ?? "");
  const [category, setCategory] = useState(initialData?.category ?? "");
  const [eventDate, setEventDate] = useState(initialData?.eventDate ?? "");
  const [location, setLocation] = useState(initialData?.location ?? "");
  const [description, setDescription] = useState(
    initialData?.description ?? ""
  );
  const [status, setStatus] = useState<EventStatusType>(
    initialData?.status ?? "DRAFT"
  );

  const [flyer, setFlyer] = useState<File | null>(null);
  const [flyerInfo, setFlyerInfo] = useState("");
  const [optimizingFlyer, setOptimizingFlyer] = useState(false);
  const [preview, setPreview] = useState(initialData?.flyerUrl ?? "");
  const [removeExistingFlyer, setRemoveExistingFlyer] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [statusStep, setStatusStep] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "">("");

  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  async function handleFlyerChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setMessage("Format poster harus JPG, PNG, atau WEBP.");
      setMessageType("error");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Ukuran poster maksimal 5 MB.");
      setMessageType("error");
      event.target.value = "";
      return;
    }

    if (preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }

    setMessage("");
    setMessageType("");
    setRemoveExistingFlyer(false);
    setOptimizingFlyer(true);

    const previewUrl = URL.createObjectURL(file);
    setPreview(previewUrl);
    setFlyer(file);
    setFlyerInfo(`${file.name} (${formatFileSize(file.size)})`);

    const optimized = await compressFlyerImage(file);
    setFlyer(optimized);
    if (optimized.size < file.size) {
      setFlyerInfo(
        `${optimized.name} (${formatFileSize(file.size)} → ${formatFileSize(
          optimized.size
        )})`
      );
    } else {
      setFlyerInfo(`${file.name} (${formatFileSize(file.size)})`);
    }
    setOptimizingFlyer(false);
  }

  function handleRemoveFlyer() {
    if (preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }

    setFlyer(null);
    setFlyerInfo("");
    setOptimizingFlyer(false);
    setPreview("");
    setRemoveExistingFlyer(true);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setMessage("");
    setMessageType("");
  }

  function resetForm() {
    if (preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }
    setTitle("");
    setOrganizer("");
    setCategory("");
    setEventDate("");
    setLocation("");
    setDescription("");
    setStatus("DRAFT");
    setFlyer(null);
    setFlyerInfo("");
    setOptimizingFlyer(false);
    setPreview("");
    setRemoveExistingFlyer(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setMessage("");
    setMessageType("");
    setStatusStep("");

    let newlyUploadedPublicId: string | null = null;

    try {
      let flyerUrl: string | null =
        mode === "edit" ? (initialData?.flyerUrl ?? null) : null;
      let cloudinaryPublicId: string | null =
        mode === "edit" ? (initialData?.cloudinaryPublicId ?? null) : null;

      // 1. Upload poster baru jika user memilih file
      if (flyer) {
        setStatusStep("Mengunggah poster (1/2)...");
        const uploadData = new FormData();
        uploadData.append("file", flyer);

        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: uploadData,
          signal: AbortSignal.timeout(35000),
        });

        const uploadResult = await uploadResponse.json();

        if (!uploadResponse.ok || !uploadResult.success) {
          throw new Error(
            uploadResult.message || "Gagal mengunggah poster kegiatan."
          );
        }

        flyerUrl = uploadResult.data.url;
        cloudinaryPublicId = uploadResult.data.publicId;
        newlyUploadedPublicId = uploadResult.data.publicId;
      } else if (mode === "edit" && removeExistingFlyer) {
        flyerUrl = null;
        cloudinaryPublicId = null;
      }

      // 2. Simpan kegiatan ke database
      setStatusStep(
        mode === "create"
          ? flyer
            ? "Menyimpan kegiatan (2/2)..."
            : "Menyimpan kegiatan..."
          : flyer
            ? "Menyimpan perubahan (2/2)..."
            : "Menyimpan perubahan..."
      );

      const endpoint =
        mode === "create"
          ? "/api/events"
          : `/api/events/${initialData?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          organizer,
          category,
          eventDate,
          location,
          description,
          status,
          flyerUrl,
          cloudinaryPublicId,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Gagal menyimpan data kegiatan."
        );
      }

      newlyUploadedPublicId = null;

      if (mode === "create") {
        resetForm();
      }

      const targetId = result.data?.id ?? initialData?.id;
      const targetUrl = targetId
        ? `/dashboard/events/${targetId}`
        : "/dashboard/events";

      // Hard navigation memastikan halaman tujuan langsung menampilkan data terbaru
      window.location.assign(targetUrl);
      return;
    } catch (error) {
      // Bersihkan poster yang baru diunggah jika simpan DB gagal
      if (newlyUploadedPublicId) {
        try {
          await fetch("/api/upload", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ publicId: newlyUploadedPublicId }),
          });
        } catch {
          // Abaikan error cleanup agar pesan error utama tetap tampil
        }
      }

      setMessage(
        error instanceof Error &&
          (error.name === "TimeoutError" || error.name === "AbortError")
          ? "Proses terlalu lama (timeout). Periksa koneksi internetmu atau coba lagi dengan poster berukuran lebih kecil."
          : error instanceof Error
            ? error.message
            : "Terjadi kesalahan saat menyimpan kegiatan."
      );
      setMessageType("error");
      submittingRef.current = false;
      setSubmitting(false);
      setStatusStep("");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {message && (
        <div
          role="alert"
          className={`rounded-xl border px-4 py-3 text-sm ${
            messageType === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <p className="font-medium">{message}</p>
          {messageType === "error" && flyer && /poster|cloudinary/i.test(message) && (
            <p className="mt-1 text-xs text-red-600">
              Tips: Kamu tetap bisa menyimpan kegiatan tanpa poster dengan
              menekan tombol &ldquo;Hapus Poster&rdquo; di panel kanan.
            </p>
          )}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Main Details */}
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Informasi Utama
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Isi detail kegiatan dengan lengkap dan jelas.
            </p>
          </div>

          <div>
            <label
              htmlFor="title"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Nama Kegiatan <span className="text-red-500">*</span>
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Seminar Teknologi Digital 2027"
              className={inputClass}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="organizer"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Penyelenggara <span className="text-red-500">*</span>
              </label>
              <input
                id="organizer"
                type="text"
                value={organizer}
                onChange={(e) => setOrganizer(e.target.value)}
                placeholder="Nama organisasi atau komunitas"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label
                htmlFor="category"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Kategori <span className="text-red-500">*</span>
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
                required
              >
                <option value="" disabled>
                  Pilih kategori
                </option>
                {EVENT_CATEGORIES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="eventDate"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Tanggal Kegiatan <span className="text-red-500">*</span>
              </label>
              <input
                id="eventDate"
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label
                htmlFor="location"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Lokasi <span className="text-red-500">*</span>
              </label>
              <input
                id="location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Contoh: Aula Kampus / Online via Zoom"
                className={inputClass}
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Deskripsi <span className="text-red-500">*</span>
            </label>
            <textarea
              id="description"
              rows={7}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan tujuan, agenda, syarat peserta, dan informasi penting lainnya..."
              className={`${inputClass} resize-y`}
              required
            />
          </div>
        </div>

        {/* Right: Poster & Publication */}
        <div className="space-y-6">
          {/* Status Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">
              Status Publikasi
            </h2>

            <div className="mt-4 space-y-2.5">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                  status === "DRAFT"
                    ? "border-amber-400 bg-amber-50/70"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <input
                  type="radio"
                  name="status"
                  value="DRAFT"
                  checked={status === "DRAFT"}
                  onChange={() => setStatus("DRAFT")}
                  className="mt-0.5 accent-amber-600"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Draft</p>
                  <p className="text-xs text-slate-500">
                    Hanya terlihat oleh kamu di dashboard.
                  </p>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                  status === "PUBLISHED"
                    ? "border-emerald-400 bg-emerald-50/70"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <input
                  type="radio"
                  name="status"
                  value="PUBLISHED"
                  checked={status === "PUBLISHED"}
                  onChange={() => setStatus("PUBLISHED")}
                  className="mt-0.5 accent-emerald-600"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Dipublikasikan
                  </p>
                  <p className="text-xs text-slate-500">
                    Tampil di halaman publik Eventify.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Poster Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">
              Poster Kegiatan
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Opsional. JPG, PNG, atau WEBP (maks. 5 MB).
            </p>

            <div className="mt-4 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-4 text-center">
              {preview ? (
                <div className="space-y-3">
                  <div className="relative mx-auto aspect-[4/3] w-full overflow-hidden rounded-lg bg-slate-100">
                    <Image
                      src={preview}
                      alt="Preview poster kegiatan"
                      fill
                      unoptimized
                      className="object-contain"
                      sizes="(max-width: 1024px) 100vw, 320px"
                    />
                  </div>

                  <p className="truncate text-xs text-slate-600">
                    {optimizingFlyer
                      ? "Mengoptimalkan ukuran poster..."
                      : flyerInfo || "Poster saat ini"}
                  </p>

                  <div className="flex items-center justify-center gap-3">
                    <label
                      htmlFor="flyer"
                      className="cursor-pointer text-xs font-semibold text-blue-600 hover:text-blue-800"
                    >
                      Ganti
                    </label>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={handleRemoveFlyer}
                      className="text-xs font-semibold text-red-600 hover:text-red-800"
                    >
                      Hapus Poster
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-6">
                  <svg
                    className="mx-auto h-9 w-9 text-slate-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="m21 15-5-5L5 21" />
                  </svg>

                  <label
                    htmlFor="flyer"
                    className="mt-3 inline-block cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-blue-600 shadow-sm transition hover:bg-blue-50"
                  >
                    Pilih Poster
                  </label>
                </div>
              )}

              <input
                ref={fileInputRef}
                id="flyer"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFlyerChange}
                className="sr-only"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-col-reverse gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-xs text-slate-500">
          {(submitting || optimizingFlyer) && (
            <span
              className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"
              aria-hidden="true"
            />
          )}
          {optimizingFlyer
            ? "Mengoptimalkan poster agar cepat diunggah..."
            : statusStep || "Pastikan seluruh informasi bertanda * sudah diisi."}
        </p>

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row">
          <Link
            href={
              mode === "edit" && initialData
                ? `/dashboard/events/${initialData.id}`
                : "/dashboard/events"
            }
            className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Batal
          </Link>

          <button
            type="submit"
            disabled={submitting || optimizingFlyer}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && (
              <span
                className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
                aria-hidden="true"
              />
            )}
            {optimizingFlyer
              ? "Menyiapkan Poster..."
              : submitting
                ? statusStep || "Menyimpan..."
                : mode === "create"
                  ? "Simpan Kegiatan"
                  : "Simpan Perubahan"}
          </button>
        </div>
      </div>
    </form>
  );
}
