import type { CSSProperties, InputHTMLAttributes, ReactNode } from "react";
import { Loader2, Minus, Plus } from "lucide-react";
import { ProductImage } from "@/components/ui/ProductImage";

/*
 * Piezas comunes de las páginas interiores. Repiten el lenguaje de la home (cabecera con el
 * titular que sube palabra a palabra, texto secundario a la derecha, fichas blancas sobre gris)
 * para que toda la tienda se lea como una sola.
 */

/** Palabras que suben desde su máscara, como el titular de la home. Accesible: el texto entero
 *  va en una copia solo para lectores de pantalla. */
export function MaskedWords({ text, start = 0 }: { text: string; start?: number }) {
  const words = text.split(" ");
  return (
    <>
      <span className="sr-only select-none">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i}>
            <span className="word-mask">
              <span style={{ "--d": `${80 + (start + i) * 30}ms` } as CSSProperties}>{w}</span>
            </span>
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </>
  );
}

/** Cabecera de página con la composición de la home: titular a la izquierda (8 columnas),
 *  frase en gris a continuación y un dato o acción a la derecha. */
export function PageHead({
  title,
  muted,
  aside,
  children,
  size = "display",
  animate = true,
}: {
  title: string;
  muted?: string;
  aside?: ReactNode;
  children?: ReactNode;
  size?: "display" | "h1";
  /** Sin animación cuando el título cambia mientras se escribe (resultados de búsqueda). */
  animate?: boolean;
}) {
  return (
    <header className="wrap pb-10 pt-12 md:pb-14 md:pt-16">
      <div className="grid gap-6 md:grid-cols-12 md:items-end">
        {/* Titular sin punto final y, debajo, una sola línea que dice qué hay en la página */}
        <div className="md:col-span-8">
          <h1
            className={`max-w-[19ch] ${
              size === "display" ? "text-display" : "text-[clamp(2.25rem,1.5rem+2.4vw,3.5rem)] leading-[1.05] tracking-[-0.03em]"
            }`}
          >
            {animate ? <MaskedWords text={title} /> : title}
          </h1>
          {muted && <p className={`mt-4 max-w-[40ch] text-lead text-muted ${animate ? "enter-after" : ""}`}>{muted}</p>}
        </div>
        {aside && (
          <div aria-live="polite" className="enter-after text-muted md:col-span-4 md:pb-1 md:text-right">
            {aside}
          </div>
        )}
      </div>
      {children}
    </header>
  );
}

/** Campo de formulario: etiqueta encima, error debajo y enlazado al campo. */
export function Field({
  id,
  label,
  error,
  hint,
  className = "",
  ...input
}: InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; error?: string; hint?: string }) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className="field-input mt-2"
        {...input}
      />
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-error">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-2 text-sm text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

/** Selector de cantidad en píldora. */
export function QtyStepper({
  value,
  onDec,
  onInc,
  decDisabled,
  incDisabled,
  pending,
  label,
  size = "md",
}: {
  value: number;
  onDec: () => void;
  onInc: () => void;
  decDisabled?: boolean;
  incDisabled?: boolean;
  pending?: boolean;
  label: string;
  size?: "md" | "lg";
}) {
  const btn =
    "press inline-grid place-items-center rounded-[8px] text-ink disabled:text-muted/60 [@media(hover:hover)]:enabled:hover:bg-card " +
    "size-11";
  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex h-12 items-center rounded-control bg-surface p-0.5 ${size === "lg" ? "gap-1" : ""}`}
    >
      <button type="button" aria-label="Quitar una unidad" disabled={decDisabled} onClick={onDec} className={btn}>
        <Minus className="size-4" strokeWidth={1.5} />
      </button>
      <span className="grid w-8 place-items-center font-mono text-[0.9375rem] font-medium num" aria-live="polite">
        {pending ? <Loader2 className="size-4 animate-spin text-muted" strokeWidth={1.5} /> : value}
      </span>
      <button type="button" aria-label="Añadir una unidad" disabled={incDisabled} onClick={onInc} className={btn}>
        <Plus className="size-4" strokeWidth={1.5} />
      </button>
    </div>
  );
}

/** Píldora de descuento, igual que en la home. */
export function DiscountTag({ value, className = "" }: { value: number; className?: string }) {
  return (
    <span
      className={`tag-off rounded-xs bg-highlight px-1.5 py-0.5 font-mono text-label font-medium text-highlight-ink num ${className}`}
    >
      −{value}
      {" "}%
    </span>
  );
}

export const SHOP_ALL = { categoria: "", buscar: "", orden: "novedad" as const, page: 1 };

const SHOWCASE = [1, 36, 92, 240];

/** Marco de las páginas de acceso: el formulario a la izquierda y, en escritorio, cuatro productos
 *  de la tienda en una ficha blanca, como los accesos de la home. */
export function AuthShell({
  title,
  muted,
  lead,
  children,
  footer,
  notice,
  featured,
}: {
  title: string;
  muted: string;
  lead: string;
  children: ReactNode;
  footer: ReactNode;
  /** Aviso de lo que se completará al entrar (p. ej. el producto que iba a añadir). */
  notice?: ReactNode;
  /** Producto que encabeza el escaparate: el que el cliente estaba mirando. */
  featured?: number;
}) {
  const showcase = featured ? [featured, ...SHOWCASE.filter((id) => id !== featured)].slice(0, 4) : SHOWCASE;
  return (
    <div className="wrap grid gap-12 pb-10 pt-12 md:pt-16 lg:grid-cols-12 lg:items-stretch lg:gap-16">
      <div className="lg:col-span-5 lg:py-6">
        <h1 className="text-[clamp(2.5rem,1.6rem+2.8vw,4rem)] leading-[1.03] tracking-[-0.035em]">
          <MaskedWords text={title} />
        </h1>
        <p className="enter-after mt-4 text-lead text-ink">{muted}</p>
        <p className="enter-after mt-3 max-w-[42ch] text-muted">{lead}</p>
        {notice && (
          <div role="status" className="enter-after mt-6 flex max-w-md items-center gap-3 rounded-panel bg-card p-4 text-[0.9375rem] ring-1 ring-line">
            {notice}
          </div>
        )}
        <div className="enter-after mt-10 max-w-md">{children}</div>
        <div className="enter-after mt-8 max-w-md border-t border-line pt-6 text-muted">{footer}</div>
      </div>
      <div aria-hidden="true" className="hidden lg:col-span-7 lg:block">
        <div className="grid h-full min-h-[560px] grid-cols-2 grid-rows-2 rounded-frame bg-card ring-1 ring-line">
          {showcase.map((id, i) => (
            <div
              key={id}
              className="stagger-in relative"
              style={{ "--stagger": `${260 + i * 70}ms` } as CSSProperties}
            >
              <ProductImage product={{ id }} sizes="380px" eager pad={id === 36 || id === 240 ? "p-[14%]" : "p-[12%]"} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
