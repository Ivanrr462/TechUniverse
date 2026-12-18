import { forwardRef, type ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "danger" | "inverse";
export type ButtonSize = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-control border font-medium whitespace-nowrap select-none " +
  "transition-[background-color,border-color,color,transform] duration-150 ease-ui " +
  "active:scale-[0.97] active:duration-100 " +
  "disabled:pointer-events-none disabled:border-transparent disabled:bg-surface disabled:text-muted " +
  "[&_svg]:size-5 [&_svg]:shrink-0";

const variants: Record<ButtonVariant, string> = {
  primary:
    "border-transparent bg-ink text-bg [@media(hover:hover)]:hover:-translate-y-px [@media(hover:hover)]:hover:bg-accent-hover",
  secondary:
    "border-line-strong bg-transparent text-ink [@media(hover:hover)]:hover:-translate-y-px [@media(hover:hover)]:hover:border-ink [@media(hover:hover)]:hover:bg-ink/4",
  danger:
    "border-line-strong bg-transparent text-error [@media(hover:hover)]:hover:-translate-y-px [@media(hover:hover)]:hover:border-error",
  inverse:
    "border-transparent bg-inv-ink text-inv-bg [@media(hover:hover)]:hover:-translate-y-px [@media(hover:hover)]:hover:bg-inv-ink/90",
};

const sizes: Record<ButtonSize, string> = {
  md: "h-11 px-6 text-[0.9375rem]",
  lg: "h-12 px-7 text-base",
};

/** Clases del botón del sistema, para usarlas también en <Link>. */
export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`.trim();
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", className = "", type = "button", ...props },
  ref,
) {
  return <button ref={ref} type={type} className={buttonClass(variant, size, className)} {...props} />;
});

/** Botón cuadrado de 44 px con un icono de 20 px. Siempre con aria-label. */
export function iconButtonClass(extra = "") {
  // Si quien llama oculta el botón en algún tamaño ("hidden sm:inline-grid"), es quien pone el display:
  // un inline-grid fijo aquí ganaría a ese hidden y el botón no se ocultaría nunca.
  const display = /(^|\s)hidden(\s|$)/.test(extra) ? "" : "inline-grid ";
  return (
    "relative " + display + "size-11 shrink-0 place-items-center rounded-pill text-ink " +
    "press icon-btn " +
    "disabled:pointer-events-none disabled:text-muted [&_svg]:size-5 " +
    extra
  ).trim();
}
