export type EventStatusType = "DRAFT" | "PUBLISHED";

export interface EventCategoryOption {
  value: string;
  label: string;
  badgeClass: string;
}

export const EVENT_CATEGORIES: EventCategoryOption[] = [
  {
    value: "Seminar",
    label: "Seminar",
    badgeClass: "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20",
  },
  {
    value: "Workshop",
    label: "Workshop",
    badgeClass:
      "bg-purple-50 text-purple-700 ring-1 ring-inset ring-purple-600/20",
  },
  {
    value: "Organisasi",
    label: "Organisasi",
    badgeClass:
      "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20",
  },
  {
    value: "Kompetisi",
    label: "Kompetisi",
    badgeClass:
      "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20",
  },
  {
    value: "Sosial",
    label: "Sosial & Pengabdian",
    badgeClass: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20",
  },
  {
    value: "Lainnya",
    label: "Lainnya",
    badgeClass:
      "bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-600/15",
  },
];

const CATEGORY_MAP = new Map(
  EVENT_CATEGORIES.map((category) => [category.value, category])
);

export function getCategoryStyle(category: string): string {
  return (
    CATEGORY_MAP.get(category)?.badgeClass ??
    "bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-600/15"
  );
}

export function getCategoryLabel(category: string): string {
  return CATEGORY_MAP.get(category)?.label ?? category;
}

export function getStatusInfo(status: EventStatusType | string): {
  label: string;
  badgeClass: string;
  dotClass: string;
} {
  if (status === "PUBLISHED") {
    return {
      label: "Dipublikasikan",
      badgeClass:
        "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20",
      dotClass: "bg-emerald-500",
    };
  }

  return {
    label: "Draft",
    badgeClass:
      "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20",
    dotClass: "bg-amber-500",
  };
}

export function formatEventDate(
  date: Date | string,
  options?: { short?: boolean }
): string {
  const parsed = typeof date === "string" ? new Date(date) : date;

  if (Number.isNaN(parsed.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: options?.short ? "short" : "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export function parseEventDateInput(value: string): Date | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const isoDateOnly = /^\d{4}-\d{2}-\d{2}$/;
  const parsed = isoDateOnly.test(trimmed)
    ? new Date(`${trimmed}T00:00:00.000Z`)
    : new Date(trimmed);

  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed;
}

export function toDateInputValue(date: Date | string): string {
  const parsed = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }
  return parsed.toISOString().slice(0, 10);
}

export function getInitials(name?: string | null): string {
  return (name || "P")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

export function isValidSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
