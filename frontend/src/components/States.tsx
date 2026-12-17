import type { ReactNode } from "react";
import { CircleAlert, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

/** Rejilla de productos de las páginas interiores (tienda, ofertas, favoritos). */
export const GRID = "grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4";

/** Esqueleto con la forma exacta de la tarjeta de producto. */
export function ProductGridSkeleton({ count = 8, inverse = false }: { count?: number; inverse?: boolean }) {
  const block = inverse ? "bg-inv-surface" : "bg-surface";
  return (
    <div className={GRID} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse [animation-duration:1.6s]">
          <div className={`aspect-square rounded-frame ${inverse ? block : "bg-card"}`} />
          <div className={`mt-4 h-3 w-1/3 rounded-xs ${block}`} />
          <div className={`mt-3 h-4 w-4/5 rounded-xs ${block}`} />
          <div className={`mt-4 h-5 w-1/2 rounded-xs ${block}`} />
        </div>
      ))}
    </div>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-3 py-16 text-muted">
      <Loader2 className="size-6 animate-spin" strokeWidth={1.5} aria-hidden="true" />
      {label && <p className="text-sm">{label}</p>}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-frame bg-card px-6 py-16 text-center ring-1 ring-line md:py-20">
      {icon && (
        <div className="mb-2 grid size-14 place-items-center rounded-pill bg-surface text-ink [&_svg]:size-6 [&_svg]:stroke-[1.5]">{icon}</div>
      )}
      <h2 className="text-h2">{title}</h2>
      {description && <p className="max-w-sm text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
  title = "No se han podido cargar los productos",
}: {
  message: string;
  onRetry?: () => void;
  title?: string;
}) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-frame bg-card px-6 py-16 text-center ring-1 ring-line md:py-20">
      <div className="mb-2 grid size-14 place-items-center rounded-pill bg-surface">
        <CircleAlert className="size-6 text-error" strokeWidth={1.5} aria-hidden="true" />
      </div>
      <h2 className="text-h2">{title}</h2>
      <p className="max-w-md text-muted">{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry} className="mt-4">
          Volver a intentarlo
        </Button>
      )}
    </div>
  );
}
