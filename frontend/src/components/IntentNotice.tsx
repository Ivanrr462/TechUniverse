import { Heart, ShoppingBag } from "lucide-react";
import type { PendingIntent } from "@/lib/pending-intent";

/** Recuerda al cliente qué se completará al entrar, para que el login no parezca un rebote. */
export function IntentNotice({ intent }: { intent: PendingIntent }) {
  const units = intent.cantidad && intent.cantidad > 1 ? ` (${intent.cantidad} unidades)` : "";
  const Icon = intent.action === "cesta" ? ShoppingBag : Heart;
  return (
    <>
      <span className="grid size-10 shrink-0 place-items-center rounded-pill bg-surface">
        <Icon className="size-[18px]" strokeWidth={1.5} aria-hidden="true" />
      </span>
      <p>
        Al entrar, añadimos <strong className="font-medium">{intent.productName}</strong>
        {units} a tu {intent.action === "cesta" ? "cesta" : "lista de favoritos"}.
      </p>
    </>
  );
}
