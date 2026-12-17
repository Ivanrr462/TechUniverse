import type { QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { addToCart } from "@/services/cart.service";
import { addToWishlist } from "@/services/wishlist.service";
import { getApiErrorMessage } from "@/lib/api";

/**
 * Lo que el cliente quiso hacer antes de iniciar sesión: añadir a la cesta o a favoritos.
 * Se guarda al mandarle al login y se completa en cuanto entra (DESIGN.md §5: no perder
 * el producto ni el camino de vuelta).
 */
export interface PendingIntent {
  action: "cesta" | "favoritos";
  productId: number;
  productName: string;
  /** Ruta desde la que salió, para devolverle allí. */
  returnTo: string;
}

const KEY = "techuniverse_pending_intent";

export function savePendingIntent(intent: PendingIntent) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(intent));
  } catch {
    // sin sessionStorage: el cliente vuelve al flujo normal
  }
}

function takePendingIntent(): PendingIntent | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return raw ? (JSON.parse(raw) as PendingIntent) : null;
  } catch {
    return null;
  }
}

/**
 * Completa la acción pendiente tras iniciar sesión o registrarse.
 * Devuelve la ruta a la que volver, o null si no había nada pendiente.
 */
export async function completePendingIntent(queryClient: QueryClient): Promise<string | null> {
  const intent = takePendingIntent();
  if (!intent) return null;
  try {
    if (intent.action === "cesta") {
      await addToCart(intent.productId, 1);
      await queryClient.invalidateQueries({ queryKey: ["cesta"] });
      toast.success(`${intent.productName} está en tu cesta`);
    } else {
      await addToWishlist(intent.productId);
      await queryClient.invalidateQueries({ queryKey: ["deseos"] });
      toast.success(`${intent.productName} está en tus favoritos`);
    }
  } catch (error) {
    toast.error(getApiErrorMessage(error, `No hemos podido añadir ${intent.productName}. Inténtalo de nuevo.`));
  }
  return intent.returnTo || "/";
}
