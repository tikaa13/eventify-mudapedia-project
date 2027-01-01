"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  EventStatusType,
  formatEventDate,
  getCategoryLabel,
  getCategoryStyle,
} from "@/lib/events";
import StatusToggleButton from "./StatusToggleButton";
import DeleteEventButton from "./DeleteEventButton";

export interface ManagedEventItem {
  id: string;
  title: string;
  category: string;
  eventDate: string;
  location: string;
  status: EventStatusType;
  flyerUrl: string | null;
}

type FilterTab = "ALL" | "PUBLISHED" | "DRAFT";

export default function DashboardEventsTable({
  events,
  initialFilter = "ALL",
}: {
  events: ManagedEventItem[];
  initialFilter?: FilterTab;
}) {
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [statusOverrides, setStatusOverrides] = useState<
    Record<string, EventStatusType>
  >({});
  const [filter, setFilter] = useState<FilterTab>(initialFilter);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  function handleDeleted(eventId: string) {
    setDeletedIds((prev) =>
      prev.includes(eventId) ? prev : [...prev, eventId]
    );
    setNotice("Kegiatan berhasil dihapus.");
  }

  function handleStatusChanged(eventId: string, nextStatus: EventStatusType) {
    setStatusOverrides((prev) => ({ ...prev, [eventId]: nextStatus }));
    setNotice(
      nextStatus === "PUBLISHED"
        ? "Kegiatan berhasil dipublikasikan."
        : "Kegiatan dipindahkan ke Draft."
    );
  }

  const items = events
    .filter((event) => !deletedIds.includes(event.id))
    .map((event) =>
      statusOverrides[event.id]
        ? { ...event, status: statusOverrides[event.id] }
        : event
    );

  const publishedCount = items.filter((e) => e.status === "PUBLISHED").length;
  const draftCount = items.filter((e) => e.status === "DRAFT").length;

  const filteredEvents = items.filter((event) => {
    if (filter === "ALL") return true;
    return event.status === filter;
  });

  const tabs: { key: FilterTab; label: string; count: number }[] = [
    { key: "ALL", label: "Semua", count: items.length },
    { key: "PUBLISHED", label: "Dipublikasikan", count: publishedCount },
    { key: "DRAFT", label: "Draft", count: draftCount },
  ];

  return (
    <div className="space-y-4">
      {notice && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800"
        >
          {notice}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-1.5">
            {tabs.map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      active
                        ? "bg-blue-100 text-blue-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="hidden text-xs text-slate-400 sm:block">
            Klik label status untuk ubah Draft / Dipublikasikan
          </p>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-6 py-3.5 font-semibold">Kegiatan</th>
                <th className="px-4 py-3.5 font-semibold">Kategori</th>
                <th className="px-4 py-3.5 font-semibold">Tanggal</th>
                <th className="px-4 py-3.5 font-semibold">Status</th>
                <th className="px-6 py-3.5 text-right font-semibold">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredEvents.length > 0 ? (
                filteredEvents.map((event) => (
                  <tr
                    key={event.id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3.5">
                        <div className="relative flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                          {event.flyerUrl ? (
                            <Image
                              src={event.flyerUrl}
                              alt={event.title}
                              fill
                              unoptimized
                              className="object-cover"
                              sizes="56px"
                            />
                          ) : (
                            <svg
                              className="h-5 w-5 text-slate-400"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.5"
                            >
                              <rect x="3" y="5" width="18" height="16" rx="2" />
                              <path d="M16 3v4M8 3v4M3 10h18" />
                            </svg>
                          )}
                        </div>

                        <div className="min-w-0">
                          <Link
                            href={`/dashboard/events/${event.id}`}
                            className="block max-w-xs truncate font-semibold text-slate-900 hover:text-blue-600"
                          >
                            {event.title}
                          </Link>
                          <p className="mt-0.5 max-w-xs truncate text-xs text-slate-500">
                            {event.location}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${getCategoryStyle(
                          event.category
                        )}`}
                      >
                        {getCategoryLabel(event.category)}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                      {formatEventDate(event.eventDate, { short: true })}
                    </td>

                    <td className="px-4 py-4">
                      <StatusToggleButton
                        eventId={event.id}
                        currentStatus={event.status}
                        onStatusChanged={handleStatusChanged}
                      />
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/dashboard/events/${event.id}`}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          Lihat
                        </Link>

                        <Link
                          href={`/dashboard/events/${event.id}/edit`}
                          className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                        >
                          Edit
                        </Link>

                        <DeleteEventButton
                          eventId={event.id}
                          eventTitle={event.title}
                          onDeleted={handleDeleted}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-14 text-center">
                    <p className="text-sm font-semibold text-slate-800">
                      {items.length === 0
                        ? "Belum ada kegiatan"
                        : "Tidak ada kegiatan pada filter ini"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {items.length === 0
                        ? "Klik tombol + Buat Kegiatan di kanan atas untuk menambahkan kegiatan pertamamu."
                        : "Pilih tab lain untuk melihat kegiatan lainnya."}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
