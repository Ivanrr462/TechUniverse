import { ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

const ARROW =
  "press inline-grid size-11 place-items-center rounded-pill bg-surface text-ink disabled:opacity-35 [@media(hover:hover)]:enabled:hover:bg-ink [@media(hover:hover)]:enabled:hover:text-card [&_svg]:size-5";

/** Paginación con las flechas redondas de las filas de la home. */
export function Pagination({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  );

  return (
    <nav className="mt-14 flex items-center justify-center gap-2" aria-label="Paginación">
      <button type="button" onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Página anterior" className={ARROW}>
        <ChevronLeft strokeWidth={1.5} />
      </button>
      <ul className="flex items-center gap-1">
        {pages.map((p, i) => (
          <li key={p} className="flex items-center gap-1">
            {i > 0 && p - pages[i - 1] > 1 && <span className="w-6 text-center text-muted" aria-hidden="true">…</span>}
            <button
              type="button"
              onClick={() => onChange(p)}
              aria-current={p === page ? "page" : undefined}
              aria-label={`Página ${p}`}
              className={`press inline-grid size-11 place-items-center rounded-pill text-[0.9375rem] num ${
                p === page ? "bg-ink text-bg" : "text-ink [@media(hover:hover)]:hover:bg-surface"
              }`}
            >
              {p}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => onChange(page + 1)} disabled={page >= totalPages} aria-label="Página siguiente" className={ARROW}>
        <ChevronRight strokeWidth={1.5} />
      </button>
    </nav>
  );
}
