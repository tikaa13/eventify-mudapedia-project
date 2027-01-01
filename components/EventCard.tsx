import Image from "next/image";
import Link from "next/link";
import {
  formatEventDate,
  getCategoryLabel,
  getCategoryStyle,
} from "@/lib/events";

export interface PublicEventCardData {
  id: string;
  title: string;
  organizer: string;
  category: string;
  description: string;
  eventDate: Date;
  location: string;
  flyerUrl: string | null;
}

export default function EventCard({ event }: { event: PublicEventCardData }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link
        href={`/events/${event.id}`}
        className="relative flex h-48 items-center justify-center overflow-hidden bg-slate-100"
      >
        {event.flyerUrl ? (
          <Image
            src={event.flyerUrl}
            alt={`Poster ${event.title}`}
            fill
            unoptimized
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <svg
            className="h-12 w-12 text-slate-300"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M16 3v4M8 3v4M3 10h18" />
          </svg>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <span
          className={`w-fit rounded-full px-2.5 py-0.5 text-xs font-semibold ${getCategoryStyle(
            event.category
          )}`}
        >
          {getCategoryLabel(event.category)}
        </span>

        <h3 className="mt-3 line-clamp-2 text-lg font-bold leading-snug text-slate-900">
          <Link href={`/events/${event.id}`} className="hover:text-blue-600">
            {event.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
          {event.description}
        </p>

        <div className="mt-4 space-y-1.5 text-xs text-slate-500">
          <p className="truncate">{formatEventDate(event.eventDate)}</p>
          <p className="truncate">{event.location}</p>
          <p className="truncate">{event.organizer}</p>
        </div>

        <div className="mt-auto pt-5">
          <Link
            href={`/events/${event.id}`}
            className="inline-flex w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
          >
            Lihat Detail →
          </Link>
        </div>
      </div>
    </article>
  );
}
